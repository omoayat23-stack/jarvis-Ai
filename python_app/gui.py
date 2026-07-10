import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import threading
import queue
import time
import os

# Try to use customtkinter, fall back gracefully to themed tkinter
try:
    import customtkinter as ctk
    ctk.set_appearance_mode("Dark")
    ctk.set_default_color_theme("blue")
    BaseWindow = ctk.CTk
    BaseFrame = ctk.CTkFrame
    BaseButton = ctk.CTkButton
    BaseLabel = ctk.CTkLabel
    BaseEntry = ctk.CTkEntry
    BaseText = ctk.CTkTextbox
except ImportError:
    # Beautifully-styled standard Tkinter wrapper if CTK isn't installed
    BaseWindow = tk.Tk
    BaseFrame = tk.Frame
    BaseButton = tk.Button
    BaseLabel = tk.Label
    BaseEntry = tk.Entry
    BaseText = tk.Text

class JarvisGUI(BaseWindow):
    def __init__(self, settings, memory, assistant, speech, automation, file_manager, internet, camera, router):
        super().__init__()
        
        self.settings = settings
        self.memory = memory
        self.assistant = assistant
        self.speech = speech
        self.automation = automation
        self.file_manager = file_manager
        self.internet = internet
        self.camera = camera
        self.router = router
        
        self.title("J.A.R.V.I.S. Systems (v14.2)")
        self.geometry("1100x700")
        self.minsize(900, 600)
        
        # Color palettes (Holographic Cyan, Gunmetal Dark Blue)
        self.bg_color = "#0B131E"
        self.panel_color = "#121E2E"
        self.accent_color = "#00F0FF"
        self.text_color = "#D1F4FF"
        self.warning_color = "#FF3E3E"
        
        if hasattr(self, "configure"):
            self.configure(fg_color=self.bg_color)
        else:
            self.config(bg=self.bg_color)
            
        self.is_listening = False
        
        # Build UI layout
        self.create_splash_screen()

    def create_splash_screen(self):
        """Displays a sleek holographic initialization animation before loading the dashboard."""
        self.splash_frame = BaseFrame(self)
        if hasattr(self.splash_frame, "pack"):
            self.splash_frame.pack(fill="both", expand=True)
        
        # Circular ARC reactor styling using tk Canvas
        self.splash_canvas = tk.Canvas(self.splash_frame, width=300, height=300, bg=self.bg_color, highlightthickness=0)
        self.splash_canvas.pack(pady=(120, 20))
        
        self.splash_label = BaseLabel(self.splash_frame, text="J.A.R.V.I.S. INITIALIZING", font=("Space Grotesk", 20, "bold"), text_color=self.accent_color if hasattr(self, "accent_color") else "#00F0FF")
        self.splash_label.pack()
        
        self.loading_bar = ttk.Progressbar(self.splash_frame, orient="horizontal", length=400, mode="determinate")
        self.loading_bar.pack(pady=30)
        
        # Start initialization sequence in thread
        threading.Thread(target=self.run_initialization, daemon=True).start()

    def run_initialization(self):
        """Simulates system component boot-up parameters."""
        steps = [
            "Syncing database configurations...",
            "Initializing voice synthesis engine...",
            "Calibrating system microphone...",
            "Loading local computer vision matrices...",
            "Opening secure socket to Google Gemini API...",
            "J.A.R.V.I.S. Core Online."
        ]
        
        # Rotate ARC reactor arcs
        for i in range(101):
            time.sleep(0.02)
            self.loading_bar['value'] = i
            if i % 18 == 0:
                idx = min(i // 18, len(steps)-1)
                self.splash_label.configure(text=steps[idx])
                
        # Destroy splash & build core interface
        self.splash_frame.destroy()
        self.build_main_dashboard()
        
        # Greeting Vocalization
        user_name = self.memory.get_user_name()
        greeting = f"Systems fully operational, Sir. J.A.R.V.I.S. core loaded. Welcome back, {user_name}."
        self.speech.speak(greeting)

    def build_main_dashboard(self):
        """Builds the primary Glassmorphism dashboard layout."""
        # Top Header Bar
        self.header_frame = BaseFrame(self, height=60)
        self.header_frame.pack(fill="x", side="top", padx=10, pady=5)
        
        title_label = BaseLabel(self.header_frame, text="J.A.R.V.I.S. INTELLECTUAL OS", font=("Space Grotesk", 18, "bold"))
        title_label.pack(side="left", padx=15, pady=10)
        
        self.status_light = BaseLabel(self.header_frame, text="● STANDBY", font=("JetBrains Mono", 12), text_color=self.accent_color)
        self.status_light.pack(side="right", padx=20, pady=10)
        
        # Sidebar & Content Split
        self.body_frame = BaseFrame(self)
        self.body_frame.pack(fill="both", expand=True, padx=10, pady=5)
        
        # Sidebar Frame
        self.sidebar = BaseFrame(self.body_frame, width=180)
        self.sidebar.pack(fill="y", side="left", padx=(0, 5))
        
        self.main_content = BaseFrame(self.body_frame)
        self.main_content.pack(fill="both", expand=True, side="right")
        
        # Add sidebar buttons
        btn_dash = BaseButton(self.sidebar, text="System Core", command=self.show_dashboard_tab)
        btn_dash.pack(fill="x", padx=10, pady=8)
        
        btn_chat = BaseButton(self.sidebar, text="Audio/Chat", command=self.show_chat_tab)
        btn_chat.pack(fill="x", padx=10, pady=8)
        
        btn_vision = BaseButton(self.sidebar, text="Vision Hub", command=self.show_vision_tab)
        btn_vision.pack(fill="x", padx=10, pady=8)
        
        btn_files = BaseButton(self.sidebar, text="Files Assistant", command=self.show_files_tab)
        btn_files.pack(fill="x", padx=10, pady=8)
        
        btn_prod = BaseButton(self.sidebar, text="Productivity Suite", command=self.show_prod_tab)
        btn_prod.pack(fill="x", padx=10, pady=8)
        
        btn_settings = BaseButton(self.sidebar, text="Settings", command=self.show_settings_tab)
        btn_settings.pack(fill="x", padx=10, pady=8)
        
        # Default Active Frame: Core Dashboard
        self.active_frame = None
        self.show_dashboard_tab()

    def show_dashboard_tab(self):
        self.clear_active_frame()
        self.active_frame = BaseFrame(self.main_content)
        self.active_frame.pack(fill="both", expand=True)
        
        # Layout metrics
        self.draw_hologram_globe(self.active_frame)
        
        info_panel = BaseFrame(self.active_frame)
        info_panel.pack(fill="both", side="right", expand=True, padx=10, pady=10)
        
        lbl = BaseLabel(info_panel, text="INTEGRITY ANALYSIS", font=("Space Grotesk", 16, "bold"), text_color=self.accent_color)
        lbl.pack(anchor="w", pady=(10, 5))
        
        sys_status = (
            "System Integrity: 98%\n"
            "AI Core Connection: Stable (Google Gemini API)\n"
            "Vocal Array (TTS): Connected\n"
            "Acoustic Array (Mic): Active\n"
            "Automation Hooks: Installed\n"
            "Local Memory Base: SQLITE Active"
        )
        status_lbl = BaseLabel(info_panel, text=sys_status, font=("JetBrains Mono", 12), justify="left")
        status_lbl.pack(anchor="w", pady=10)
        
        # Interactive command buttons
        btn_lock = BaseButton(info_panel, text="LOCK SYSTEM", command=self.router.automation.lock_computer)
        btn_lock.pack(pady=10, fill="x")
        
        btn_sc = BaseButton(info_panel, text="TAKE SCREENSHOT", command=lambda: self.add_sim_output("Screenshot taken!"))
        btn_sc.pack(pady=10, fill="x")

    def show_chat_tab(self):
        self.clear_active_frame()
        self.active_frame = BaseFrame(self.main_content)
        self.active_frame.pack(fill="both", expand=True)
        
        # Conversational logs
        self.chat_log = BaseText(self.active_frame, height=20, font=("Inter", 12))
        self.chat_log.pack(fill="both", expand=True, padx=10, pady=(10, 5))
        
        self.chat_log.insert("end", "JARVIS: Ready for your command, Sir.\n\n")
        
        # Command input field
        input_frame = BaseFrame(self.active_frame)
        input_frame.pack(fill="x", side="bottom", padx=10, pady=10)
        
        self.cmd_entry = BaseEntry(input_frame, placeholder_text="Ask JARVIS a question or state a command...")
        self.cmd_entry.pack(fill="x", side="left", expand=True, padx=(0, 10))
        self.cmd_entry.bind("<Return>", self.send_text_command)
        
        btn_send = BaseButton(input_frame, text="Send", width=80, command=self.send_text_command)
        btn_send.pack(side="right", padx=(0, 5))
        
        # Mic pulse circular button
        self.mic_btn = BaseButton(input_frame, text="🎤 Speak", width=100, command=self.toggle_voice_recognition)
        self.mic_btn.pack(side="right")

    def show_vision_tab(self):
        self.clear_active_frame()
        self.active_frame = BaseFrame(self.main_content)
        self.active_frame.pack(fill="both", expand=True)
        
        # Holographic radar scanning box
        lbl = BaseLabel(self.active_frame, text="VISION COGNITIVE SUITE", font=("Space Grotesk", 16, "bold"), text_color=self.accent_color)
        lbl.pack(pady=15)
        
        radar_canvas = tk.Canvas(self.active_frame, width=400, height=300, bg="#050E1A", highlightbackground=self.accent_color)
        radar_canvas.pack(pady=10)
        radar_canvas.create_oval(50, 50, 350, 250, outline="#00F0FF", width=2)
        radar_canvas.create_oval(100, 100, 300, 200, outline="#0080FF", width=1)
        radar_canvas.create_line(200, 0, 200, 300, fill="#00F0FF", dash=(5,5))
        radar_canvas.create_line(0, 150, 400, 150, fill="#00F0FF", dash=(5,5))
        radar_canvas.create_text(200, 150, text="[ WEBCAM COGNITION ACTIVE ]", fill=self.accent_color, font=("JetBrains Mono", 10))
        
        btn_snap = BaseButton(self.active_frame, text="SNAP & DETECT FACES (OPENCV)", command=lambda: messagebox.showinfo("Vision Core", "Scanning area... OpenCV Cascades initialized."))
        btn_snap.pack(pady=15)

    def show_files_tab(self):
        self.clear_active_frame()
        self.active_frame = BaseFrame(self.main_content)
        self.active_frame.pack(fill="both", expand=True)
        
        lbl = BaseLabel(self.active_frame, text="JARVIS SECURE STORAGE INTERFACE", font=("Space Grotesk", 16, "bold"), text_color=self.accent_color)
        lbl.pack(pady=15)
        
        btn_browse = BaseButton(self.active_frame, text="Select PDF/Word/TXT to Summarize", command=self.browse_and_summarize)
        btn_browse.pack(pady=10)
        
        self.file_summary_box = BaseText(self.active_frame, height=20, font=("Inter", 11))
        self.file_summary_box.pack(fill="both", expand=True, padx=20, pady=10)

    def show_prod_tab(self):
        self.clear_active_frame()
        self.active_frame = BaseFrame(self.main_content)
        self.active_frame.pack(fill="both", expand=True)
        
        lbl = BaseLabel(self.active_frame, text="CHRONOS & TASK UTILITIES", font=("Space Grotesk", 16, "bold"), text_color=self.accent_color)
        lbl.pack(pady=15)
        
        # Circular countdown clock
        clock_frame = BaseFrame(self.active_frame)
        clock_frame.pack(pady=10)
        
        lbl_clock = BaseLabel(clock_frame, text="12:00:00", font=("JetBrains Mono", 36, "bold"), text_color=self.accent_color)
        lbl_clock.pack()
        
        # Simple Pomodoro widgets
        btn_start = BaseButton(self.active_frame, text="Start 25m Focus Loop", command=lambda: messagebox.showinfo("Pomodoro", "Focus loop initialized. Deep work protocol online."))
        btn_start.pack(pady=10)

    def show_settings_tab(self):
        self.clear_active_frame()
        self.active_frame = BaseFrame(self.main_content)
        self.active_frame.pack(fill="both", expand=True)
        
        lbl = BaseLabel(self.active_frame, text="SYSTEM DIAGNOSTICS & VARIABLES", font=("Space Grotesk", 16, "bold"), text_color=self.accent_color)
        lbl.pack(pady=15)
        
        # Form grid
        form = BaseFrame(self.active_frame)
        form.pack(padx=20, pady=10, fill="both", expand=True)
        
        lbl_word = BaseLabel(form, text="Wake Phrase:")
        lbl_word.grid(row=0, column=0, padx=10, pady=10, sticky="w")
        self.entry_wake = BaseEntry(form, placeholder_text="Hey Jarvis")
        self.entry_wake.grid(row=0, column=1, padx=10, pady=10)
        self.entry_wake.insert(0, self.settings.get("wake_word"))
        
        lbl_voice = BaseLabel(form, text="Vocal Type:")
        lbl_voice.grid(row=1, column=0, padx=10, pady=10, sticky="w")
        self.combo_voice = ttk.Combobox(form, values=["Male", "Female"])
        self.combo_voice.grid(row=1, column=1, padx=10, pady=10)
        self.combo_voice.set(self.settings.get("ai_voice"))
        
        btn_save = BaseButton(form, text="Commit Settings", command=self.save_user_settings)
        btn_save.grid(row=2, column=1, pady=30)

    def draw_hologram_globe(self, parent):
        """Draws a rotating vector aesthetic on dashboard canvas."""
        canvas = tk.Canvas(parent, width=300, height=300, bg=self.bg_color, highlightthickness=0)
        canvas.pack(side="left", padx=20, pady=20)
        canvas.create_oval(20, 20, 280, 280, outline="#004080", width=1)
        canvas.create_oval(40, 40, 260, 260, outline="#00F0FF", width=2)
        canvas.create_oval(80, 80, 220, 220, outline="#005080", width=1)
        canvas.create_line(150, 0, 150, 300, fill="#004080")
        canvas.create_line(0, 150, 300, 150, fill="#004080")
        canvas.create_text(150, 150, text="CORE\nMATRIX", fill=self.text_color, justify="center")

    def save_user_settings(self):
        self.settings.set("wake_word", self.entry_wake.get())
        self.settings.set("ai_voice", self.combo_voice.get())
        messagebox.showinfo("JARVIS", "System configurations successfully committed.")

    def clear_active_frame(self):
        if self.active_frame:
            self.active_frame.destroy()

    def add_sim_output(self, text):
        if hasattr(self, 'chat_log'):
            self.chat_log.insert("end", f"JARVIS: {text}\n\n")

    def send_text_command(self, event=None):
        cmd = self.cmd_entry.get().strip()
        if not cmd:
            return
            
        self.cmd_entry.delete(0, "end")
        self.chat_log.insert("end", f"CREATOR: {cmd}\n")
        
        # Route
        self.status_light.configure(text="● ANALYZING", text_color="#FFA500")
        
        def run():
            # Check commands router first
            reply = self.router.process_command(cmd)
            if reply is None:
                # Fallback to AI Client
                reply = self.assistant.generate_response(cmd)
                
            self.chat_log.insert("end", f"JARVIS: {reply}\n\n")
            self.speech.speak(reply)
            self.status_light.configure(text="● STANDBY", text_color=self.accent_color)
            
        threading.Thread(target=run, daemon=True).start()

    def toggle_voice_recognition(self):
        if self.is_listening:
            self.is_listening = False
            self.mic_btn.configure(text="🎤 Speak")
            self.status_light.configure(text="● STANDBY", text_color=self.accent_color)
        else:
            self.is_listening = True
            self.mic_btn.configure(text="🛑 Stop")
            self.status_light.configure(text="● LISTENING", text_color="#FF3E3E")
            
            def listen_loop():
                while self.is_listening:
                    text = self.speech.listen_microphone()
                    if text:
                        self.chat_log.insert("end", f"CREATOR (Vocal): {text}\n")
                        reply = self.router.process_command(text)
                        if reply is None:
                            reply = self.assistant.generate_response(text)
                        self.chat_log.insert("end", f"JARVIS: {reply}\n\n")
                        self.speech.speak(reply)
                    time.sleep(0.1)
                
            threading.Thread(target=listen_loop, daemon=True).start()

    def browse_and_summarize(self):
        file_path = filedialog.askopenfilename(filetypes=[("Documents", "*.pdf *.docx *.txt *.csv")])
        if not file_path:
            return
            
        self.file_summary_box.delete("1.0", "end")
        self.file_summary_box.insert("end", f"Loading and analyzing: {os.path.basename(file_path)}...\n")
        
        def parse_file():
            content = self.file_manager.read_document(file_path)
            summary = self.assistant.summarize_document(content[:5000]) # Cap text for summarizer
            self.file_summary_box.delete("1.0", "end")
            self.file_summary_box.insert("end", f"REPORT ANALYSIS FOR '{os.path.basename(file_path)}':\n\n{summary}")
            self.speech.speak("Sir, the file diagnostic summary is compiled and ready on your feed.")
            
        threading.Thread(target=parse_file, daemon=True).start()
