import os
import subprocess
import logging
import pyautogui
import psutil
import keyboard
import webbrowser
from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL

# For Windows Volume Control
try:
    from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
except ImportError:
    AudioUtilities = None

class AutomationManager:
    def __init__(self):
        self.logger = logging.getLogger("JARVIS.Automation")
        pyautogui.FAILSAFE = True  # Move mouse to top-left corner to abort pyautogui actions

    def open_application(self, app_name):
        """Launches a local desktop application or system tool."""
        app_map = {
            "chrome": "chrome.exe",
            "edge": "msedge.exe",
            "vscode": "code",
            "notepad": "notepad.exe",
            "calculator": "calc.exe",
            "word": "winword.exe",
            "excel": "excel.exe",
            "powerpoint": "powerpnt.exe",
            "explorer": "explorer.exe",
            "spotify": "spotify.exe",
            "discord": "discord.exe",
            "whatsapp": "whatsapp.exe"
        }
        
        name_clean = app_name.lower().strip().replace(" ", "")
        executable = app_map.get(name_clean, app_name)
        
        self.logger.info(f"Attempting to launch application: {executable}")
        try:
            # First try using start command (handles environment path resolution)
            subprocess.Popen(f"start {executable}", shell=True)
            return True, f"Launched {app_name} successfully."
        except Exception as e:
            # Fallback direct subprocess execution
            try:
                subprocess.Popen([executable])
                return True, f"Launched {executable}."
            except Exception as e_inner:
                self.logger.error(f"Failed to launch app {app_name}: {e_inner}")
                return False, f"Could not launch {app_name}. Please verify it is in your system PATH or install directory."

    def open_website(self, url):
        """Launches a website in the default browser."""
        if not url.startswith("http"):
            url = f"https://{url}"
        self.logger.info(f"Opening URL: {url}")
        try:
            webbrowser.open(url)
            return True, f"Opening website {url}."
        except Exception as e:
            self.logger.error(f"Website navigation failed: {e}")
            return False, f"Unable to open website: {e}"

    def take_screenshot(self, filename="screenshot.png"):
        """Captures a screenshot of the main screen and saves it."""
        try:
            os.makedirs("captures", exist_ok=True)
            path = os.path.join("captures", filename)
            screenshot = pyautogui.screenshot()
            screenshot.save(path)
            self.logger.info(f"Screenshot taken and saved to {path}")
            return True, path
        except Exception as e:
            self.logger.error(f"Screenshot failed: {e}")
            return False, f"Failed to take screenshot: {e}"

    def get_clipboard_contents(self):
        """Reads contents of clipboard securely."""
        try:
            import pyperclip
            return pyperclip.paste()
        except ImportError:
            # Fallback using standard tkinter clipboard access
            try:
                import tkinter as tk
                root = tk.Tk()
                root.withdraw()
                text = root.clipboard_get()
                root.destroy()
                return text
            except Exception as e:
                self.logger.error(f"Clipboard access failed: {e}")
                return ""

    def copy_to_clipboard(self, text):
        """Copies generated text to local clipboard."""
        try:
            import pyperclip
            pyperclip.copy(text)
            return True
        except ImportError:
            try:
                import tkinter as tk
                root = tk.Tk()
                root.withdraw()
                root.clipboard_clear()
                root.clipboard_append(text)
                root.update()
                root.destroy()
                return True
            except Exception as e:
                self.logger.error(f"Failed to copy to clipboard: {e}")
                return False

    def adjust_volume(self, level_percentage):
        """Sets Windows system master volume to exact percentage (0-100)."""
        if AudioUtilities is None:
            # Fallback using pyautogui to send volume keys
            self.logger.warning("PyCaw not found. Adjusting volume using keyboard simulation keys.")
            # Set to zero then raise up
            for _ in range(50):
                pyautogui.press('volumedown')
            for _ in range(int(level_percentage / 2)):
                pyautogui.press('volumeup')
            return True, f"Simulated adjusting volume to roughly {level_percentage}%."
            
        try:
            devices = AudioUtilities.GetSpeakers()
            interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
            volume = cast(interface, POINTER(IAudioEndpointVolume))
            
            # Volume range is in dB. Using SetMasterVolumeLevelScalar (0.0 to 1.0)
            scalar = max(0.0, min(1.0, float(level_percentage) / 100.0))
            volume.SetMasterVolumeLevelScalar(scalar, None)
            return True, f"Volume set to {level_percentage}%."
        except Exception as e:
            self.logger.error(f"Failed to adjust system volume: {e}")
            return False, f"Failed to adjust master volume: {e}"

    def adjust_brightness(self, level_percentage):
        """Controls screen brightness level."""
        try:
            import screen_brightness_control as sbc
            sbc.set_brightness(level_percentage)
            return True, f"Brightness adjusted to {level_percentage}%."
        except Exception as e:
            # Fallback using PowerShell command for monitor brightness
            try:
                cmd = f"powershell (Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods).WmiSetBrightness(1, {level_percentage})"
                subprocess.Popen(cmd, shell=True)
                return True, f"Adjusting monitor brightness to {level_percentage}% via WMI."
            except Exception as e_inner:
                self.logger.error(f"Brightness change failed: {e_inner}")
                return False, "Failed to adjust screen brightness. Your hardware might not support this."

    def mute_audio(self, should_mute=True):
        """Mutes or unmutes Windows audio."""
        if AudioUtilities:
            try:
                devices = AudioUtilities.GetSpeakers()
                interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
                volume = cast(interface, POINTER(IAudioEndpointVolume))
                volume.SetMute(1 if should_mute else 0, None)
                return True, "Audio muted." if should_mute else "Audio unmuted."
            except Exception as e:
                self.logger.error(f"Mute toggle failed: {e}")
        
        # Keyboard fallback
        pyautogui.press('volumemute')
        return True, "Simulating mute hotkey."

    def lock_computer(self):
        """Locks the Windows machine instantly."""
        self.logger.info("Locking PC...")
        try:
            subprocess.Popen("rundll32.exe user32.dll,LockWorkStation", shell=True)
            return True, "Computer locked."
        except Exception as e:
            self.logger.error(f"Lock Workstation failed: {e}")
            return False, f"Could not lock station: {e}"

    def restart_computer(self):
        """Triggers local Windows system reboot."""
        self.logger.warning("Rebooting computer...")
        os.system("shutdown /r /t 10 /c \"JARVIS has requested a system restart.\"")
        return True, "Rebooting in 10 seconds."

    def shutdown_computer(self):
        """Triggers Windows system shutdown."""
        self.logger.warning("Shutting down computer...")
        os.system("shutdown /s /t 10 /c \"JARVIS has requested a system shutdown.\"")
        return True, "Shutting down in 10 seconds."

    def sleep_computer(self):
        """Puts Windows into suspended low-power mode."""
        self.logger.info("Putting computer to sleep...")
        try:
            # Disables hibernation to enforce real sleep state, then triggers standby
            subprocess.Popen("powercfg -h off && rundll32.exe powrprof.dll,SetSuspendState 0,1,0", shell=True)
            return True, "Entering sleep mode."
        except Exception as e:
            self.logger.error(f"Sleep mode failed: {e}")
            return False, f"Failed to put computer to sleep: {e}"
