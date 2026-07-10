import threading
import queue
import logging
import time
import pyttsx3
import speech_recognition as sr

class SpeechEngine:
    def __init__(self, settings_manager):
        self.logger = logging.getLogger("JARVIS.Speech")
        self.settings = settings_manager
        
        # Initialize pyttsx3
        self.tts_engine = pyttsx3.init()
        self._configure_tts()
        
        # Audio playback threads
        self.speak_queue = queue.Queue()
        self.speak_thread = None
        self.is_speaking = False
        self.stop_requested = False
        
        # Mic parameters
        self.recognizer = sr.Recognizer()
        self.recognizer.dynamic_energy_threshold = True
        self.microphone = sr.Microphone()
        
        # Background listener
        self.stop_listening_fn = None
        
    def _configure_tts(self):
        """Applies configured volume, speed, and gender to voice output."""
        try:
            # Voice Speed
            rate = self.settings.get("voice_rate")
            self.tts_engine.setProperty("rate", rate or 175)
            
            # Voice Volume
            vol = self.settings.get("voice_volume")
            self.tts_engine.setProperty("volume", vol if vol is not None else 1.0)
            
            # Voice Selection (Gender lookup)
            voices = self.tts_engine.getProperty("voices")
            preferred_gender = self.settings.get("ai_voice")  # "Male" or "Female"
            
            selected_voice = None
            if preferred_gender == "Female":
                # Find voice with female in name or ID
                for voice in voices:
                    if "zira" in voice.name.lower() or "female" in voice.name.lower():
                        selected_voice = voice.id
                        break
            else:
                # Default to Male
                for voice in voices:
                    if "david" in voice.name.lower() or "male" in voice.name.lower():
                        selected_voice = voice.id
                        break
            
            # Fallback to first available voice
            if not selected_voice and voices:
                selected_voice = voices[0].id
                
            if selected_voice:
                self.tts_engine.setProperty("voice", selected_voice)
                
        except Exception as e:
            self.logger.error(f"Error configuring TTS engine: {e}")

    def speak(self, text, block=False):
        """Queues a string to be read aloud, launching play loop if needed."""
        self.stop_requested = False
        self.speak_queue.put(text)
        
        if not self.speak_thread or not self.speak_thread.is_alive():
            self.speak_thread = threading.Thread(target=self._speech_loop, daemon=True)
            self.speak_thread.start()
            
        if block:
            while self.is_speaking or not self.speak_queue.empty():
                time.sleep(0.05)

    def _speech_loop(self):
        """Reads strings sequentially from queue."""
        self.is_speaking = True
        while not self.speak_queue.empty() and not self.stop_requested:
            text = self.speak_queue.get()
            self.logger.info(f"Speaking: '{text}'")
            try:
                # Split speech into small sentences to allow quick interruption checks
                sentences = text.split(". ")
                for sent in sentences:
                    if self.stop_requested:
                        break
                    if sent.strip():
                        # Initialize local engine inside worker thread for safe multi-threading
                        local_engine = pyttsx3.init()
                        # Re-apply configurations
                        rate = self.settings.get("voice_rate")
                        local_engine.setProperty("rate", rate or 175)
                        vol = self.settings.get("voice_volume")
                        local_engine.setProperty("volume", vol if vol is not None else 1.0)
                        
                        voices = local_engine.getProperty("voices")
                        # Pick matching voice
                        pref = self.settings.get("ai_voice")
                        matched = False
                        for v in voices:
                            if pref == "Female" and ("zira" in v.name.lower() or "female" in v.name.lower()):
                                local_engine.setProperty("voice", v.id)
                                matched = True
                                break
                            elif pref == "Male" and ("david" in v.name.lower() or "male" in v.name.lower()):
                                local_engine.setProperty("voice", v.id)
                                matched = True
                                break
                        if not matched and voices:
                            local_engine.setProperty("voice", voices[0].id)

                        local_engine.say(sent)
                        local_engine.runAndWait()
            except Exception as e:
                self.logger.error(f"TTS Loop error: {e}")
            self.speak_queue.task_done()
        self.is_speaking = False

    def interrupt(self):
        """Stops vocal output immediately."""
        self.logger.info("Interrupting speech...")
        self.stop_requested = True
        with self.speak_queue.mutex:
            self.speak_queue.queue.clear()
        self.is_speaking = False

    def listen_microphone(self, timeout=5, phrase_time_limit=8):
        """Actively captures and transcribes a single command from mic."""
        with self.microphone as source:
            self.recognizer.adjust_for_ambient_noise(source, duration=0.8)
            self.logger.info("Microphone listening...")
            try:
                audio = self.recognizer.listen(source, timeout=timeout, phrase_time_limit=phrase_time_limit)
                text = self.recognizer.recognize_google(audio)
                self.logger.info(f"Transcribed: '{text}'")
                return text
            except sr.WaitTimeoutError:
                return ""
            except sr.UnknownValueError:
                self.logger.info("Speech unrecognised.")
                return ""
            except Exception as e:
                self.logger.error(f"Speech recognition failed: {e}")
                return ""

    def start_background_listening(self, callback_on_heard):
        """Starts a background daemon thread that checks for the wake word continuously."""
        self.logger.info("Starting background wake-word listener...")
        
        def bg_callback(recognizer, audio):
            try:
                text = recognizer.recognize_google(audio).lower()
                wake_word = self.settings.get("wake_word").lower()
                
                # If talking and user spoke, interrupt
                if self.is_speaking:
                    self.interrupt()
                
                if wake_word in text:
                    command = text.split(wake_word, 1)[1].strip()
                    callback_on_heard(command)
            except sr.UnknownValueError:
                pass
            except Exception as e:
                self.logger.error(f"Background recognition error: {e}")

        # Listen in background using SpeechRecognition's thread pool
        with self.microphone as source:
            self.recognizer.adjust_for_ambient_noise(source, duration=1.0)
            
        self.stop_listening_fn = self.recognizer.listen_in_background(
            self.microphone, 
            bg_callback, 
            phrase_time_limit=5
        )

    def stop_background_listening(self):
        """Shuts down background voice thread."""
        if self.stop_listening_fn:
            self.stop_listening_fn(wait_for_stop=False)
            self.stop_listening_fn = None
            self.logger.info("Background listener stopped.")
