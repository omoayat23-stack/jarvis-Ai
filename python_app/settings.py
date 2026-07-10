import os
import json
import logging

SETTINGS_FILE = "settings.json"

DEFAULT_SETTINGS = {
    "theme": "Dark",
    "font_size": 14,
    "ai_voice": "Male",
    "voice_rate": 175,
    "voice_volume": 1.0,
    "wake_word": "Hey Jarvis",
    "gemini_api_key": "",
    "language": "en-US",
    "notifications_enabled": True,
    "active_mic": "Default",
    "active_speaker": "Default"
}

class SettingsManager:
    def __init__(self):
        self.logger = logging.getLogger("JARVIS.Settings")
        self.settings = self.load_settings()

    def load_settings(self):
        """Loads settings from JSON file or creates default ones."""
        if os.path.exists(SETTINGS_FILE):
            try:
                with open(SETTINGS_FILE, "r") as f:
                    loaded = json.load(f)
                    # Merge with defaults in case of missing keys
                    for key, val in DEFAULT_SETTINGS.items():
                        if key not in loaded:
                            loaded[key] = val
                    return loaded
            except Exception as e:
                self.logger.error(f"Error loading settings: {e}. Reverting to defaults.")
                return DEFAULT_SETTINGS.copy()
        else:
            self.save_settings(DEFAULT_SETTINGS)
            return DEFAULT_SETTINGS.copy()

    def save_settings(self, settings_data=None):
        """Saves configuration to settings.json."""
        if settings_data:
            self.settings = settings_data
        try:
            with open(SETTINGS_FILE, "w") as f:
                json.dump(self.settings, f, indent=4)
            self.logger.info("Settings saved successfully.")
        except Exception as e:
            self.logger.error(f"Failed to save settings: {e}")

    def get(self, key):
        """Gets a setting value."""
        return self.settings.get(key, DEFAULT_SETTINGS.get(key))

    def set(self, key, value):
        """Sets a setting value and saves immediately."""
        self.settings[key] = value
        self.save_settings()
