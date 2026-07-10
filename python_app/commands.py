import os
import re
import logging

class CommandRouter:
    def __init__(self, automation, file_manager, internet, camera, speech, memory):
        self.logger = logging.getLogger("JARVIS.Router")
        self.automation = automation
        self.file_manager = file_manager
        self.internet = internet
        self.camera = camera
        self.speech = speech
        self.memory = memory

    def process_command(self, phrase, text_output_callback=None):
        """Checks for direct hotkey matches first, falls back to AI processing."""
        clean_phrase = phrase.lower().strip()
        self.logger.info(f"Processing command input: '{clean_phrase}'")
        
        # Check custom commands defined by the user in SQL
        customs = self.memory.get_custom_commands()
        if clean_phrase in customs:
            cmd_info = customs[clean_phrase]
            self.logger.info(f"Found matched custom command: {cmd_info}")
            if cmd_info["action_type"] == "Launch Application":
                self.automation.open_application(cmd_info["parameter"])
                return f"Initiated custom action: Launching {cmd_info['parameter']}."
            elif cmd_info["action_type"] == "Open URL":
                self.automation.open_website(cmd_info["parameter"])
                return f"Initiated custom action: Opening {cmd_info['parameter']}."

        # 1. System Automation Direct Matches
        if "lock computer" in clean_phrase or "lock pc" in clean_phrase:
            self.automation.lock_computer()
            return "Locking system, Sir."
            
        elif "screenshot" in clean_phrase:
            ret, res = self.automation.take_screenshot()
            if ret:
                return f"Screenshot captured successfully, Sir. Saved in captures folder."
            return f"Failed to save screenshot: {res}"
            
        elif "mute audio" in clean_phrase or "mute system" in clean_phrase:
            self.automation.mute_audio(True)
            return "System sound muted."
            
        elif "unmute audio" in clean_phrase:
            self.automation.mute_audio(False)
            return "System sound unmuted."
            
        elif "volume" in clean_phrase:
            # Extract number
            numbers = re.findall(r"\d+", clean_phrase)
            if numbers:
                pct = int(numbers[0])
                self.automation.adjust_volume(pct)
                return f"System volume adjusted to {pct} percent, Sir."
            
        elif "brightness" in clean_phrase:
            numbers = re.findall(r"\d+", clean_phrase)
            if numbers:
                pct = int(numbers[0])
                self.automation.adjust_brightness(pct)
                return f"Screen brightness adjusted to {pct} percent."

        # 2. Application Launch Triggers
        match = re.search(r"(?:open|launch) (chrome|edge|notepad|calculator|spotify|vscode|discord|whatsapp)", clean_phrase)
        if match:
            app = match.group(1)
            self.automation.open_application(app)
            return f"Opening {app} immediately, Sir."

        # 3. Internet Operations
        if "search google for" in clean_phrase or "google search" in clean_phrase:
            q = clean_phrase.split("for", 1)[-1].strip()
            self.internet.search_google(q)
            return f"Searching Google for '{q}'."
            
        elif "search youtube for" in clean_phrase or "play on youtube" in clean_phrase:
            q = clean_phrase.split("for", 1)[-1].strip()
            if "youtube" in q:
                q = q.replace("youtube", "").strip()
            self.internet.search_youtube(q)
            return f"Searching YouTube for '{q}'."
            
        elif "weather in" in clean_phrase:
            loc = clean_phrase.split("in", 1)[-1].strip()
            success, info = self.internet.get_weather(loc)
            if success:
                if "text" in info:
                    return f"Here is the weather: {info['text']}."
                return f"Sir, the weather in {info['location']} is currently {info['temperature']} and {info['description']} with {info['humidity']} humidity."
            return "Weather telemetry unavailable."
            
        elif "news headlines" in clean_phrase or "read the news" in clean_phrase:
            success, headlines = self.internet.get_news_headlines()
            if success:
                resp = "Here are the top news headlines:\n"
                for h in headlines:
                    resp += f"- {h['title']} (Source: {h['source']})\n"
                return resp
            return "News feeds are currently inaccessible."

        # 4. Multimedia & Camera
        if "open camera" in clean_phrase or "take a photo" in clean_phrase:
            success, path = self.camera.capture_image()
            if success:
                return f"Camera capture complete, Sir. Image stored at {path}."
            return f"Camera module reported an anomaly: {path}"
            
        elif "scan barcode" in clean_phrase or "scan qr" in clean_phrase:
            success, result = self.camera.scan_code()
            if success:
                return f"Barcode scan successful. Data reads: '{result['data']}' (Type: {result['type']})."
            return f"Code scanner reports: {result}"

        # 5. File Organizers
        if "organize folder" in clean_phrase:
            # Extract folder path
            path = phrase.split("folder", 1)[-1].strip()
            if os.path.exists(path):
                success, msg = self.file_manager.organize_folder(path)
                return msg
            return f"Sir, the directory '{path}' could not be located."

        # No direct trigger matched -> send to AI for rich response
        return None
