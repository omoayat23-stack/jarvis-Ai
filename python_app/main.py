import sys
import os
import logging
from utils import Utils, CameraManager
from settings import SettingsManager
from memory import MemoryManager
from speech import SpeechEngine
from automation import AutomationManager
from file_manager import FileManager
from internet import InternetAssistant
from assistant import GeminiAssistant
from commands import CommandRouter
from gui import JarvisGUI

def main():
    # 1. Setup global logging parameters
    Utils.setup_logging()
    logger = logging.getLogger("JARVIS.Main")
    logger.info("J.A.R.V.I.S. Systems Core Booting up...")

    # 2. Initialize Core system Managers (Settings and SQLITE SQLite DBs)
    settings = SettingsManager()
    memory = MemoryManager()

    # 3. Initialize low-level functional handlers
    speech = SpeechEngine(settings)
    automation = AutomationManager()
    file_manager = FileManager()
    internet = InternetAssistant()
    camera = CameraManager()

    # 4. Connect LLM context matrices
    assistant = GeminiAssistant(settings, memory)

    # 5. Connect intent parser commands router
    router = CommandRouter(automation, file_manager, internet, camera, speech, memory)

    # 6. Initialize and start graphical dashboard
    logger.info("Initializing Holographic Dashboard GUI...")
    app = JarvisGUI(
        settings=settings,
        memory=memory,
        assistant=assistant,
        speech=speech,
        automation=automation,
        file_manager=file_manager,
        internet=internet,
        camera=camera,
        router=router
    )
    
    # 7. Start wake-phrase listener in background thread
    def on_heard(cmd):
        logger.info(f"Wake word phrase triggered! Command heard: '{cmd}'")
        app.add_sim_output(f"[Voice Activation Triggered]: '{cmd}'")
        reply = router.process_command(cmd)
        if reply is None:
            reply = assistant.generate_response(cmd)
        app.add_sim_output(reply)
        speech.speak(reply)

    try:
        speech.start_background_listening(on_heard)
    except Exception as e:
        logger.error(f"Failed to start background listening thread: {e}. Mic might be in use or unavailable.")

    # 8. Start main GUI loop
    try:
        app.mainloop()
    except KeyboardInterrupt:
        logger.info("Shutdown requested via KeyboardInterrupt.")
    finally:
        logger.info("De-initializing arrays... Powering down J.A.R.V.I.S.")
        speech.stop_background_listening()
        memory.close()
        sys.exit(0)

if __name__ == "__main__":
    main()
