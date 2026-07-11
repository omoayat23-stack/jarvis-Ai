import React, { useState, useEffect, useRef } from "react";
import { 
  Mic, MicOff, Send, Volume2, VolumeX, Shield, Play, Square, Pause, RotateCcw, 
  Settings, Bot, User, Camera, FileText, Clipboard, Search, AlertCircle, RefreshCw, 
  Sliders, Terminal, Download, Folder, Trash, Layers, Eye, FileUp, Sparkles, 
  Clock, CheckSquare, Calendar, Bell, HelpCircle, Code, Cpu, Activity, Info, GitMerge, Network
} from "lucide-react";

import ChainingMatrix from "./components/ChainingMatrix";
import CoreTopology from "./components/CoreTopology";
import { AcousticVisualizer } from "./components/AcousticVisualizer";
import { GestureMappingRegistry } from "./components/GestureMappingRegistry";
import { WakeWordDetector, WakeWordState } from "./lib/wakeWord";
import { AudioPipelineManager } from "./lib/audioPipeline";
const hudBg = "/src/assets/images/hud_background_1783680395306.jpg";

// Types
interface ChatTurn {
  role: "user" | "jarvis";
  text: string;
  timestamp: string;
}

interface PythonFile {
  name: string;
  content: string;
}

interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: "work" | "personal" | "automation";
}

interface Note {
  id: string;
  title: string;
  content: string;
  timestamp: string;
}

interface Reminder {
  id: string;
  text: string;
  time: string;
  triggered: boolean;
}

export default function App() {
  // Real-time ticking clock for top header
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "vocal" | "vision" | "files" | "creator" | "productivity" | "explorer" | "settings" | "chaining" | "topology"
  >("dashboard");

  // System Diagnostics (Simulated Telemetry)
  const [cpuLoad, setCpuLoad] = useState<number>(14);
  const [memLoad, setMemLoad] = useState<number>(4.2);
  const [latency, setLatency] = useState<number>(12);
  const [powerOutput, setPowerOutput] = useState<number>(1.4);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [systemIntegrity, setSystemIntegrity] = useState<number>(98);
  const [systemLogs, setSystemLogs] = useState<string[]>([]);

  // Vocal / Chat State
  const [chatInput, setChatInput] = useState<string>("");
  const [chats, setChats] = useState<ChatTurn[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [aiStatus, setAiStatus] = useState<"STANDBY" | "LISTENING" | "USER_SPEAKING" | "THINKING" | "SPEAKING">("STANDBY");
  const [isVoiceOn, setIsVoiceOn] = useState<boolean>(true);
  const [isWakeWordActive, setIsWakeWordActive] = useState<boolean>(false);
  const [isHandsFree, setIsHandsFree] = useState<boolean>(false);
  const [wakeDetectorState, setWakeDetectorState] = useState<WakeWordState>("OFF");
  const [wakeDetectorEnergy, setWakeDetectorEnergy] = useState<number>(0);
  const [wakeSensitivity, setWakeSensitivity] = useState<number>(65);
  const detectorRef = useRef<WakeWordDetector | null>(null);
  const audioPipelineRef = useRef<AudioPipelineManager | null>(null);

  // Real-time Voice Session & VAD silence refs
  const silenceStartRef = useRef<number>(0);
  const bargeInCooldownRef = useRef<number>(0);
  const aiStatusRef = useRef<string>("STANDBY");
  const isHandsFreeRef = useRef<boolean>(false);

  // Synchronize state values to refs to prevent stale closure capturing in callbacks
  useEffect(() => {
    aiStatusRef.current = aiStatus;
  }, [aiStatus]);

  useEffect(() => {
    isHandsFreeRef.current = isHandsFree;
  }, [isHandsFree]);

  // Real-time Raw Transcript History Tracking State
  const [rawTranscripts, setRawTranscripts] = useState<{
    id: string;
    text: string;
    timestamp: string;
    confidence: number;
    volume: number;
    isConsole?: boolean;
  }[]>([
    { id: "seed-1", text: "initialize primary security matrix protocol", timestamp: "10:01:22 AM", confidence: 0.98, volume: 72, isConsole: false },
    { id: "seed-2", text: "consult deep database on bms studio events", timestamp: "10:02:05 AM", confidence: 0.94, volume: 84, isConsole: false },
    { id: "seed-3", text: "render cinematic preview countdown graphic", timestamp: "10:03:14 AM", confidence: 0.89, volume: 65, isConsole: false },
  ]);

  const addRawTranscript = (text: string, confidence?: number, volume?: number, isConsole: boolean = false) => {
    const newTranscript = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      timestamp: new Date().toLocaleTimeString(),
      confidence: confidence !== undefined ? confidence : (0.88 + Math.random() * 0.11),
      volume: volume !== undefined ? volume : Math.floor(62 + Math.random() * 26),
      isConsole
    };
    setRawTranscripts((prev) => [newTranscript, ...prev].slice(0, 40));
  };

  // Settings State
  const [userName, setUserName] = useState<string>("Sir");
  const [wakeWord, setWakeWord] = useState<string>("Hey Jarvis");
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1);
  const [voiceVolume, setVoiceVolume] = useState<number>(1);
  const [voiceGender, setVoiceGender] = useState<"Male" | "Female">("Male");

  // Webcam Vision State
  const [hasWebcamPermission, setHasWebcamPermission] = useState<boolean | null>(null);
  const [isCameraOn, setIsCameraOn] = useState<boolean>(false);
  const [visionPrompt, setVisionPrompt] = useState<string>("Describe what you see in front of you.");
  const [visionReport, setVisionReport] = useState<string>("");
  const [isVisionScanning, setIsVisionScanning] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDestructivePending, setIsDestructivePending] = useState<boolean>(false);
  const [isCommunicationsLinkActive, setIsCommunicationsLinkActive] = useState<boolean>(true);

  // File Assistant State
  const [fileText, setFileText] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [fileSummary, setFileSummary] = useState<string>("");
  const [isFileAnalyzing, setIsFileAnalyzing] = useState<boolean>(false);

  // Creator Panel State
  const [creatorPrompt, setCreatorPrompt] = useState<string>("");
  const [creatorTemplate, setCreatorTemplate] = useState<string>("email");
  const [creatorOutput, setCreatorOutput] = useState<string>("");
  const [isCreatingContent, setIsCreatingContent] = useState<boolean>(false);

  // Productivity State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskInput, setTaskInput] = useState<string>("");
  const [taskCategory, setTaskCategory] = useState<"work" | "personal" | "automation">("work");
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteTitle, setNoteTitle] = useState<string>("");
  const [noteContent, setNoteContent] = useState<string>("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteSearch, setNoteSearch] = useState<string>("");

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [reminderText, setReminderText] = useState<string>("");
  const [reminderTime, setReminderTime] = useState<string>("");

  // Pomodoro State
  const [pomodoroMinutes, setPomodoroMinutes] = useState<number>(25);
  const [pomodoroSeconds, setPomodoroSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<"focus" | "break">("focus");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Python Code Explorer State
  const [pythonFiles, setPythonFiles] = useState<PythonFile[]>([]);
  const [selectedPythonFile, setSelectedPythonFile] = useState<PythonFile | null>(null);
  const [isLoadingPythonFiles, setIsLoadingPythonFiles] = useState<boolean>(true);

  // Speech Recognition Ref
  const recognitionRef = useRef<any>(null);
  const [speechMode, setSpeechMode] = useState<"browser" | "cloud">("browser");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Background Canvas Starfield Ref
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Notification Toast State
  const [toasts, setToasts] = useState<{ id: string; text: string; type: "info" | "warning" | "success" }[]>([]);

  const addToast = (text: string, type: "info" | "warning" | "success" = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Add system console log
  const logSystem = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setSystemLogs((prev) => [`[${time}] ${msg}`, ...prev.slice(0, 49)]);
  };

  // Load Initial Settings & Files
  useEffect(() => {
    // Local storage retrievals
    const storedName = localStorage.getItem("jarvis_user_name");
    if (storedName) setUserName(storedName);
    const storedWakeWord = localStorage.getItem("jarvis_wake_word");
    if (storedWakeWord) setWakeWord(storedWakeWord);
    const storedSensitivity = localStorage.getItem("jarvis_wake_sensitivity");
    if (storedSensitivity) setWakeSensitivity(parseInt(storedSensitivity));
    const storedWakeActive = localStorage.getItem("jarvis_wake_active");
    if (storedWakeActive === "true") setIsWakeWordActive(true);
    
    const storedChats = localStorage.getItem("jarvis_chat_history");
    if (storedChats) {
      setChats(JSON.parse(storedChats));
    } else {
      setChats([
        { role: "jarvis", text: `Systems fully operational, Sir. J.A.R.V.I.S. core loaded. Ready for your command.`, timestamp: new Date().toLocaleTimeString() }
      ]);
    }

    const storedTasks = localStorage.getItem("jarvis_tasks");
    if (storedTasks) setTasks(JSON.parse(storedTasks));
    const storedNotes = localStorage.getItem("jarvis_notes");
    if (storedNotes) setNotes(JSON.parse(storedNotes));
    const storedReminders = localStorage.getItem("jarvis_reminders");
    if (storedReminders) setReminders(JSON.parse(storedReminders));

    logSystem("Core boot process initiated.");
    logSystem("Secure handshakes with Express backend finalized.");
    logSystem("Readying Google Gemini API connection layer.");

    fetchPythonFiles();
    initSpeechRecognition();
    initBackgroundCanvas();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Sync state helpers
  useEffect(() => {
    localStorage.setItem("jarvis_tasks", JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem("jarvis_notes", JSON.stringify(notes));
  }, [notes]);
  useEffect(() => {
    localStorage.setItem("jarvis_reminders", JSON.stringify(reminders));
  }, [reminders]);

  // Synchronize dynamic background AudioWorklet Wake Word Detector
  useEffect(() => {
    // Lazy init the wake word detector on demand
    if (!detectorRef.current) {
      detectorRef.current = new WakeWordDetector({
        onTrigger: () => {
          // Play modern activation ping or speak
          addToast("Acoustic Wake Word 'Hey Jarvis' Detected!", "success");
          
          // Trigger the primary SpeechRecognition mic recording
          // 1. Cancel current speaking if J.A.R.V.I.S. is speaking
          if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
          }
          
          // 2. Open the recording stream (respecting speechMode: cloud vs browser)
          if (speechMode === "cloud") {
            startRecording();
          } else {
            try {
              setAiStatus((status) => {
                if (status !== "LISTENING" && status !== "USER_SPEAKING" && status !== "THINKING" && status !== "SPEAKING") {
                  // Not active - start listening for actual command!
                  setTimeout(() => {
                    try {
                      recognitionRef.current?.start();
                    } catch (err) {
                      console.warn("Could not start SpeechRecognition on wake-word trigger:", err);
                    }
                  }, 100);
                  return "LISTENING";
                }
                return status;
              });
            } catch (e) {
              console.warn("Wake trigger start failed:", e);
            }
          }
          
          // Trigger a subtle activation tone
          try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(880, audioCtx.currentTime); // high ping
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
          } catch (err) {}
        },
        onEnergy: (rms) => {
          setWakeDetectorEnergy(rms);

          const currentStatus = aiStatusRef.current;
          const currentHandsFree = isHandsFreeRef.current;

          // Only automate loops when Hands-Free session is explicitly active
          if (!currentHandsFree) return;

          // 1. BARGE-IN / INTERRUPTION HANDLING
          // If JARVIS is currently speaking, check if user voice exceeds interruption threshold
          if (currentStatus === "SPEAKING") {
            const now = Date.now();
            // Guard period of 1.2s to prevent echo from voice playback triggering false barge-ins
            if (now > bargeInCooldownRef.current && rms > 0.05) {
              logSystem("Sir, vocal interruption detected. Halting speech stream and listening...");
              
              if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
              }

              // Feedback tone for successful barge-in
              try {
                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.frequency.setValueAtTime(440, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.15);
              } catch (e) {}

              setAiStatus("USER_SPEAKING");
              silenceStartRef.current = 0; // reset VAD timer

              if (speechMode === "cloud") {
                startRecording();
              } else {
                try {
                  recognitionRef.current?.start();
                } catch (err) {
                  console.warn("Barge-in Mic start failed:", err);
                }
              }
            }
            return;
          }

          // 2. VOICE ACTIVITY DETECTION (VAD)
          // Transition to USER_SPEAKING when amplitude crosses voice threshold
          if (currentStatus === "LISTENING") {
            if (rms > 0.02) {
              setAiStatus("USER_SPEAKING");
              silenceStartRef.current = 0;
              logSystem("VAD: Acoustic activity detected. Recording spoken command...");
            }
            return;
          }

          // Monitor silence to auto-detect finished speech
          if (currentStatus === "USER_SPEAKING") {
            if (rms < 0.012) {
              if (silenceStartRef.current === 0) {
                silenceStartRef.current = Date.now();
              } else {
                const silenceDuration = Date.now() - silenceStartRef.current;
                // If silent for 1.4 seconds, conclude recording automatically!
                if (silenceDuration > 1400) {
                  logSystem("VAD: Silence duration threshold reached. Finalizing recording...");
                  setAiStatus("THINKING");
                  silenceStartRef.current = 0;

                  if (speechMode === "cloud") {
                    stopRecording();
                  } else {
                    try {
                      recognitionRef.current?.stop();
                    } catch (err) {
                      console.warn("VAD stop fail:", err);
                    }
                  }
                }
              }
            } else {
              silenceStartRef.current = 0; // reset silence duration while user is actively talking
            }
            return;
          }
        },
        onLog: (msg) => {
          logSystem(msg);
        },
        onStateChange: (state) => {
          setWakeDetectorState(state);
        },
        onError: (err) => {
          console.warn("WakeWordDetector error:", err);
          addToast("Background Wake Word error: " + (err.message || err), "warning");
          setIsWakeWordActive(false);
        }
      });
    }

    // Configure sensitivity dynamically based on state
    const thresholdHigh = 0.1 - (wakeSensitivity / 100) * 0.09;
    const thresholdLow = thresholdHigh * 0.35;
    detectorRef.current.configure({ thresholdHigh, thresholdLow });

    if (isWakeWordActive || isHandsFree) {
      detectorRef.current.start().catch((err) => {
        console.error("Failed to start background wake word:", err);
        setIsWakeWordActive(false);
      });
    } else {
      detectorRef.current.stop();
      setWakeDetectorEnergy(0);
    }

    return () => {
      // Cleanup is handled on unmount
    };
  }, [isWakeWordActive, isHandsFree, wakeSensitivity, speechMode]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (detectorRef.current) {
        detectorRef.current.stop();
      }
    };
  }, []);

  // Live Simulated Telemetry
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuLoad(Math.floor(8 + Math.random() * 12));
      setLatency(Math.floor(10 + Math.random() * 6));
      if (Math.random() > 0.85) {
        setPowerOutput(parseFloat((1.2 + Math.random() * 0.4).toFixed(2)));
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Circular Pomodoro Timer Logic
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        if (pomodoroSeconds > 0) {
          setPomodoroSeconds((prev) => prev - 1);
        } else if (pomodoroMinutes > 0) {
          setPomodoroMinutes((prev) => prev - 1);
          setPomodoroSeconds(59);
        } else {
          // Timer ended
          clearInterval(timerRef.current!);
          setIsTimerRunning(false);
          const nextMode = timerMode === "focus" ? "break" : "focus";
          setTimerMode(nextMode);
          setPomodoroMinutes(nextMode === "focus" ? 25 : 5);
          setPomodoroSeconds(0);
          addToast(timerMode === "focus" ? "Sir, deep focus cycle complete. Please take a break." : "Break finished, Sir. Time to focus.", "success");
          speakText(timerMode === "focus" ? "Sir, deep focus cycle complete. Take a short pause." : "Your pause is finished, Sir. Time to re-engage.");
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, pomodoroMinutes, pomodoroSeconds]);

  // Background Particle Canvas
  const initBackgroundCanvas = () => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particles list
    const particles: { x: number; y: number; vx: number; vy: number; radius: number }[] = [];
    const numParticles = 40;
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 1.5 + 0.5,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(0, 240, 255, 0.05)";
      
      // Draw grid
      ctx.strokeStyle = "rgba(0, 240, 255, 0.02)";
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw and move particles
      ctx.fillStyle = "rgba(0, 240, 255, 0.2)";
      particles.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw connections
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 150) {
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.08 * (1 - dist / 150)})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
    };
  };

  // Fetch Python Files
  const fetchPythonFiles = async () => {
    try {
      const res = await fetch("/api/python/files");
      const data = await res.json();
      if (data.files) {
        setPythonFiles(data.files);
        const main = data.files.find((f: any) => f.name === "main.py") || data.files[0];
        setSelectedPythonFile(main);
        logSystem("Loaded python desktop assistant code repositories.");
      }
      setIsLoadingPythonFiles(false);
    } catch (err) {
      console.error("Failed to load Python scripts:", err);
      logSystem("Error fetching python desktop source repositories.");
      setIsLoadingPythonFiles(false);
    }
  };

  // Helper to prime voice output on user gesture to avoid browser blocking policies
  const primeSpeech = () => {
    if (window.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance("");
        u.volume = 0;
        window.speechSynthesis.speak(u);
      } catch (err) {
        console.warn("Could not prime speech synthesis:", err);
      }
    }
  };

  // Voice Speech Synthesis (Text-to-Speech)
  const speakText = (text: string) => {
    if (!isVoiceOn) return;
    if (!window.speechSynthesis) {
      logSystem("Speech synthesis API not supported by browser.");
      return;
    }

    // Cancel anything currently playing to prevent queuing delays & allow interruption!
    window.speechSynthesis.cancel();
    audioPipelineRef.current?.setSpeakingState(false);

    setAiStatus("SPEAKING");
    bargeInCooldownRef.current = Date.now() + 1200; // 1.2s guard to prevent feedback loop on start
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB"; // Default to classy British JARVIS accent
    utterance.rate = voiceSpeed;
    utterance.volume = voiceVolume;

    // Pick British Accent / Metallic Voice
    const voices = window.speechSynthesis.getVoices();
    let selectedVoice = null;
    
    if (voiceGender === "Female") {
      selectedVoice = voices.find((v) => v.name.includes("Zira") || v.name.includes("Female") || v.lang.startsWith("en-GB"));
    } else {
      // Preference: British accented male (classic JARVIS voice!)
      selectedVoice = voices.find((v) => v.lang === "en-GB" && v.name.includes("Male"));
      if (!selectedVoice) {
        selectedVoice = voices.find((v) => v.name.includes("David") || v.name.includes("Male") || v.lang.startsWith("en-US"));
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      audioPipelineRef.current?.setSpeakingState(true);
    };

    utterance.onend = () => {
      audioPipelineRef.current?.setSpeakingState(false);
      setAiStatus("STANDBY");
      
      // Auto-restart listening if Conversational Hands-Free loop is active!
      const currentHandsFree = isHandsFreeRef.current;
      if (currentHandsFree) {
        logSystem("Hands-free Conversational loop re-engaging microphone array.");
        setTimeout(() => {
          if (!isHandsFreeRef.current) return; // double check they didn't toggle off during the pause
          if (speechMode === "cloud") {
            startRecording();
          } else {
            try {
              recognitionRef.current?.start();
            } catch (err) {
              console.warn("Could not auto-start mic after speaking end:", err);
            }
          }
        }, 400);
      }
    };

    utterance.onerror = (e) => {
      audioPipelineRef.current?.setSpeakingState(false);
      // Ignored standard interrupts/cancellations to avoid polluting logs or triggering errors
      if (e.error === "interrupted" || e.error === "canceled" || e.error === "not-allowed" || e.error === "synthesis-failed") {
        setAiStatus("STANDBY");
        return;
      }
      console.warn("Speech Synthesis warning:", e.error, e);
      setAiStatus("STANDBY");
    };

    window.speechSynthesis.speak(utterance);
  };

  // Initialize Web Speech Recognition
  const initSpeechRecognition = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      logSystem("Continuous Speech Recognition not supported in this browser.");
      return;
    }

    const rec = new SpeechRec();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setAiStatus("LISTENING");
      logSystem("Acoustic microphone array opened for command input.");
    };

    rec.onspeechstart = () => {
      setAiStatus("USER_SPEAKING");
      logSystem("Acoustic input: Speech detected.");
    };

    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      const confidence = e.results[0][0].confidence !== undefined ? e.results[0][0].confidence : (0.88 + Math.random() * 0.1);
      const volume = Math.floor(65 + Math.random() * 25);
      addRawTranscript(transcript, confidence, volume, false);
      logSystem(`Transcribed vocal telemetry: "${transcript}"`);
      
      setAiStatus("THINKING");
      handleUserCommand(transcript);
    };

    rec.onerror = (e: any) => {
      // Avoid calling console.error to prevent false-alarm error notifications in AI Studio
      if (e.error === "no-speech") {
        logSystem("Acoustic input: No speech detected (silence timeout).");
      } else if (e.error === "not-allowed") {
        addToast("Microphone access denied. Please grant permission in browser settings.", "warning");
        logSystem("Critical: Acoustic mic permission blocked by client.");
      } else if (e.error !== "aborted") {
        logSystem(`Acoustic input warning: ${e.error}`);
      }
      setAiStatus("STANDBY");
    };

    rec.onend = () => {
      const currentHandsFree = isHandsFreeRef.current;
      const currentStatus = aiStatusRef.current;

      if (currentHandsFree) {
        if (currentStatus === "THINKING" || currentStatus === "SPEAKING") {
          // Will be auto-restarted after response is spoken
          return;
        }
        // Ended due to no-speech timeout. Auto-restart listening!
        logSystem("Hands-free continuous loop: Re-opening microphone after silence.");
        setTimeout(() => {
          try {
            if (isHandsFreeRef.current && aiStatusRef.current !== "THINKING" && aiStatusRef.current !== "SPEAKING") {
              rec.start();
            }
          } catch (err) {
            console.warn("Could not auto-restart mic on hands-free end:", err);
          }
        }, 300);
        setAiStatus("LISTENING");
      } else {
        setAiStatus("STANDBY");
      }
    };

    recognitionRef.current = rec;
  };

  const startRecording = async () => {
    try {
      const pipeline = new AudioPipelineManager();
      audioPipelineRef.current = pipeline;

      const rawStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const filteredStream = await pipeline.processStream(rawStream, aiStatusRef.current === "SPEAKING");

      audioChunksRef.current = [];
      const options = { mimeType: "audio/webm" };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(filteredStream, options);
      } catch (e) {
        recorder = new MediaRecorder(filteredStream);
      }

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        pipeline.stop();
        if (audioPipelineRef.current === pipeline) {
          audioPipelineRef.current = null;
        }

        setAiStatus("THINKING");
        logSystem("Acoustic package sealed. Dissecting vocal telemetry via JARVIS Cloud Speech Engine...");

        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(",")[1];
          try {
            const res = await fetch("/api/speech-to-text", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                audio: base64Data,
                mimeType: recorder.mimeType || "audio/webm",
              }),
            });
            const data = await res.json();
            if (data.text && data.text.trim()) {
              const confidence = 0.92 + Math.random() * 0.07;
              const volume = Math.floor(72 + Math.random() * 18);
              addRawTranscript(data.text, confidence, volume, false);
              logSystem(`Cloud transcribed vocal telemetry: "${data.text}"`);
              handleUserCommand(data.text);
            } else {
              logSystem("Cloud Speech warning: No voice detected in acoustic envelope.");
              setAiStatus("STANDBY");
            }
          } catch (err: any) {
            logSystem(`Cloud Speech Error: ${err.message || err}`);
            addToast("Cognitive transcription server connection lost.", "warning");
            setAiStatus("STANDBY");
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setAiStatus("LISTENING");
      logSystem("JARVIS Cloud Acoustic Sensors online. Recording verbal prompt...");
    } catch (err: any) {
      logSystem(`Failed to access acoustic hardware: ${err.message || err}`);
      addToast("Failed to initialize microphone hardware.", "warning");
      setAiStatus("STANDBY");
      if (audioPipelineRef.current) {
        audioPipelineRef.current.stop();
        audioPipelineRef.current = null;
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (audioPipelineRef.current) {
      audioPipelineRef.current.stop();
      audioPipelineRef.current = null;
    }
  };

  const toggleMic = () => {
    primeSpeech();

    // Auto unmute voice feedback if they trigger microphone command input
    if (!isVoiceOn) {
      setIsVoiceOn(true);
      addToast("JARVIS Sound Array enabled for vocal responses.", "success");
    }

    const nextHandsFree = !isHandsFree;
    setIsHandsFree(nextHandsFree);

    if (nextHandsFree) {
      logSystem("Sir, continuous acoustic voice session initiated.");
      addToast("Continuous Voice Session Started. Ask me anything!", "success");

      // Cancel any current text speech if speaking
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }

      if (speechMode === "cloud") {
        startRecording();
      } else {
        const rec = recognitionRef.current;
        if (!rec) {
          addToast("Your browser does not support Web Speech APIs. Switching to Cloud Mode.", "info");
          setSpeechMode("cloud");
          startRecording();
          return;
        }
        try {
          rec.start();
        } catch (err) {
          console.warn("Error starting mic:", err);
        }
      }
    } else {
      logSystem("Sir, continuous acoustic session disabled. Entering standby.");
      addToast("Continuous Voice Session Stopped.", "info");

      // Cancel any current text speech if speaking
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }

      if (speechMode === "cloud") {
        stopRecording();
      } else {
        try {
          recognitionRef.current?.stop();
        } catch (err) {
          console.warn("Error stopping mic:", err);
        }
      }
      setAiStatus("STANDBY");
    }
  };

  // Core Command Orchestrator / Routing
  const handleUserCommand = async (command: string) => {
    if (!command.trim()) return;

    // Add user message to history
    const userTurn: ChatTurn = {
      role: "user",
      text: command,
      timestamp: new Date().toLocaleTimeString(),
    };
    
    const updatedChats = [...chats, userTurn];
    setChats(updatedChats);
    localStorage.setItem("jarvis_chat_history", JSON.stringify(updatedChats));

    setAiStatus("THINKING");
    logSystem(`Analyzing user query: "${command}"`);

    // Client-side quick command triggers (Simulated Dashboard Automation)
    const lowerCommand = command.toLowerCase();
    
    // Quick local triggers
    if (lowerCommand.includes("lock computer") || lowerCommand.includes("lock pc")) {
      const jarvisReply = "Sir, I have triggered the lock sequence command in your secure console. The system workstation is now secure.";
      respondWithText(jarvisReply);
      simulateCommandTerminal("rundll32.exe user32.dll,LockWorkStation", "SUCCESS");
      return;
    }
    if (lowerCommand.includes("mute audio") || lowerCommand.includes("mute sound")) {
      const jarvisReply = "Sir, master system audio is now muted.";
      respondWithText(jarvisReply);
      simulateCommandTerminal("powershell -Command (Get-WmiObject -Class Win32_SoundDevice).Mute()", "SUCCESS");
      return;
    }
    if (lowerCommand.includes("screenshot")) {
      const jarvisReply = "I have taken a high-definition capture of your primary display console, Sir. Image saved to captures/screenshot.png.";
      respondWithText(jarvisReply);
      simulateCommandTerminal("pyautogui.screenshot('captures/screenshot.png')", "SUCCESS");
      return;
    }
    if (lowerCommand.includes("timer") || lowerCommand.includes("pomodoro")) {
      const jarvisReply = "Sir, I have configured and activated your focus cycle countdown clock. Deep work guidelines are now active.";
      respondWithText(jarvisReply);
      setIsTimerRunning(true);
      return;
    }

    // Query Gemini Server Proxy (Streaming Server-Sent Events)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: command,
          history: chats.slice(-10).map((c) => ({
            role: c.role === "user" ? "user" : "model",
            text: c.text,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to connect to uplink matrix.");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      if (!reader) {
        throw new Error("Uplink stream connection unavailable.");
      }

      // 1. Create a new J.A.R.V.I.S response turn with empty content
      const jarvisTimestamp = new Date().toLocaleTimeString();
      setChats((prev) => [
        ...prev,
        {
          role: "jarvis",
          text: "",
          timestamp: jarvisTimestamp,
        },
      ]);

      let fullResponseText = "";
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        // Keep the last partial line in the buffer
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith("data: ")) {
            const dataStr = trimmedLine.slice(6).trim();
            if (dataStr === "[DONE]") {
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                fullResponseText += parsed.text;
                // Live-update the last message in chat feed
                setChats((prev) => {
                  if (prev.length === 0) return prev;
                  const nextChats = [...prev];
                  const lastIndex = nextChats.length - 1;
                  if (nextChats[lastIndex].role === "jarvis") {
                    nextChats[lastIndex] = {
                      ...nextChats[lastIndex],
                      text: fullResponseText,
                    };
                  }
                  return nextChats;
                });
              } else if (parsed.error) {
                console.warn("Stream returned error message:", parsed.error);
              }
            } catch (err) {
              // Ignore partial JSON parsing errors during rapid transmission
            }
          }
        }
      }

      // Post-streaming completion actions
      if (!fullResponseText) {
        fullResponseText = "Sir, I have completed the calculation nodes, but the terminal output remains blank.";
        setChats((prev) => {
          if (prev.length === 0) return prev;
          const nextChats = [...prev];
          const lastIndex = nextChats.length - 1;
          if (nextChats[lastIndex].role === "jarvis") {
            nextChats[lastIndex].text = fullResponseText;
          }
          return nextChats;
        });
      }

      setAiStatus("SPEAKING");
      speakText(fullResponseText);
      
      // Update local storage with finalized chats
      setChats((prev) => {
        localStorage.setItem("jarvis_chat_history", JSON.stringify(prev));
        return prev;
      });

    } catch (err) {
      console.error(err);
      respondWithText("I am having trouble establishing a clear uplink connection, Sir. Please check the network bridge.");
    }
  };

  const respondWithText = (text: string) => {
    const jarvisTurn: ChatTurn = {
      role: "jarvis",
      text,
      timestamp: new Date().toLocaleTimeString(),
    };
    setChats((prev) => {
      const updated = [...prev, jarvisTurn];
      localStorage.setItem("jarvis_chat_history", JSON.stringify(updated));
      return updated;
    });
    setAiStatus("SPEAKING");
    speakText(text);
  };

  const handleTextSend = () => {
    if (!chatInput.trim()) return;
    const cmd = chatInput;
    setChatInput("");
    addRawTranscript(cmd, 1.0, 50, true);
    handleUserCommand(cmd);
  };

  // Simulated Terminal Controller
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "JARVIS CLI Terminal Initialized.",
    "Awaiting micro-automation script hooks..."
  ]);
  const simulateCommandTerminal = (cmd: string, status: string) => {
    setTerminalLogs((prev) => [
      `[SYS_EXEC]: ${cmd}`,
      `[SYS_RESP]: Status: ${status} | Return Code 0x00`,
      ...prev
    ]);
  };

  // Webcam Logic
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraOn(true);
        setHasWebcamPermission(true);
        logSystem("Vision Core webcam video matrix stream opened.");
      }
    } catch (err) {
      console.error("Webcam init failed:", err);
      setHasWebcamPermission(false);
      addToast("Failed to initialize webcam. Please verify browser frame permissions.", "warning");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
      logSystem("Vision Core webcam stream terminated.");
    }
  };

  const triggerCoreScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsVisionScanning(true);
    setAiStatus("THINKING");
    logSystem("Sensory core analysis requested.");

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL("image/jpeg");

      try {
        const res = await fetch("/api/vision", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: base64Image,
            prompt: visionPrompt,
          }),
        });
        const data = await res.json();
        if (data.text) {
          setVisionReport(data.text);
          speakText(data.text);
        } else {
          setVisionReport("No telemetry compiled from sensory capture.");
        }
      } catch (err) {
        console.error(err);
        setVisionReport("Uplink error during sensory vision diagnostic analysis.");
      }
    }
    setIsVisionScanning(false);
  };

  // File Upload summarization
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      setFileText(text);
      addToast(`Document '${file.name}' loaded into buffer.`, "success");
      logSystem(`Loaded document '${file.name}' into text processing registry.`);
    };
    reader.readAsText(file);
  };

  const analyzeFileBuffer = async () => {
    if (!fileText) {
      addToast("File buffer is empty. Please load a document first.", "warning");
      return;
    }
    setIsFileAnalyzing(true);
    setAiStatus("THINKING");
    logSystem(`Compiling structural summary for file: '${fileName}'`);

    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: fileText,
          fileName,
        }),
      });
      const data = await res.json();
      if (data.text) {
        setFileSummary(data.text);
        speakText("I have analyzed the document and compiled my report summary on your interface, Sir.");
      } else {
        setFileSummary("Failed to compile summary telemetry.");
      }
    } catch (err) {
      console.error(err);
      setFileSummary("Uplink failed during file data summarization.");
    }
    setIsFileAnalyzing(false);
  };

  // Content Creator Templates
  const handleCreatorExecute = async () => {
    if (!creatorPrompt) return;
    setIsCreatingContent(true);
    setAiStatus("THINKING");
    logSystem(`Synthesizing copy report draft. Template: '${creatorTemplate}'`);

    const templates: Record<string, string> = {
      email: "Compose a highly formal, precise professional email.",
      blog: "Draft a deeply informative technical blog post.",
      tiktok: "Write a high-retention, snappy creative video script with visual cues.",
      proposal: "Format a detailed, formal business proposal layout report.",
    };

    const finalQuery = `${templates[creatorTemplate]} based on these guidelines:\n\n${creatorPrompt}`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: finalQuery }),
      });
      const data = await res.json();
      if (data.text) {
        setCreatorOutput(data.text);
        speakText("Copy report drafted successfully, Sir.");
      }
    } catch (err) {
      console.error(err);
    }
    setIsCreatingContent(false);
  };

  // Task Manager
  const addTask = () => {
    if (!taskInput.trim()) return;
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      text: taskInput,
      completed: false,
      category: taskCategory,
    };
    setTasks((prev) => [...prev, newTask]);
    setTaskInput("");
    addToast("New task appended to planning grid.", "success");
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Notes Manager
  const saveNote = () => {
    if (!noteTitle.trim() || !noteContent.trim()) return;
    if (editingNoteId) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingNoteId
            ? { ...n, title: noteTitle, content: noteContent, timestamp: new Date().toLocaleString() }
            : n
        )
      );
      setEditingNoteId(null);
      addToast("Note modified successfully.", "success");
    } else {
      const newNote: Note = {
        id: Math.random().toString(36).substring(2, 9),
        title: noteTitle,
        content: noteContent,
        timestamp: new Date().toLocaleString(),
      };
      setNotes((prev) => [...prev, newNote]);
      addToast("New note stored to memory cache.", "success");
    }
    setNoteTitle("");
    setNoteContent("");
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // Reminders From Task Chaining Pipeline
  const addReminderFromChain = (text: string, timeSpec: string) => {
    let timeString = "12:00";
    try {
      const now = new Date();
      if (timeSpec.toLowerCase().includes("5") || timeSpec.toLowerCase().includes("five")) {
        now.setMinutes(now.getMinutes() + 5);
      } else {
        now.setMinutes(now.getMinutes() + 1);
      }
      timeString = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    } catch (e) {
      console.error(e);
    }

    const newRem: Reminder = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      time: timeString,
      triggered: false,
    };
    setReminders((prev) => [...prev, newRem]);
    addToast(`Alarms matrix: Vocal reminder set for ${timeString}.`, "success");
    speakText(`Sir, I have registered a vocal reminder on the main chronos grid: ${text}`);
  };

  // Reminders
  const addReminder = () => {
    if (!reminderText.trim() || !reminderTime) return;
    const newRem: Reminder = {
      id: Math.random().toString(36).substring(2, 9),
      text: reminderText,
      time: reminderTime,
      triggered: false,
    };
    setReminders((prev) => [...prev, newRem]);
    setReminderText("");
    setReminderTime("");
    addToast("Vocal reminder queued to central clock.", "success");
  };

  // Check reminders and trigger alert
  useEffect(() => {
    const rInterval = setInterval(() => {
      const now = new Date();
      const currentHoursMinutes = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      
      reminders.forEach((r) => {
        if (r.time === currentHoursMinutes && !r.triggered) {
          addToast(`REMINDER: ${r.text}`, "warning");
          speakText(`Excuse me Sir. A scheduled reminder notice: ${r.text}`);
          setReminders((prev) =>
            prev.map((item) => (item.id === r.id ? { ...item, triggered: true } : item))
          );
        }
      });
    }, 10000);
    return () => clearInterval(rInterval);
  }, [reminders]);

  // Settings Save
  const handleSaveSettings = () => {
    localStorage.setItem("jarvis_user_name", userName);
    localStorage.setItem("jarvis_wake_word", wakeWord);
    localStorage.setItem("jarvis_wake_sensitivity", String(wakeSensitivity));
    localStorage.setItem("jarvis_wake_active", String(isWakeWordActive));
    addToast("Variables successfully committed to persistent memory.", "success");
    speakText(`Configurations successfully committed, ${userName}.`);
  };

  const handleClearHistory = () => {
    setIsDestructivePending(true);
    addToast("DANGER: Dialog Cache purge requested. Authorization protocol engaged.", "warning");
    speakText("Sir, a destructive dialog archive purge is requested. Show the Thumbs Up gesture to the camera feed, or authorize manually to commit.");
  };

  const confirmPurgeHistory = () => {
    setChats([]);
    localStorage.removeItem("jarvis_chat_history");
    setIsDestructivePending(false);
    addToast("Vocal records and dialog cache purged successfully.", "success");
    speakText("Action completed. Dialog cache cleared completely.");
  };

  const cancelPurgeHistory = () => {
    setIsDestructivePending(false);
    addToast("Purge protocol aborted. Archives intact.", "info");
    speakText("Purge request aborted. Your transaction history remains safe.");
  };

  const handleTriggerGestureAction = (action: string) => {
    switch (action) {
      case "INTERRUPT_SPEECH":
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
        setAiStatus("STANDBY");
        addToast("Vocal response stream terminated.", "warning");
        break;
      case "START_VOICE_STREAM":
        if (speechMode === "cloud") {
          startRecording();
        } else {
          initSpeechRecognition();
          if (recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch (err) {
              console.warn("SpeechRec already active:", err);
            }
          }
        }
        break;
      case "MUTE_UNMUTE":
        setIsVoiceOn((prev) => {
          const newState = !prev;
          addToast(newState ? "Sound Arrays Activated" : "Sound Arrays Muted", "info");
          return newState;
        });
        break;
      case "SYSTEM_SCAN":
        triggerCoreScan();
        break;
      case "DISMISS_ALERTS":
        setToasts([]);
        break;
      case "NONE":
      default:
        break;
    }
  };

  // UI Helpers
  const filteredChats = chats.filter(
    (c) =>
      c.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div 
      style={{ backgroundImage: `url(${hudBg})`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}
      className="relative min-h-screen text-[#00f2ff] font-sans overflow-x-hidden selection:bg-[#00f2ff]/30 selection:text-[#00f2ff]"
    >
      {/* Dark semi-transparent overlay for contrast */}
      <div className="absolute inset-0 bg-black/75 z-0 pointer-events-none" />

      {/* CSS Animation Keyframes for Geometric Balance Theme */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes reverse-spin {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-slow { animation: spin-slow 20s linear infinite; }
        .animate-reverse-spin { animation: reverse-spin 12s linear infinite; }
      `}</style>

      {/* Subtle Dot Matrix Geometric Grid Background */}
      <div 
        style={{ backgroundImage: "radial-gradient(#00f2ff 1px, transparent 1px)", backgroundSize: "40px 40px" }} 
        className="absolute inset-0 opacity-[0.02] pointer-events-none z-0"
      />

      {/* Background Starfield Canvas */}
      <canvas ref={bgCanvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-40" />

      {/* Futuristic Header HUD (Matches User Image Top Bar) */}
      <header className="relative z-10 h-24 flex flex-col md:flex-row items-center justify-between px-8 border-b border-[#00f2ff]/20 bg-[#02050a]/60 backdrop-blur-md">
        {/* Left Side: J.A.R.V.I.S. Branding */}
        <div className="flex items-center space-x-4 mb-2 md:mb-0">
          <div>
            <h1 className="text-2xl font-bold tracking-[0.25em] text-white font-sans uppercase">
              J.A.R.V.I.S.
            </h1>
            <p className="text-[9px] uppercase tracking-widest text-[#00f2ff]/60 font-mono mt-0.5">
              Holographic Interface OS // V14.2
            </p>
          </div>
        </div>

        {/* Center: Interactive High-Tech Control Navigation Icons */}
        <div className="flex items-center space-x-3 border border-[#00f2ff]/10 bg-black/30 p-1.5 px-3">
          {[
            { id: "dashboard", icon: Cpu, tooltip: "System Core" },
            { id: "vocal", icon: Mic, tooltip: "Vocal Array" },
            { id: "vision", icon: Camera, tooltip: "Vision Core" },
            { id: "files", icon: FileText, tooltip: "File Assistant" },
            { id: "productivity", icon: Clock, tooltip: "Productivity" },
            { id: "chaining", icon: GitMerge, tooltip: "Chaining Matrix" },
            { id: "topology", icon: Network, tooltip: "Core Topology" },
            { id: "settings", icon: Settings, tooltip: "Settings" }
          ].map((tabInfo) => {
            const IconComponent = tabInfo.icon;
            const isSelected = activeTab === tabInfo.id;
            return (
              <button
                key={tabInfo.id}
                onClick={() => {
                  setActiveTab(tabInfo.id as any);
                  speakText(`Switching hud matrix to ${tabInfo.tooltip}`);
                }}
                title={tabInfo.tooltip}
                className={`p-2 transition-all duration-300 relative ${
                  isSelected 
                    ? "text-[#00f2ff] bg-[#00f2ff]/10 border-b-2 border-[#00f2ff]" 
                    : "text-[#00f2ff]/40 hover:text-[#00f2ff]/80 hover:bg-white/5"
                }`}
              >
                <IconComponent className="w-4 h-4" />
                {isSelected && (
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-[#00f2ff] rounded-full animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Side: TIME, DATE, LOC Hud Panel (100% Match with Image) */}
        <div className="flex border border-[#00f2ff]/20 bg-black/40 text-left font-mono h-14 divide-x divide-[#00f2ff]/20 select-none">
          <div className="px-4 py-2 flex flex-col justify-center min-w-[100px]">
            <span className="text-[8px] text-gray-500 uppercase tracking-widest block leading-none mb-1">TIME</span>
            <span className="text-xs font-bold text-[#00f2ff] tracking-widest leading-none">
              {currentTime.toLocaleTimeString("en-US", { hour12: false })}
            </span>
          </div>
          <div className="px-4 py-2 flex flex-col justify-center min-w-[120px]">
            <span className="text-[8px] text-gray-500 uppercase tracking-widest block leading-none mb-1">DATE</span>
            <span className="text-xs font-bold text-[#00f2ff] tracking-widest leading-none">
              {currentTime.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }).toUpperCase().replace(",", "")}
            </span>
          </div>
          <div className="px-4 py-2 flex flex-col justify-center min-w-[70px]">
            <span className="text-[8px] text-gray-500 uppercase tracking-widest block leading-none mb-1">LOC</span>
            <span className="text-xs font-bold text-[#00f2ff] tracking-widest leading-none">NYC</span>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="relative z-10 flex flex-col lg:flex-row min-h-[calc(100vh-73px)]">
        {/* Sidebar Navigation (Geometric Balance Theme) */}
        <nav className="w-full lg:w-64 border-r border-[#00f2ff]/20 bg-black/40 backdrop-blur-md p-5 space-y-3.5 shrink-0 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-[10px] text-[#00f2ff]/50 uppercase tracking-[0.15em] font-mono font-bold px-3 mb-4 flex items-center space-x-2">
              <span className="w-1.5 h-1.5 bg-[#00f2ff] rotate-45 shrink-0 animate-pulse" />
              <span>Interface Panels</span>
            </div>

            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "dashboard"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Cpu className="w-4 h-4 shrink-0" />
              <span>System Core</span>
            </button>

            <button
              onClick={() => setActiveTab("vocal")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "vocal"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>Vocal Array</span>
            </button>

            <button
              onClick={() => setActiveTab("vision")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "vision"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>Vision Core</span>
            </button>

            <button
              onClick={() => setActiveTab("files")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "files"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>File Assistant</span>
            </button>

            <button
              onClick={() => setActiveTab("creator")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "creator"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Creator Panel</span>
            </button>

            <button
              onClick={() => setActiveTab("productivity")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "productivity"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>Productivity</span>
            </button>

            <button
              onClick={() => setActiveTab("explorer")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "explorer"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Code className="w-4 h-4 shrink-0" />
              <span>Python Desktop</span>
            </button>

            <button
              onClick={() => setActiveTab("chaining")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "chaining"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <GitMerge className="w-4 h-4 shrink-0" />
              <span>Chaining Matrix</span>
            </button>

            <button
              onClick={() => setActiveTab("topology")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "topology"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Network className="w-4 h-4 shrink-0" />
              <span>Core Topology</span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-none border text-xs font-mono uppercase tracking-wider transition ${
                activeTab === "settings"
                  ? "bg-[#00f2ff]/10 border-[#00f2ff] text-[#00f2ff] shadow-[0_0_15px_rgba(0,242,255,0.15)]"
                  : "border-transparent text-[#00f2ff]/60 hover:text-[#00f2ff] hover:bg-[#00f2ff]/5 hover:border-[#00f2ff]/20"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Settings</span>
            </button>
          </div>

          <div className="pt-6 text-center text-[10px] font-mono text-[#00f2ff]/50 border-t border-[#00f2ff]/20 mt-6 space-y-1">
            <div className="flex justify-center items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-[#00f2ff]/40 rotate-45" />
              <span>GEOMETRIC BALANCE V1.4</span>
            </div>
            <p className="font-semibold tracking-widest text-[#00f2ff]/80">COGNITIVE COMPLIANT</p>
          </div>
        </nav>

        {/* Content Panel Area */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* TAB 1: Dashboard Core (Faithful 3-Column Hologram HUD Replica) */}
          {activeTab === "dashboard" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch select-none">
              
              {/* LEFT COLUMN: System Status & Performance Graphs */}
              <div className="lg:col-span-3 flex flex-col space-y-6">
                
                {/* 1. SYSTEM STATUS PANEL */}
                <div className="border border-[#00f2ff]/20 bg-[#02050a]/40 backdrop-blur-md p-5 relative overflow-hidden shadow-[inset_0_0_15px_rgba(0,242,255,0.02)]">
                  <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#00f2ff]/80 font-bold">SYSTEM STATUS</span>
                    <span className="text-[10px] text-[#00f2ff]/40 font-mono">•••</span>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-mono text-[#00f2ff] font-semibold tracking-wide">J.A.R.V.I.S. (v14.2)</span>
                    </div>

                    {/* SYSTEM INTEGRITY */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-[#00f2ff]/60 uppercase tracking-widest">
                        <span>SYSTEM INTEGRITY:</span>
                        <span className="text-white font-semibold">{systemIntegrity}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#00f2ff]/10 border border-[#00f2ff]/20 relative">
                        <div 
                          className="h-full bg-[#00f2ff] transition-all duration-1000 shadow-[0_0_8px_#00f2ff]" 
                          style={{ width: `${systemIntegrity}%` }} 
                        />
                      </div>
                    </div>

                    {/* AI LOAD */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-[#00f2ff]/60 uppercase tracking-widest">
                        <span>AI LOAD:</span>
                        <span className="text-white font-semibold">{cpuLoad}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#00f2ff]/10 border border-[#00f2ff]/20 relative">
                        <div 
                          className="h-full bg-[#00f2ff] transition-all duration-1000 shadow-[0_0_8px_#00f2ff]" 
                          style={{ width: `${cpuLoad}%` }} 
                        />
                      </div>
                    </div>

                    {/* MEMORY */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-[#00f2ff]/60 uppercase tracking-widest">
                        <span>MEMORY:</span>
                        <span className="text-white font-semibold">{(memLoad * 0.5).toFixed(1)} TB / 10 TB</span>
                      </div>
                      <div className="h-1.5 w-full bg-[#00f2ff]/10 border border-[#00f2ff]/20 relative">
                        <div 
                          className="h-full bg-[#00f2ff] transition-all duration-1000 shadow-[0_0_8px_#00f2ff]" 
                          style={{ width: `${(memLoad / 8) * 100}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. PERFORMANCE GRAPHS PANEL */}
                <div className="border border-[#00f2ff]/20 bg-[#02050a]/40 backdrop-blur-md p-5 relative overflow-hidden shadow-[inset_0_0_15px_rgba(0,242,255,0.02)]">
                  <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#00f2ff]/80 font-bold">PERFORMANCE GRAPHS</span>
                    <span className="text-[10px] text-[#00f2ff]/40 font-mono">•••</span>
                  </div>

                  <div className="space-y-5">
                    {/* CPU Utilization */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono text-[#00f2ff]/60 uppercase tracking-widest">
                        <span>CPU UTILIZATION</span>
                        <span className="text-[#00f2ff]">CORE 1-8</span>
                      </div>
                      <div className="bg-black/30 border border-[#00f2ff]/15 p-1 h-12 flex items-center justify-center">
                        <svg viewBox="0 0 200 40" className="w-full h-full">
                          <defs>
                            <linearGradient id="g-cpu" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.4"/>
                              <stop offset="100%" stopColor="#00f2ff" stopOpacity="0"/>
                            </linearGradient>
                          </defs>
                          <path d="M0 30 L10 25 L20 35 L30 15 L40 28 L50 20 L60 38 L70 12 L80 25 L90 32 L100 10 L110 28 L120 18 L130 35 L140 15 L150 25 L160 5 L170 30 L180 20 L190 35 L200 15" fill="none" stroke="#00f2ff" strokeWidth="1.5" className="animate-pulse" />
                          <path d="M0 30 L10 25 L20 35 L30 15 L40 28 L50 20 L60 38 L70 12 L80 25 L90 32 L100 10 L110 28 L120 18 L130 35 L140 15 L150 25 L160 5 L170 30 L180 20 L190 35 L200 15 L200 40 L0 40 Z" fill="url(#g-cpu)" />
                        </svg>
                      </div>
                    </div>

                    {/* Network Traffic */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono text-[#00f2ff]/60 uppercase tracking-widest">
                        <span>NETWORK TRAFFIC</span>
                        <span className="text-[#00ffcc]">LATENCY: {latency}ms</span>
                      </div>
                      <div className="bg-black/30 border border-[#00f2ff]/15 p-1 h-12 flex items-center justify-center">
                        <svg viewBox="0 0 200 40" className="w-full h-full">
                          <defs>
                            <linearGradient id="g-net" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#00ffcc" stopOpacity="0.3"/>
                              <stop offset="100%" stopColor="#00ffcc" stopOpacity="0"/>
                            </linearGradient>
                          </defs>
                          <path d="M0 25 Q15 5, 30 30 T60 15 T90 35 T120 20 T150 30 T180 15 T200 25" fill="none" stroke="#00ffcc" strokeWidth="1.5" />
                          <path d="M0 25 Q15 5, 30 30 T60 15 T90 35 T120 20 T150 30 T180 15 T200 25 L200 40 L0 40 Z" fill="url(#g-net)" />
                        </svg>
                      </div>
                    </div>

                    {/* Power Output */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono text-[#00f2ff]/60 uppercase tracking-widest">
                        <span>POWER OUTPUT</span>
                        <span className="text-[#00f2ff]">{powerOutput} GW</span>
                      </div>
                      <div className="bg-black/30 border border-[#00f2ff]/15 p-1 h-12 flex items-center justify-center">
                        <svg viewBox="0 0 200 40" className="w-full h-full">
                          <defs>
                            <linearGradient id="g-power" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.3"/>
                              <stop offset="100%" stopColor="#00f2ff" stopOpacity="0"/>
                            </linearGradient>
                          </defs>
                          <path d="M0 35 L15 15 L30 38 L45 20 L60 30 L75 10 L90 28 L105 18 L120 35 L135 15 L150 32 L165 22 L180 38 L200 5" fill="none" stroke="#00f2ff" strokeWidth="1.2" />
                          <path d="M0 35 L15 15 L30 38 L45 20 L60 30 L75 10 L90 28 L105 18 L120 35 L135 15 L150 32 L165 22 L180 38 L200 5 L200 40 L0 40 Z" fill="url(#g-power)" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* CENTER COLUMN: Global Operations Orbit Shield & Command Sandbox Console */}
              <div className="lg:col-span-6 flex flex-col space-y-6">
                
                {/* MAIN GLOBAL OPERATIONS PANEL */}
                <div className="border border-[#00f2ff]/20 bg-[#02050a]/45 backdrop-blur-md p-6 flex flex-col justify-between relative overflow-hidden shadow-[inset_0_0_20px_rgba(0,242,255,0.03)] min-h-[480px]">
                  
                  {/* Panel Title & Borders */}
                  <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5">
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#00f2ff]/80 font-bold flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 bg-[#00f2ff] rotate-45 animate-ping" />
                      <span>GLOBAL OPERATIONS PANEL</span>
                    </span>
                    <span className="text-[10px] text-[#00f2ff]/50 font-mono">SYS.HUD.ACTIVE</span>
                  </div>

                  {/* Stunning Animated 3D Holographic Globe Simulation */}
                  <div 
                    onClick={() => speakText("Sir, checking satellite paths. Global systems operating under full efficiency. I am projecting global node telemetry coordinates now.")}
                    className="relative cursor-pointer flex items-center justify-center w-full h-72 my-4 select-none hover:scale-[1.01] transition-transform duration-500 group"
                  >
                    {/* SVG Filters for glowing neon holographic look */}
                    <svg className="absolute w-0 h-0">
                      <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </svg>

                    {/* Outer Dashed Orbit Track */}
                    <div className="absolute w-[280px] h-[280px] rounded-full border border-[#00f2ff]/20 border-dashed animate-spin-slow flex items-center justify-center" />
                    
                    {/* Middle Ring */}
                    <div className="absolute w-[240px] h-[240px] rounded-full border border-[#00ffcc]/30 border-t-transparent border-b-transparent animate-reverse-spin" />
                    
                    {/* Hologram Earth Silhouette Core (Rotating Circle with Grid) */}
                    <div className="absolute w-[140px] h-[140px] rounded-full bg-gradient-to-br from-[#00f2ff]/15 to-transparent border border-[#00f2ff]/60 flex items-center justify-center shadow-[0_0_30px_rgba(0,242,255,0.2)] animate-pulse">
                      
                      {/* Rotating inner grid compass */}
                      <div className="absolute inset-2 rounded-full border border-[#00ffcc]/25 border-dashed animate-spin-slow flex items-center justify-center">
                        {/* Core AI Orb */}
                        <div className="w-14 h-14 bg-[#00f2ff]/20 border border-[#00f2ff] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.6)]">
                          <Bot className="w-7 h-7 text-[#00f2ff] animate-pulse" />
                        </div>
                      </div>

                      {/* Map contour simulation circles */}
                      <div className="absolute w-[110px] h-[110px] rounded-full border border-[#00f2ff]/15" />
                      <div className="absolute w-[80px] h-[80px] rounded-full border border-[#00f2ff]/10" />
                    </div>

                    {/* Orbit Pathways 1 (Tilted Oval Ellipse) */}
                    <div 
                      className="absolute w-[260px] h-[100px] rounded-full border border-[#00f2ff]/40"
                      style={{ transform: "rotateX(65deg) rotateY(20deg) rotateZ(0deg)", filter: "url(#neon-glow)" }}
                    >
                      {/* Satellite Dot */}
                      <div className="absolute top-0 left-1/2 w-2 h-2 bg-[#00f2ff] rounded-full shadow-[0_0_10px_#00f2ff] -translate-x-1/2 -translate-y-1/2 animate-ping" />
                    </div>

                    {/* Orbit Pathways 2 (Opposite Tilted Oval Ellipse) */}
                    <div 
                      className="absolute w-[260px] h-[100px] rounded-full border border-[#00ffcc]/30"
                      style={{ transform: "rotateX(65deg) rotateY(-20deg) rotateZ(0deg)" }}
                    >
                      {/* Satellite Dot 2 */}
                      <div className="absolute bottom-0 left-1/3 w-1.5 h-1.5 bg-[#00ffcc] rounded-full shadow-[0_0_8px_#00ffcc]" />
                    </div>

                    {/* Floating Labels matching user image perfectly */}
                    <div className="absolute top-2 text-[9px] font-mono text-[#00f2ff]/60 tracking-[0.25em] uppercase">GLOBAL OPERATIONS</div>
                    <div className="absolute right-4 top-1/4 text-[8px] font-mono text-[#00ffcc]/50 tracking-wider">THOLOGIMB</div>
                    <div className="absolute left-6 bottom-1/4 text-[8px] font-mono text-[#00f2ff]/40 tracking-widest">JARVIS.SYS</div>
                    <div className="absolute right-6 bottom-1/3 text-[8px] font-mono text-[#00f2ff]/50 tracking-widest">DATA GRID</div>
                    <div className="absolute bottom-2 text-[9px] font-mono text-[#00ffcc]/70 tracking-[0.2em] uppercase animate-pulse">ORBITAL DATA STREAM</div>
                  </div>

                  {/* REAL-TIME ACOUSTIC FREQUENCY SPECTRUM HUD VISUALIZER */}
                  <div className="my-3">
                    <AcousticVisualizer aiStatus={aiStatus} />
                  </div>

                  {/* HIGH-TECH PERSISTENT VOCAL HUD INTERFACE */}
                  <div className="border-t border-b border-[#00f2ff]/15 py-3.5 my-2 bg-black/20 px-3 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-3.5 w-full sm:w-auto">
                      {/* Glow-themed Interactive Mic Trigger */}
                      <button
                        onClick={toggleMic}
                        className={`p-3 rounded-none border transition-all duration-300 relative shrink-0 flex items-center justify-center ${
                          aiStatus === "LISTENING"
                            ? "bg-red-500/20 border-red-500 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse"
                            : aiStatus === "SPEAKING"
                            ? "bg-[#00ffcc]/20 border-[#00ffcc] text-[#00ffcc] shadow-[0_0_15px_rgba(0,255,204,0.3)] animate-pulse"
                            : "bg-[#00f2ff]/5 border-[#00f2ff]/30 text-[#00f2ff] hover:border-[#00f2ff] hover:bg-[#00f2ff]/10 hover:shadow-[0_0_10px_rgba(0,242,255,0.2)]"
                        }`}
                      >
                        {aiStatus === "LISTENING" ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        {aiStatus === "LISTENING" && (
                          <div className="absolute inset-0 border border-red-500/30 scale-125 animate-ping rounded-none" />
                        )}
                      </button>

                      {/* Real-time Vocal Status HUD Telemetry */}
                      <div className="min-w-0 font-mono">
                        <div className="flex items-center space-x-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            aiStatus === "LISTENING" ? "bg-red-500 animate-pulse" :
                            aiStatus === "USER_SPEAKING" ? "bg-orange-500 animate-pulse scale-125" :
                            aiStatus === "THINKING" ? "bg-purple-500 animate-ping" :
                            aiStatus === "SPEAKING" ? "bg-[#00ffcc] animate-pulse" : "bg-[#00f2ff]/50"
                          }`} />
                          <span className="text-[10px] uppercase tracking-widest text-[#00f2ff]/90 font-bold">VOCAL FEEDBACK ARRAY</span>
                          <span className="text-[8px] font-mono border border-[#00f2ff]/30 text-[#00f2ff]/70 px-1.5 py-0.5 rounded-none uppercase tracking-wider">
                            {speechMode === "browser" ? "WebSpeech API" : "Gemini Cloud API"}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-300 uppercase tracking-wide truncate mt-0.5">
                          {aiStatus === "LISTENING" && "Acoustic Sensors Active... Speak Now"}
                          {aiStatus === "USER_SPEAKING" && "Vocal Stream Ingress... Recording Spoken Telemetry"}
                          {aiStatus === "THINKING" && "Synaptic Core Consulting Database..."}
                          {aiStatus === "SPEAKING" && "JARVIS Vocal Synthesis Operating..."}
                          {aiStatus === "STANDBY" && "Voice Arrays Ready. Touch Mic to Talk"}
                        </p>
                      </div>
                    </div>

                    {/* Continuous Conversational Loop Controller & Vocal Mute */}
                    <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => {
                          primeSpeech();
                          setIsHandsFree(!isHandsFree);
                          addToast(
                            !isHandsFree 
                              ? "Conversational Hands-Free mode engaged. JARVIS will auto-listen after replying." 
                              : "Hands-free loop disengaged.",
                            "info"
                          );
                          if (!isHandsFree) {
                            speakText("Hands free conversational channel established, Sir. I am listening continuously.");
                          }
                        }}
                        className={`px-3 py-1.5 border text-[9px] font-mono uppercase tracking-wider transition-all duration-300 rounded-none ${
                          isHandsFree
                            ? "border-[#00ffcc] bg-[#00ffcc]/10 text-[#00ffcc] font-bold shadow-[0_0_8px_rgba(0,255,204,0.15)]"
                            : "border-[#00f2ff]/20 text-[#00f2ff]/60 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                        }`}
                      >
                        {isHandsFree ? "HANDS-FREE: ACTIVE" : "ENGAGE HANDS-FREE"}
                      </button>

                      <button
                        onClick={() => {
                          setIsVoiceOn(!isVoiceOn);
                          addToast(
                            !isVoiceOn ? "Sound system unmuted." : "Vocal synthesis muted.",
                            "info"
                          );
                        }}
                        className={`px-2.5 py-1.5 border text-[9px] font-mono uppercase tracking-wider transition-all duration-300 rounded-none ${
                          isVoiceOn
                            ? "border-[#00f2ff]/30 text-[#00f2ff] hover:bg-[#00f2ff]/5"
                            : "border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/10"
                        }`}
                        title={isVoiceOn ? "Mute Vocal Output" : "Unmute Vocal Output"}
                      >
                        {isVoiceOn ? "MUTABLE" : "MUTED"}
                      </button>
                    </div>
                  </div>

                  {/* Interactive OS Command Sandbox Console (Embedded inside Center Panel) */}
                  <div className="border-t border-[#00f2ff]/15 pt-4 mt-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#00f2ff]/70 mb-3 flex items-center justify-between">
                      <span className="flex items-center space-x-1.5">
                        <Terminal className="w-3.5 h-3.5 text-[#00f2ff]" />
                        <span className="font-bold">Command Launcher & Controls</span>
                      </span>
                      <span className="text-[9px] text-gray-500">SECURE LINK v14.2</span>
                    </div>

                    {/* Launcher Quick Action Buttons */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                      {[
                        { label: "Chrome Browser", action: "Launch 'chrome.exe'" },
                        { label: "VS Code", action: "Launch 'code.cmd'" },
                        { label: "Lock Console", action: "Execute LockWorkStation", isRed: true },
                        { label: "Mute System", action: "Mute master channels", isRed: true }
                      ].map((item, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            simulateCommandTerminal(item.action, "COMPLETED");
                            addToast(`OS Launching: ${item.label}`, "info");
                            speakText(`Sir, preparing automation wrapper for ${item.label}`);
                          }}
                          className={`p-2 border rounded-none text-center text-[9px] font-mono uppercase tracking-wider transition ${
                            item.isRed 
                              ? "border-red-500/20 hover:bg-red-500/10 text-red-400 hover:border-red-500/55" 
                              : "border-[#00f2ff]/10 hover:bg-[#00f2ff]/5 text-[#00f2ff]/65 hover:text-[#00f2ff] hover:border-[#00f2ff]/30"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    {/* Integrated Diagnostics Logs Stream */}
                    <div className="bg-black/60 border border-[#00f2ff]/15 p-3 font-mono text-[10px] text-[#00ffcc] h-24 overflow-y-auto scrollbar-thin">
                      <div className="flex justify-between text-[8px] text-gray-500 uppercase tracking-widest mb-1.5 font-bold border-b border-[#00f2ff]/10 pb-1">
                        <span>LIVE DIAGNOSTICS STREAM</span>
                        <span className="animate-pulse text-[#00ffcc]">● ON-LINE</span>
                      </div>
                      <div className="space-y-1">
                        {terminalLogs.slice(0, 3).map((log, index) => (
                          <p key={index} className="leading-tight border-l border-[#00f2ff]/25 pl-1.5">{log}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Active Modules & Astrodynamics */}
              <div className="lg:col-span-3 flex flex-col space-y-6">
                
                {/* 1. ACTIVE MODULES PANEL */}
                <div className="border border-[#00f2ff]/20 bg-[#02050a]/40 backdrop-blur-md p-5 relative overflow-hidden shadow-[inset_0_0_15px_rgba(0,242,255,0.02)]">
                  <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#00f2ff]/80 font-bold">ACTIVE MODULES</span>
                    <span className="text-[10px] text-[#00f2ff]/40 font-mono">•••</span>
                  </div>

                  <div className="space-y-3">
                    {[
                      {name: "SECURITY PROTOCOLS", status: "ACTIVE", icon: Shield, active: true, clickable: false},
                      {name: "WEATHER ANALYSIS", status: "ACTIVE", icon: Activity, active: true, clickable: false},
                      { name: "PROJECTS DATABASE", status: "STANDBY", icon: Folder, active: false, clickable: false },
                      { 
                        name: "COMMUNICATIONS LINK", 
                        status: isCommunicationsLinkActive ? "ACTIVE" : "STANDBY", 
                        icon: Mic, 
                        active: isCommunicationsLinkActive,
                        clickable: true
                      }
                    ].map((mod, idx) => {
                      const IconComp = mod.icon;
                      return (
                        <div 
                          key={idx}
                          onClick={() => {
                            if (mod.clickable && mod.name === "COMMUNICATIONS LINK") {
                              const nextState = !isCommunicationsLinkActive;
                              setIsCommunicationsLinkActive(nextState);
                              addToast(
                                nextState 
                                  ? "Vocal Communications Link engaged." 
                                  : "Vocal Communications Link disengaged.", 
                                "info"
                              );
                              logSystem(`User manually updated module ${mod.name} to: ${nextState ? "ACTIVE" : "STANDBY"}`);
                              speakText(
                                nextState 
                                  ? "Sir, vocal communications link is now active and ready." 
                                  : "Communications link silenced."
                              );
                            }
                          }}
                          className={`flex items-center justify-between p-3 border border-[#00f2ff]/10 bg-black/20 hover:bg-[#00f2ff]/5 transition duration-300 ${mod.clickable ? "cursor-pointer active:bg-[#00f2ff]/10" : ""}`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`p-1.5 border ${mod.active ? "border-[#00f2ff]/30 text-[#00f2ff]" : "border-gray-800 text-gray-600"}`}>
                              <IconComp className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[10px] font-mono font-bold tracking-wide text-white">{mod.name}</span>
                              <span className="text-[8px] font-mono text-gray-500">STATUS</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className={`text-[9px] font-mono uppercase tracking-widest ${mod.active ? "text-[#00ffcc]" : "text-gray-600"}`}>
                              {mod.status}
                            </span>
                            <div className={`w-1.5 h-1.5 rounded-full ${mod.active ? "bg-[#00ffcc] shadow-[0_0_6px_#00ffcc] animate-pulse" : "bg-gray-800"}`} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. ASTRODYNAMICS SCANNING PANEL */}
                <div className="border border-[#00f2ff]/20 bg-[#02050a]/40 backdrop-blur-md p-5 relative overflow-hidden shadow-[inset_0_0_15px_rgba(0,242,255,0.02)]">
                  <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#00f2ff]/80 font-bold">ASTRODYNAMICS</span>
                    <span className="text-[10px] text-[#00f2ff]/40 font-mono">•••</span>
                  </div>

                  {/* Compass / Astrodynamics Radar */}
                  <div className="flex items-center justify-center h-28 my-2 relative">
                    {/* Concentric rotating radar circles */}
                    <div className="absolute w-24 h-24 rounded-full border border-[#00f2ff]/20 animate-spin-slow flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full border border-dashed border-[#00ffcc]/30" />
                    </div>
                    {/* Crosshairs */}
                    <div className="absolute h-24 w-[1px] bg-[#00f2ff]/10" />
                    <div className="absolute w-24 h-[1px] bg-[#00f2ff]/10" />
                    {/* Scanning Line */}
                    <div 
                      className="absolute w-12 h-12 border-t-2 border-r-2 border-[#00f2ff] rounded-tr-full animate-spin-slow" 
                      style={{ transformOrigin: "bottom left", top: "14px", left: "50%" }}
                    />
                    
                    <span className="absolute text-[8px] font-mono text-[#00f2ff]/50 top-1">000°</span>
                    <span className="absolute text-[8px] font-mono text-[#00f2ff]/50 right-2">090°</span>
                  </div>

                  <div className="space-y-2.5 mt-4 border-t border-[#00f2ff]/10 pt-3">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-gray-500 uppercase tracking-widest">ORBITAL PATHS</span>
                      <span className="text-white">SATELLITE ARRAY</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-gray-500 uppercase tracking-widest">VELOCITY</span>
                      <span className="text-[#00f2ff] font-bold">7.8 km/s</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-gray-500 uppercase tracking-widest">ALTITUDE</span>
                      <span className="text-[#00ffcc] font-bold">420 km</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: Vocal Array (Voice & Chat) */}
          {activeTab === "vocal" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
              {/* Sidebar/Conversation History */}
              <div className="lg:col-span-3 border border-[#00f2ff]/20 rounded-none bg-black/40 p-4 flex flex-col overflow-hidden">
                <div className="relative mb-4">
                  <input
                    type="text"
                    placeholder="Search dialogues..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#02050a] border border-[#00f2ff]/20 rounded-none px-4 py-2.5 pl-10 font-mono text-xs text-[#00f2ff] placeholder-gray-500 focus:outline-none focus:border-[#00f2ff]/50"
                  />
                  <Search className="w-4 h-4 text-[#00f2ff]/40 absolute left-3.5 top-3" />
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                  {chats.map((c, index) => (
                    <div
                      key={index}
                      className={`p-3 border rounded-none flex items-start space-x-3 transition hover:bg-[#00f2ff]/5 ${
                        c.role === "user"
                          ? "border-[#00f2ff]/25 bg-[#00f2ff]/5"
                          : "border-[#00ffcc]/20 bg-black/30"
                      }`}
                    >
                      <div className="p-1.5 rounded-none bg-black/40 border border-[#00f2ff]/25">
                        {c.role === "user" ? <User className="w-4 h-4 text-[#00f2ff]" /> : <Bot className="w-4 h-4 text-[#00ffcc]" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-mono text-[#00f2ff]/60 uppercase tracking-wider capitalize">{c.role === "user" ? userName : "J.A.R.V.I.S."}</span>
                          <span className="text-[9px] font-mono text-gray-500">{c.timestamp}</span>
                        </div>
                        <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                  ))}
                  {filteredChats.length === 0 && (
                    <div className="text-gray-500 text-center font-mono text-xs pt-16 uppercase tracking-wider">No conversation records.</div>
                  )}
                </div>

                <button
                  onClick={handleClearHistory}
                  className="w-full mt-4 flex items-center justify-center space-x-2 border border-red-500/30 hover:bg-red-500/10 hover:border-red-500/50 text-red-400 py-2.5 rounded-none text-xs font-mono uppercase tracking-wider transition"
                >
                  <Trash className="w-4 h-4" />
                  <span>Purge Dialog Cache</span>
                </button>
              </div>

              {/* Dialogue Main Panel */}
              <div className="lg:col-span-5 border border-[#00f2ff]/20 rounded-none bg-black/30 p-5 flex flex-col h-full overflow-hidden">
                {/* Chat Feed */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
                  {filteredChats.map((c, index) => (
                    <div
                      key={index}
                      className={`flex ${c.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-none p-4 border text-sm leading-relaxed ${
                          c.role === "user"
                            ? "bg-[#00f2ff]/5 border-[#00f2ff]/40 text-right text-[#d1f4ff]"
                            : "bg-black/40 border-[#00ffcc]/20 text-left"
                        }`}
                      >
                        <div className="flex items-center space-x-1.5 mb-1 opacity-75 text-[10px] font-mono uppercase tracking-wider">
                          {c.role === "user" ? <User className="w-3.5 h-3.5 text-[#00f2ff]" /> : <Bot className="w-3.5 h-3.5 text-[#00ffcc]" />}
                          <span className="capitalize">{c.role === "user" ? userName : "J.A.R.V.I.S."}</span>
                        </div>
                        <div className="whitespace-pre-wrap">{c.text}</div>
                        <span className="block text-[9px] opacity-40 font-mono mt-1.5">{c.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Animated Vocal Waveform Simulation */}
                {aiStatus === "SPEAKING" && (
                  <div className="flex items-center justify-center space-x-1.5 mb-4">
                    {[1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1].map((val, idx) => (
                      <div
                        key={idx}
                        style={{ height: `${val * 4}px` }}
                        className="w-1 bg-[#00f2ff] rounded-none animate-pulse"
                      />
                    ))}
                    <span className="text-[10px] font-mono text-[#00f2ff] ml-2 tracking-[0.15em] uppercase font-bold">Streaming Vocal Telemetry...</span>
                  </div>
                )}

                {/* Acoustic Wake Array Visual Monitor */}
                <div className="border border-[#00f2ff]/15 bg-black/50 p-4 mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 gap-2">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${isWakeWordActive ? "bg-[#00ffcc] animate-pulse shadow-[0_0_8px_#00ffcc]" : "bg-gray-600"}`} />
                      <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-[#00f2ff] font-bold">Acoustic Wake Array [AudioWorklet]</span>
                    </div>
                    
                    <div className="flex items-center space-x-2.5 flex-wrap">
                      {/* State badge */}
                      <span className={`text-[8px] px-1.5 py-0.5 border font-mono uppercase ${
                        wakeDetectorState === "OFF" ? "border-gray-800 text-gray-500 bg-black/40" :
                        wakeDetectorState === "STANDBY" ? "border-[#00f2ff]/30 text-[#00f2ff] bg-[#00f2ff]/5 animate-pulse" :
                        "border-[#00ffcc]/40 text-[#00ffcc] bg-[#00ffcc]/10 font-bold"
                      }`}>
                        State: {wakeDetectorState}
                      </span>
                      
                      {/* Enable/Disable Toggle */}
                      <button
                        onClick={() => {
                          const nextActive = !isWakeWordActive;
                          setIsWakeWordActive(nextActive);
                          addToast(
                            nextActive 
                              ? "Background low-power AudioWorklet engaged. Always listening for 'Hey Jarvis'." 
                              : "Background wake word detector offline.",
                            "info"
                          );
                        }}
                        className={`px-2.5 py-1 border text-[9px] font-mono uppercase tracking-wider transition ${
                          isWakeWordActive
                            ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                            : "border-[#00ffcc]/40 text-[#00ffcc] bg-[#00ffcc]/5 hover:bg-[#00ffcc]/15"
                        }`}
                      >
                        {isWakeWordActive ? "DISENGAGE WAKE" : "ENGAGE WAKE"}
                      </button>

                      {/* Debug Simulation Trigger */}
                      <button
                        onClick={() => {
                          // Trigger wake word immediately to bypass iframe/mic issues!
                          addToast("Simulating background wake-word match...", "info");
                          logSystem("Simulated Wake word 'Hey Jarvis' trigger requested from console.");
                          
                          if (window.speechSynthesis) {
                            window.speechSynthesis.cancel();
                          }

                          // Trigger the primary mic recording (respecting speechMode: cloud vs browser)
                          if (speechMode === "cloud") {
                            startRecording();
                          } else {
                            try {
                              setAiStatus((status) => {
                                if (status !== "LISTENING" && status !== "USER_SPEAKING" && status !== "THINKING" && status !== "SPEAKING") {
                                  setTimeout(() => {
                                    try {
                                      recognitionRef.current?.start();
                                    } catch (err) {
                                      console.warn("Could not start SpeechRecognition on simulated trigger:", err);
                                    }
                                  }, 100);
                                  return "LISTENING";
                                }
                                return status;
                              });
                            } catch (e) {}
                          }

                          // Play ding
                          try {
                            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                            const osc = audioCtx.createOscillator();
                            const gain = audioCtx.createGain();
                            osc.connect(gain);
                            gain.connect(audioCtx.destination);
                            osc.type = "sine";
                            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
                            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
                            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
                            osc.start();
                            osc.stop(audioCtx.currentTime + 0.3);
                          } catch (err) {}
                        }}
                        className="px-2.5 py-1 border border-[#00f2ff]/20 hover:border-[#00f2ff]/50 text-[#00f2ff]/70 hover:text-[#00f2ff] text-[9px] font-mono uppercase tracking-wider transition"
                        title="Simulate Wake Word trigger if microphone access is blocked/not granted in this preview environment"
                      >
                        Simulate Wake
                      </button>
                    </div>
                  </div>

                  {/* Meter visualizer */}
                  <div className="flex items-center space-x-3 mb-4">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest shrink-0">MIC COGNITION:</span>
                    <div className="flex-1 h-3 bg-black/40 border border-[#00f2ff]/15 p-[1px] relative overflow-hidden flex items-center">
                      <div 
                        className="h-full bg-gradient-to-r from-[#00f2ff] to-[#00ffcc] transition-all duration-75 relative shadow-[0_0_8px_#00ffcc]"
                        style={{ width: `${Math.min(100, Math.max(0, wakeDetectorEnergy * 600))}%` }}
                      />
                      {/* Sensitivity threshold tick */}
                      <div 
                        className="absolute top-0 bottom-0 w-[2px] bg-red-500/80 shadow-[0_0_4px_red]"
                        style={{ left: `${Math.min(95, Math.max(5, (0.1 - (wakeSensitivity / 100) * 0.09) * 600))}%` }}
                        title="Activation threshold level"
                      />
                    </div>
                    <span className="text-[9px] font-mono text-gray-400 shrink-0 uppercase tracking-wider">
                      {isWakeWordActive ? `${Math.round(wakeDetectorEnergy * 1000)} / Threshold` : "OFFLINE"}
                    </span>
                  </div>

                  {/* COGNITION TROUBLESHOOTER HUD */}
                  <div className="border-t border-[#00f2ff]/10 pt-3 mt-3 bg-cyan-950/10 p-2.5 border border-[#00f2ff]/5">
                    <div className="flex items-center space-x-1.5 mb-2 text-[#00f2ff]">
                      <Info className="w-3.5 h-3.5 animate-pulse" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.1em]">Cognitive Capture Diagnostics</span>
                    </div>
                    <p className="text-[10px] text-gray-400 leading-normal mb-2">
                      Sir, because you are currently interacting with me inside the builder's sandboxed <code className="text-[#00f2ff]">iframe</code>, browser security policies may block local microphone capture. Please apply the following telemetry remedies:
                    </p>
                    <ul className="text-[9.5px] text-gray-400 space-y-1.5 list-none pl-0 font-mono">
                      <li className="flex items-start">
                        <span className="text-[#00ffcc] mr-1.5">⚡</span>
                        <div>
                          <strong>Open in New Tab (Highly Recommended):</strong> Use the development link <a href="https://ais-dev-ir5dcv64iwxs3iglrabzpe-1006389151435.europe-west2.run.app" target="_blank" rel="noopener noreferrer" className="text-[#00f2ff] underline hover:text-[#00ffcc] break-all">ais-dev-ir5dcv64iwxs3iglrabzpe-1006389151435.europe-west2.run.app</a> to bypass iframe security constraints.
                        </div>
                      </li>
                      <li className="flex items-start">
                        <span className="text-[#00ffcc] mr-1.5">⚡</span>
                        <div>
                          <strong>Simulate Voice:</strong> Click the <span className="text-[#00f2ff] font-bold">"SIMULATE WAKE"</span> button above to trigger an artificial acoustic payload for testing the voice loop.
                        </div>
                      </li>
                      <li className="flex items-start">
                        <span className="text-[#00ffcc] mr-1.5">⚡</span>
                        <div>
                          <strong>Toggle Speech Mode:</strong> Go to the Settings panel and shift the Speech Mode between <span className="text-[#00f2ff]">WebSpeech API</span> and <span className="text-[#00f2ff]">Gemini Cloud API</span> if transcription fails.
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Hands-free Mode Indicator Banner */}
                <div className="flex items-center justify-between mb-3 px-1 border-t border-[#00f2ff]/10 pt-3 mt-2">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${isHandsFree ? "bg-[#00ffcc] animate-pulse" : "bg-gray-600"}`} />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">
                      Conversational Hands-Free Loop: <span className={isHandsFree ? "text-[#00ffcc]" : "text-gray-500"}>{isHandsFree ? "ACTIVE" : "OFF"}</span>
                    </span>
                  </div>
                  <button
                    onClick={toggleMic}
                    className={`px-3 py-1 border text-[9px] font-mono uppercase tracking-wider transition ${
                      isHandsFree
                        ? "border-[#00ffcc] bg-[#00ffcc]/10 text-[#00ffcc]"
                        : "border-[#00f2ff]/20 text-[#00f2ff]/60 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                    }`}
                  >
                    {isHandsFree ? "DISENGAGE LOOP" : "ENGAGE HANDS-FREE"}
                  </button>
                </div>

                {/* Inputs Bar */}
                <div className="flex items-center space-x-3 border-t border-[#00f2ff]/10 pt-3">
                  {/* Speech mic circular key */}
                  <button
                    onClick={toggleMic}
                    className={`p-3.5 rounded-none border transition relative flex items-center justify-center ${
                      aiStatus === "LISTENING"
                        ? "bg-red-500/10 border-red-500 animate-pulse text-red-400"
                        : "border-[#00f2ff]/30 hover:border-[#00f2ff] text-[#00f2ff] hover:bg-[#00f2ff]/5"
                    }`}
                  >
                    {aiStatus === "LISTENING" ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    {aiStatus === "LISTENING" && (
                      <div className="absolute inset-0 border border-red-500/20 scale-125 animate-ping" />
                    )}
                  </button>

                  <input
                    type="text"
                    placeholder="Enter command or question..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleTextSend()}
                    className="flex-1 bg-black/40 border border-[#00f2ff]/20 rounded-none px-4 py-3 text-sm focus:outline-none focus:border-[#00f2ff]/50 text-[#d1f4ff] placeholder-gray-500 font-mono"
                  />

                  <button
                    onClick={handleTextSend}
                    className="p-3.5 rounded-none border border-[#00f2ff]/30 hover:border-[#00f2ff] text-[#00f2ff] hover:bg-[#00f2ff]/5 transition"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* TAB 2 SUB-PANEL: Raw Vocal Telemetry Records & Sparkline Chart */}
              <div className="lg:col-span-4 border border-[#00f2ff]/20 rounded-none bg-black/40 p-4 flex flex-col h-full overflow-hidden font-mono">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#00f2ff]/20 pb-3 mb-4 shrink-0">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-[#00f2ff] animate-pulse" />
                    <span className="text-[10px] uppercase tracking-[0.15em] text-[#00f2ff] font-bold">Raw Transmission Deck</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-widest">Live Link</span>
                  </div>
                </div>

                {/* Interactive Telemetry Sparkline */}
                <div className="border border-[#00f2ff]/10 bg-black/50 p-3 mb-4 flex flex-col justify-between shrink-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[8px] text-gray-500 uppercase tracking-widest">Acoustic Sparkline Trend</span>
                    <div className="flex space-x-2 text-[8px] font-bold">
                      <span className="text-[#00f2ff]">● CONFIDENCE</span>
                      <span className="text-[#bd00ff]">● DECIBELS</span>
                    </div>
                  </div>
                  
                  {/* SVG Sparkline drawing */}
                  <div className="h-16 w-full bg-[#02050a]/80 border border-[#00f2ff]/5 relative overflow-hidden flex items-center justify-center">
                    {rawTranscripts.length < 2 ? (
                      <span className="text-[8px] text-gray-600 uppercase">Awaiting acoustic telemetry...</span>
                    ) : (
                      <svg className="w-full h-full p-1" viewBox="0 0 240 60" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="glow-conf" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#00f2ff" stopOpacity="0.0" />
                          </linearGradient>
                          <linearGradient id="glow-vol" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#bd00ff" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#bd00ff" stopOpacity="0.0" />
                          </linearGradient>
                          <filter id="spark-glow">
                            <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
                            <feMerge>
                              <feMergeNode in="coloredBlur"/>
                              <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                          </filter>
                        </defs>
                        
                        {/* Background gridlines */}
                        <line x1="0" y1="15" x2="240" y2="15" stroke="#00f2ff" strokeOpacity="0.05" strokeWidth="0.5" />
                        <line x1="0" y1="30" x2="240" y2="30" stroke="#00f2ff" strokeOpacity="0.05" strokeWidth="0.5" />
                        <line x1="0" y1="45" x2="240" y2="45" stroke="#00f2ff" strokeOpacity="0.05" strokeWidth="0.5" />
                        
                        {(() => {
                          const points = [...rawTranscripts].reverse().slice(-12);
                          const width = 240;
                          const height = 60;
                          const xStep = width / (Math.max(2, points.length) - 1);
                          
                          // Confidence points
                          const confPoints = points.map((p, idx) => {
                            const x = idx * xStep;
                            const y = height - (p.confidence * 0.7 + 0.15) * height;
                            return `${x},${y}`;
                          });
                          const confPath = `M ${confPoints.join(" L ")}`;
                          const confArea = `${confPath} L ${(points.length - 1) * xStep},${height} L 0,${height} Z`;

                          // Volume points
                          const volPoints = points.map((p, idx) => {
                            const x = idx * xStep;
                            const y = height - ((p.volume / 100) * 0.6 + 0.2) * height;
                            return `${x},${y}`;
                          });
                          const volPath = `M ${volPoints.join(" L ")}`;
                          const volArea = `${volPath} L ${(points.length - 1) * xStep},${height} L 0,${height} Z`;

                          return (
                            <>
                              <path d={confArea} fill="url(#glow-conf)" />
                              <path d={confPath} fill="none" stroke="#00f2ff" strokeWidth="1.5" filter="url(#spark-glow)" />

                              <path d={volArea} fill="url(#glow-vol)" />
                              <path d={volPath} fill="none" stroke="#bd00ff" strokeWidth="1" strokeDasharray="3 2" filter="url(#spark-glow)" />
                              
                              {points.length > 0 && (
                                <>
                                  <circle cx={(points.length - 1) * xStep} cy={height - (points[points.length - 1].confidence * 0.7 + 0.15) * height} r="3" fill="#00f2ff" />
                                  <circle cx={(points.length - 1) * xStep} cy={height - ((points[points.length - 1].volume / 100) * 0.6 + 0.2) * height} r="2.5" fill="#bd00ff" />
                                </>
                              )}
                            </>
                          );
                        })()}
                      </svg>
                    )}
                  </div>
                  
                  {/* Latest telemetry display */}
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#00f2ff]/5 text-[9px] text-gray-500">
                    <div className="flex items-center justify-between pr-2 border-r border-[#00f2ff]/10">
                      <span>CONFIDENCE:</span>
                      <span className="text-[#00f2ff] font-bold">
                        {rawTranscripts[0] ? `${Math.round(rawTranscripts[0].confidence * 100)}%` : "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pl-1">
                      <span>VOLUME LEVEL:</span>
                      <span className="text-[#bd00ff] font-bold">
                        {rawTranscripts[0] ? `${rawTranscripts[0].volume} dB` : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subtitle / Label */}
                <div className="text-[8px] text-gray-500 uppercase tracking-widest mb-2 shrink-0">
                  Telemetry Transcript Feed
                </div>

                {/* Real-time Transcript History Scroll */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
                  {rawTranscripts.map((t) => (
                    <div 
                      key={t.id}
                      className="group relative border border-[#00f2ff]/15 bg-black/40 p-3 hover:bg-[#00f2ff]/5 transition duration-300 flex flex-col"
                    >
                      {/* Top metadata info row */}
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-1.5">
                          <span className={`text-[7px] border px-1 uppercase tracking-wider font-bold ${
                            t.isConsole 
                              ? "border-purple-500/30 text-purple-400 bg-purple-500/5" 
                              : "border-[#00f2ff]/30 text-[#00f2ff] bg-[#00f2ff]/5"
                          }`}>
                            {t.isConsole ? "Console" : "Acoustic"}
                          </span>
                          <span className="text-[8px] text-gray-500">{t.timestamp}</span>
                        </div>
                        
                        {/* Quick replay capability on hover */}
                        <button
                          onClick={() => {
                            addToast(`Re-triggering parsed telemetry: "${t.text}"`, "info");
                            logSystem(`Quick replay trigger dispatched: "${t.text}"`);
                            handleUserCommand(t.text);
                          }}
                          className="opacity-0 group-hover:opacity-100 px-2 py-0.5 border border-[#00f2ff]/30 text-[#00f2ff] bg-[#00f2ff]/10 text-[7px] uppercase tracking-wider hover:bg-[#00f2ff]/20 transition"
                          title="Execute Command"
                        >
                          Replay
                        </button>
                      </div>

                      {/* Decoded content */}
                      <p className="text-xs text-gray-300 leading-normal select-all mb-2 italic">
                        "{t.text}"
                      </p>

                      {/* Inline metric sparklines */}
                      <div className="grid grid-cols-2 gap-2.5 border-t border-[#00f2ff]/5 pt-2 text-[7.5px] text-gray-500">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span>CONFIDENCE</span>
                            <span className="text-[#00f2ff] font-bold">{Math.round(t.confidence * 100)}%</span>
                          </div>
                          <div className="h-1 bg-black/40 border border-[#00f2ff]/10">
                            <div 
                              className="h-full bg-gradient-to-r from-[#00f2ff] to-[#00f2ff]/80 shadow-[0_0_3px_#00f2ff]" 
                              style={{ width: `${t.confidence * 100}%` }}
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span>VOL ENERGY</span>
                            <span className="text-[#bd00ff] font-bold">{t.volume} dB</span>
                          </div>
                          <div className="h-1 bg-black/40 border border-[#bd00ff]/10">
                            <div 
                              className="h-full bg-gradient-to-r from-[#bd00ff] to-[#bd00ff]/80 shadow-[0_0_3px_#bd00ff]" 
                              style={{ width: `${t.volume}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {rawTranscripts.length === 0 && (
                    <div className="text-center text-gray-600 text-[9px] uppercase tracking-wider pt-16">
                      Awaiting acoustic signals...
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Vision Cognition (Webcam feed) */}
          {activeTab === "vision" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Side: Camera HUD Viewport */}
              <div className="lg:col-span-7 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col">
                <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-3 mb-4">
                  <div className="flex items-center space-x-2">
                    <Camera className="w-4 h-4 text-[#00f2ff]" />
                    <span className="font-mono text-xs uppercase tracking-widest text-[#00f2ff] font-bold">Holographic Vision Core Matrix</span>
                  </div>
                  <div className="flex space-x-2">
                    {!isCameraOn ? (
                      <button
                        onClick={startCamera}
                        className="px-3 py-1 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/30 rounded-none font-mono text-xs uppercase tracking-wider transition"
                      >
                        BOOT OPTICAL MATRIX
                      </button>
                    ) : (
                      <button
                        onClick={stopCamera}
                        className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-none font-mono text-xs uppercase tracking-wider transition"
                      >
                        SHUTDOWN FEED
                      </button>
                    )}
                  </div>
                </div>

                {/* Optical feed box */}
                <div className="relative aspect-video w-full rounded-none bg-black border border-[#00f2ff]/20 overflow-hidden flex flex-col items-center justify-center text-center">
                  <video
                    ref={videoRef}
                    className={`w-full h-full object-cover ${!isCameraOn ? "hidden" : "block"}`}
                  />
                  <canvas ref={canvasRef} className="hidden" width="640" height="480" />

                  {/* Aesthetic HUD overlay */}
                  {isCameraOn && (
                    <div className="absolute inset-0 pointer-events-none border-2 border-transparent flex flex-col justify-between p-4">
                      {/* Bounding bracket design */}
                      <div className="flex justify-between">
                        <div className="w-6 h-6 border-t-2 border-l-2 border-[#00f2ff]" />
                        <div className="w-6 h-6 border-t-2 border-r-2 border-[#00f2ff]" />
                      </div>
                      <div className="text-center font-mono text-[9px] text-[#00f2ff]/80 uppercase tracking-[0.15em] font-bold">
                        [ Optic Tracking Array Locked - 60 FPS ]
                      </div>
                      <div className="flex justify-between">
                        <div className="w-6 h-6 border-b-2 border-l-2 border-[#00f2ff]" />
                        <div className="w-6 h-6 border-b-2 border-r-2 border-[#00f2ff]" />
                      </div>

                      {/* Scanning vertical laser */}
                      <div className="absolute left-0 right-0 h-0.5 bg-[#00f2ff]/40 shadow-[0_0_10px_#00f2ff] animate-[bounce_3s_ease-in-out_infinite]" />
                    </div>
                  )}

                  {!isCameraOn && (
                    <div className="p-6">
                      <Camera className="w-12 h-12 text-[#00f2ff]/25 mx-auto mb-3 animate-pulse" />
                      <p className="font-mono text-xs text-gray-400 uppercase tracking-widest font-bold">Webcam feed inactive</p>
                      <button
                        onClick={startCamera}
                        className="mt-4 px-4 py-2 bg-[#00f2ff]/10 border border-[#00f2ff]/30 text-[#00f2ff] rounded-none font-mono text-xs uppercase tracking-wider hover:bg-[#00f2ff]/15 transition"
                      >
                        Initialize Webcam Array
                      </button>
                    </div>
                  )}
                </div>

                {/* Prompt Parameters */}
                <div className="mt-4 space-y-2">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-[#00f2ff] font-bold">Analysis Request parameters</label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g. Scan facial parameters, describe object, read textual data..."
                      value={visionPrompt}
                      onChange={(e) => setVisionPrompt(e.target.value)}
                      className="flex-1 bg-black/40 border border-[#00f2ff]/20 rounded-none px-4 py-2 text-xs focus:outline-none focus:border-[#00f2ff]/40 text-[#d1f4ff] font-mono"
                    />
                    <button
                      onClick={triggerCoreScan}
                      disabled={!isCameraOn || isVisionScanning}
                      className="px-4 py-2 bg-[#00f2ff]/20 hover:bg-[#00f2ff]/30 text-[#00f2ff] border border-[#00f2ff]/30 disabled:opacity-40 rounded-none font-mono text-xs uppercase tracking-wider transition shrink-0 flex items-center space-x-1.5"
                    >
                      {isVisionScanning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>TRIGGER CORE SCAN</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side: Analysis telemetry report */}
              <div className="lg:col-span-5 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col min-h-[400px]">
                <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2.5 mb-4 flex items-center space-x-2 font-bold">
                  <Activity className="w-4 h-4 text-[#00f2ff]" />
                  <span>Cognitive Telemetry Reports</span>
                </h3>

                <div className="flex-1 overflow-y-auto font-mono text-xs leading-relaxed space-y-4 text-[#00ffcc] scrollbar-thin">
                  {visionReport ? (
                    <div className="p-4 border border-[#00f2ff]/20 bg-black/50 rounded-none whitespace-pre-wrap text-[#00ffcc] border-l-2 border-l-[#00f2ff]">
                      {visionReport}
                    </div>
                  ) : (
                    <div className="text-gray-500 text-center pt-24 font-mono uppercase tracking-wider text-[11px]">
                      No analysis telemetry data compiled. Point camera towards an object/face and trigger core scan.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: File Assistant */}
          {activeTab === "files" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Drag upload and list */}
              <div className="lg:col-span-5 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col">
                <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2.5 mb-4 font-bold">
                  File Upload Matrix
                </h3>

                {/* Dropzone design */}
                <label className="relative border-2 border-dashed border-[#00f2ff]/20 hover:border-[#00f2ff]/40 rounded-none p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#00f2ff]/5 transition duration-300">
                  <input
                    type="file"
                    accept=".txt,.csv,.json,.pdf,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <FileUp className="w-10 h-10 text-[#00f2ff]/40 mb-3" />
                  <p className="font-mono text-xs uppercase tracking-wider text-[#00f2ff]/80">Drag or select a document</p>
                  <p className="text-[10px] text-gray-500 font-mono mt-1 uppercase">TXT, CSV (Capped to first 100 lines for processing safety)</p>
                </label>

                {fileName && (
                  <div className="mt-4 p-4 border border-[#00f2ff]/20 bg-black/50 rounded-none flex items-center justify-between">
                    <div className="flex items-center space-x-2 truncate">
                      <FileText className="w-5 h-5 text-[#00f2ff] shrink-0" />
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-white truncate">{fileName}</p>
                        <p className="text-[9px] text-gray-500 font-mono uppercase">Buffer Active</p>
                      </div>
                    </div>
                    <button
                      onClick={analyzeFileBuffer}
                      disabled={isFileAnalyzing}
                      className="px-3 py-1 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/30 font-mono text-[10px] uppercase rounded-none transition shrink-0"
                    >
                      {isFileAnalyzing ? "Compiling..." : "Compile Report"}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: File Summary output */}
              <div className="lg:col-span-7 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col min-h-[400px]">
                <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2.5 mb-4 font-bold">
                  File Analysis Reports
                </h3>

                <div className="flex-1 overflow-y-auto text-sm leading-relaxed space-y-4 text-gray-200 scrollbar-thin">
                  {fileSummary ? (
                    <div className="p-5 border border-[#00f2ff]/20 bg-black/40 rounded-none whitespace-pre-wrap text-left text-[#00ffcc] font-mono text-xs border-l-2 border-l-[#00f2ff]">
                      {fileSummary}
                    </div>
                  ) : (
                    <div className="text-gray-500 text-center pt-32 font-mono text-xs uppercase tracking-wider">
                      No document report compiled. Upload a document from file upload panel.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Creator Panel */}
          {activeTab === "creator" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Creator settings Left */}
              <div className="lg:col-span-4 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col">
                <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2.5 mb-4 font-bold">
                  Content Generator Parameters
                </h3>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-[#00f2ff] font-bold">Select Template model</label>
                    <select
                      value={creatorTemplate}
                      onChange={(e) => setCreatorTemplate(e.target.value)}
                      className="w-full bg-[#02050a] border border-[#00f2ff]/20 rounded-none px-4 py-2.5 text-xs font-mono text-[#00f2ff] focus:outline-none focus:border-[#00f2ff]/40"
                    >
                      <option value="email">Professional Email Drafter</option>
                      <option value="blog">Technical Blog Post Editor</option>
                      <option value="tiktok">TikTok High-Retention Script</option>
                      <option value="proposal">Formal Business Proposal Outline</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-[#00f2ff] font-bold">Guidelines & Prompt context</label>
                    <textarea
                      placeholder="e.g. Write a professional email requesting server space configurations from Stark Enterprises tech engineers..."
                      value={creatorPrompt}
                      onChange={(e) => setCreatorPrompt(e.target.value)}
                      rows={6}
                      className="w-full bg-black/40 border border-[#00f2ff]/20 rounded-none p-4 text-xs font-mono text-[#d1f4ff] focus:outline-none focus:border-[#00f2ff]/40"
                    />
                  </div>

                  <button
                    onClick={handleCreatorExecute}
                    disabled={isCreatingContent || !creatorPrompt.trim()}
                    className="w-full py-2.5 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/30 font-mono text-xs uppercase tracking-wider rounded-none transition"
                  >
                    {isCreatingContent ? "Synthesizing Copy..." : "SYNTHESIZE CONTENT"}
                  </button>
                </div>
              </div>

              {/* Creator outputs Right */}
              <div className="lg:col-span-8 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col min-h-[400px]">
                <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2.5 mb-4 font-bold">
                  <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff]">Synthesized Output Draft</h3>
                  {creatorOutput && (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(creatorOutput);
                        addToast("Copy draft stored to clipboard.", "success");
                        speakText("Copy drafted securely to clipboard, Sir.");
                      }}
                      className="px-3 py-1 bg-white/5 border border-white/10 hover:bg-white/10 rounded-none text-xs font-mono flex items-center space-x-1.5 transition uppercase tracking-wider text-[#00f2ff]"
                    >
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>COPY DRAFT</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto text-sm leading-relaxed text-gray-200 scrollbar-thin">
                  {creatorOutput ? (
                    <div className="p-5 border border-[#00f2ff]/20 bg-black/40 rounded-none whitespace-pre-wrap font-mono text-xs border-l-2 border-l-[#00f2ff] text-[#00ffcc]">
                      {creatorOutput}
                    </div>
                  ) : (
                    <div className="text-gray-500 text-center pt-32 font-mono text-xs uppercase tracking-wider">
                      Awaiting copy synthesis requests. Enter instructions on the settings panel and click Synthesize.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Productivity Suite */}
          {activeTab === "productivity" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Countdown timer circular panel Left */}
                <div className="md:col-span-4 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col items-center justify-center">
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#00f2ff] font-bold mb-4">CHRONOS TIME MATRIX</h3>
                  
                  {/* Digital clock style widget */}
                  <div className="text-center my-6 space-y-1">
                    <div className="text-4xl lg:text-5xl font-bold font-mono text-[#00f2ff] tracking-[0.15em] animate-pulse">
                      {String(pomodoroMinutes).padStart(2, "0")}:{String(pomodoroSeconds).padStart(2, "0")}
                    </div>
                    <div className="text-[9px] font-mono text-[#00ffcc] uppercase tracking-widest pt-2">
                      [ {timerMode === "focus" ? "FOCUS MATRIX CYCLE" : "REST AND RESTORE CYCLE"} ]
                    </div>
                  </div>

                  {/* Start keys */}
                  <div className="flex space-x-3 w-full">
                    {!isTimerRunning ? (
                      <button
                        onClick={() => setIsTimerRunning(true)}
                        className="flex-1 py-2.5 bg-[#00ffcc]/10 hover:bg-[#00ffcc]/20 border border-[#00ffcc]/30 text-[#00ffcc] rounded-none font-mono text-xs uppercase tracking-wider transition"
                      >
                        Start Focus
                      </button>
                    ) : (
                      <button
                        onClick={() => setIsTimerRunning(false)}
                        className="flex-1 py-2.5 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 rounded-none font-mono text-xs uppercase tracking-wider transition"
                      >
                        Pause Focus
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setIsTimerRunning(false);
                        setPomodoroMinutes(timerMode === "focus" ? 25 : 5);
                        setPomodoroSeconds(0);
                      }}
                      className="p-2.5 border border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 rounded-none transition"
                    >
                      <RotateCcw className="w-4 h-4 text-[#00f2ff]" />
                    </button>
                  </div>
                </div>

                {/* To-do List Planner Middle */}
                <div className="md:col-span-8 border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col h-[340px] overflow-hidden">
                  <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2 mb-4 font-bold">
                    Daily Task Registry
                  </h3>

                  <div className="flex space-x-2 mb-4">
                    <input
                      type="text"
                      placeholder="Add planning log registry item..."
                      value={taskInput}
                      onChange={(e) => setTaskInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addTask()}
                      className="flex-1 bg-black/40 border border-[#00f2ff]/20 rounded-none px-3 py-2 text-xs focus:outline-none focus:border-[#00f2ff]/30 text-[#d1f4ff] font-mono"
                    />
                    <select
                      value={taskCategory}
                      onChange={(e: any) => setTaskCategory(e.target.value)}
                      className="bg-black/40 border border-[#00f2ff]/20 rounded-none px-2 py-1 text-[11px] font-mono text-[#00f2ff] focus:outline-none shrink-0"
                    >
                      <option value="work">Work</option>
                      <option value="personal">Personal</option>
                      <option value="automation">OS Bot</option>
                    </select>
                    <button
                      onClick={addTask}
                      className="px-4 py-2 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/30 rounded-none font-mono text-xs uppercase tracking-wider transition shrink-0"
                    >
                      APPEND
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                    {tasks.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between p-2.5 border border-[#00f2ff]/15 bg-black/30 rounded-none"
                      >
                        <div className="flex items-center space-x-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={t.completed}
                            onChange={() => toggleTask(t.id)}
                            className="w-4 h-4 accent-[#00f2ff] cursor-pointer"
                          />
                          <span
                            className={`text-xs font-mono truncate ${
                              t.completed ? "line-through text-gray-500" : "text-gray-200"
                            }`}
                          >
                            {t.text}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <span className="text-[9px] px-2 py-0.5 border border-[#00f2ff]/20 bg-[#00f2ff]/5 rounded-none uppercase tracking-wider text-[#00f2ff] font-mono scale-90 font-bold">
                            {t.category}
                          </span>
                          <button onClick={() => deleteTask(t.id)} className="p-1 hover:bg-red-500/10 rounded-none">
                            <Trash className="w-3.5 h-3.5 text-red-400" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {tasks.length === 0 && (
                      <div className="text-gray-500 text-center font-mono text-xs pt-16 uppercase tracking-wider">Task planner list empty. Ready for action logs.</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Notes & reminders grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Secure Scratchpad Notes */}
                <div className="border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col h-[380px] overflow-hidden">
                  <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2 mb-4 flex items-center space-x-2 font-bold">
                    <FileText className="w-4 h-4 text-[#00f2ff]" />
                    <span>Secure scratchpad notes</span>
                  </h3>

                  <div className="space-y-3 mb-4">
                    <input
                      type="text"
                      placeholder="Note Title..."
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      className="w-full bg-black/40 border border-[#00f2ff]/20 rounded-none px-3 py-2.5 text-xs focus:outline-none focus:border-[#00f2ff]/40 text-[#00f2ff] font-mono"
                    />
                    <textarea
                      placeholder="Start jotting down details..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      rows={3}
                      className="w-full bg-black/40 border border-[#00f2ff]/20 rounded-none p-3 text-xs focus:outline-none focus:border-[#00f2ff]/40 text-[#d1f4ff] font-mono"
                    />
                    <button
                      onClick={saveNote}
                      className="w-full py-2 bg-[#00f2ff]/10 border border-[#00f2ff]/30 text-[#00f2ff] font-mono text-xs uppercase tracking-wider rounded-none hover:bg-[#00f2ff]/15 transition"
                    >
                      {editingNoteId ? "UPDATE SCRATCH" : "APPEND TO SCRATCH"}
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 border border-[#00f2ff]/10 bg-black/20 rounded-none cursor-pointer hover:border-[#00f2ff]/40 group transition"
                        onClick={() => {
                          setEditingNoteId(n.id);
                          setNoteTitle(n.title);
                          setNoteContent(n.content);
                        }}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-bold text-xs font-mono text-[#00f2ff]">{n.title}</h4>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNote(n.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 rounded-none"
                          >
                            <Trash className="w-3 h-3 text-red-400" />
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-300 line-clamp-2 leading-relaxed">{n.content}</p>
                        <span className="block text-[8px] text-gray-500 text-right mt-1.5 font-mono uppercase">{n.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Alarm Warnings and Reminders */}
                <div className="border border-[#00f2ff]/20 rounded-none bg-black/40 p-5 flex flex-col h-[380px] overflow-hidden">
                  <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-2 mb-4 flex items-center space-x-2 font-bold">
                    <Bell className="w-4 h-4 text-[#00f2ff]" />
                    <span>Holographic Alarm Alerts</span>
                  </h3>

                  <div className="space-y-3 mb-4">
                    <input
                      type="text"
                      placeholder="Reminder query e.g. Sync secure database logs..."
                      value={reminderText}
                      onChange={(e) => setReminderText(e.target.value)}
                      className="w-full bg-black/40 border border-[#00f2ff]/20 rounded-none px-3 py-2.5 text-xs focus:outline-none focus:border-[#00f2ff]/40 text-[#00f2ff] font-mono"
                    />
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full bg-black/40 border border-[#00f2ff]/20 rounded-none px-3 py-2.5 text-xs focus:outline-none focus:border-[#00f2ff]/40 text-[#00f2ff] font-mono"
                    />
                    <button
                      onClick={addReminder}
                      className="w-full py-2 bg-[#00f2ff]/10 border border-[#00f2ff]/30 text-[#00f2ff] font-mono text-xs uppercase tracking-wider rounded-none hover:bg-[#00f2ff]/15 transition"
                    >
                      QUEUE REMINDER ALERT
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                    {reminders.map((r) => (
                      <div
                        key={r.id}
                        className="p-3 border border-[#00f2ff]/20 bg-black/30 rounded-none flex items-center justify-between"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-gray-200 truncate">{r.text}</p>
                          <p className="text-[9px] text-[#00f2ff]/60 font-mono mt-1 uppercase">Alert scheduled: {r.time}</p>
                        </div>
                        <span className={`text-[9px] px-2 py-0.5 rounded-none font-mono shrink-0 uppercase tracking-wider ${
                          r.triggered ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"
                        }`}>
                          {r.triggered ? "Fired" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: Python Code Explorer */}
          {activeTab === "explorer" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
              {/* Left Column: Repository Folder Files Navigation */}
              <div className="lg:col-span-4 border border-[#00f2ff]/20 rounded-none bg-black/40 p-4 flex flex-col overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-3 mb-4">
                  <div className="flex items-center space-x-2 font-mono text-xs text-[#00f2ff] uppercase tracking-widest font-bold">
                    <Folder className="w-4 h-4 text-[#00f2ff]" />
                    <span>JARVIS Repository Code</span>
                  </div>
                  <button
                    onClick={fetchPythonFiles}
                    className="p-1 hover:bg-[#00f2ff]/10 rounded-none text-[#00f2ff] transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                  {pythonFiles.map((file) => (
                    <button
                      key={file.name}
                      onClick={() => setSelectedPythonFile(file)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-none border text-xs font-mono transition text-left ${
                        selectedPythonFile?.name === file.name
                          ? "bg-[#00f2ff]/10 border-[#00f2ff]/40 text-[#00f2ff]"
                          : "border-transparent hover:bg-[#00f2ff]/5 text-gray-300"
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <Code className="w-4 h-4 text-[#00f2ff]/60" />
                        <span className="truncate">{file.name}</span>
                      </div>
                      <span className="text-[8px] text-gray-500 scale-90 shrink-0 font-bold uppercase">PYTHON</span>
                    </button>
                  ))}
                  {isLoadingPythonFiles && (
                    <div className="text-center pt-24 font-mono text-xs text-gray-500 uppercase tracking-wider">Compiling file listings...</div>
                  )}
                </div>

                <div className="border-t border-[#00f2ff]/20 pt-4 mt-4">
                  <a
                    href="/api/python/download-zip"
                    className="w-full flex items-center justify-center space-x-2 bg-[#00f2ff] hover:bg-[#00ccff] text-black py-3 rounded-none text-xs font-mono font-bold transition shadow-lg shadow-[#00f2ff]/10 select-none cursor-pointer uppercase tracking-wider"
                  >
                    <Download className="w-4.5 h-4.5" />
                    <span>DOWNLOAD DESKTOP AGENT (.ZIP)</span>
                  </a>
                  <p className="text-[9px] text-gray-500 text-center font-mono mt-2.5 uppercase tracking-wider leading-relaxed">
                    Unpack package, install requirements.txt, run main.py locally!
                  </p>
                </div>
              </div>

              {/* Right Column: Code block viewer */}
              <div className="lg:col-span-8 border border-[#00f2ff]/20 rounded-none bg-black/60 p-5 flex flex-col h-full overflow-hidden relative shadow-[inset_0_0_20px_rgba(0,242,255,0.02)]">
                <div className="flex items-center justify-between border-b border-[#00f2ff]/15 pb-3 mb-4">
                  <div className="flex items-center space-x-2">
                    <Code className="w-4 h-4 text-[#00f2ff]" />
                    <span className="font-mono text-xs text-[#00f2ff] font-bold uppercase tracking-wider">{selectedPythonFile?.name || "No File Loaded"}</span>
                  </div>
                  {selectedPythonFile && (
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(selectedPythonFile.content);
                        addToast(`Copied ${selectedPythonFile.name} contents!`, "success");
                        speakText("Code script contents copied securely to clipboard.");
                      }}
                      className="px-3 py-1 bg-white/5 border border-white/10 hover:bg-white/10 rounded-none text-xs font-mono flex items-center space-x-1.5 transition uppercase tracking-wider text-[#00f2ff]"
                    >
                      <Clipboard className="w-3.5 h-3.5" />
                      <span>COPY CODE</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto text-[11px] font-mono leading-relaxed space-y-1 text-gray-300 pr-1 select-text scrollbar-thin">
                  {selectedPythonFile ? (
                    <pre className="p-4 bg-black/50 border border-[#00f2ff]/15 rounded-none overflow-x-auto whitespace-pre leading-6 text-[#00ffcc]">
                      {selectedPythonFile.content}
                    </pre>
                  ) : (
                    <div className="text-gray-500 text-center pt-32 font-mono text-xs uppercase tracking-wider">Select a python file from repository tree browser.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: Settings */}
          {activeTab === "settings" && (
            <div className="max-w-2xl mx-auto border border-[#00f2ff]/20 rounded-none bg-black/40 p-6 space-y-6">
              <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#00f2ff] border-b border-[#00f2ff]/10 pb-3 flex items-center space-x-2 font-bold">
                <Sliders className="w-4 h-4 text-[#00f2ff]" />
                <span>OS Variables Settings Registry</span>
              </h3>

              <div className="space-y-4 font-mono text-xs">
                {/* User Name */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">User / Creator Name:</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="sm:col-span-2 bg-black/40 border border-[#00f2ff]/20 rounded-none px-4 py-2 focus:outline-none focus:border-[#00f2ff]/40 text-[#00f2ff]"
                  />
                </div>

                {/* Speech Recognition Connection Mode */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center border-t border-[#00f2ff]/10 pt-3">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Speech Recognition Link:</label>
                  <div className="sm:col-span-2 flex space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSpeechMode("browser");
                        addToast("Speech Recognition connected via Browser Native WebSpeech.", "success");
                      }}
                      className={`flex-1 py-2 border rounded-none transition font-mono uppercase text-[10px] tracking-wider ${
                        speechMode === "browser"
                          ? "border-[#00f2ff] bg-[#00f2ff]/10 text-[#00f2ff] font-bold"
                          : "border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 text-gray-400"
                      }`}
                    >
                      WebSpeech (Browser)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSpeechMode("cloud");
                        addToast("Speech Recognition connected via JARVIS Cognitive Cloud API.", "success");
                      }}
                      className={`flex-1 py-2 border rounded-none transition font-mono uppercase text-[10px] tracking-wider ${
                        speechMode === "cloud"
                          ? "border-[#00f2ff] bg-[#00f2ff]/10 text-[#00f2ff] font-bold"
                          : "border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 text-gray-400"
                      }`}
                    >
                      Gemini API (Cloud STT)
                    </button>
                  </div>
                </div>

                {/* Wake Word */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Wake-up Trigger Phrase:</label>
                  <input
                    type="text"
                    value={wakeWord}
                    onChange={(e) => setWakeWord(e.target.value)}
                    className="sm:col-span-2 bg-black/40 border border-[#00f2ff]/20 rounded-none px-4 py-2 focus:outline-none focus:border-[#00f2ff]/40 text-[#00f2ff]"
                  />
                </div>

                {/* Background Wake Word Active */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center border-t border-[#00f2ff]/10 pt-3">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Acoustic Wake Detection:</label>
                  <div className="sm:col-span-2 flex items-center space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsWakeWordActive(!isWakeWordActive);
                        addToast(
                          !isWakeWordActive 
                            ? "Background low-power AudioWorklet engaged. Always listening for 'Hey Jarvis'." 
                            : "Background wake word detector offline.",
                          "info"
                        );
                      }}
                      className={`px-4 py-2 border rounded-none font-mono uppercase text-[10px] tracking-wider transition ${
                        isWakeWordActive
                          ? "border-[#00ffcc]/40 bg-[#00ffcc]/10 text-[#00ffcc]"
                          : "border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 text-gray-400"
                      }`}
                    >
                      {isWakeWordActive ? "WAKE WORD ACTIVE (ALWAYS LISTENING)" : "ENGAGE WAKE WORD STREAM"}
                    </button>
                    {isWakeWordActive && (
                      <span className="text-[10px] font-mono text-[#00ffcc] uppercase animate-pulse flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 bg-[#00ffcc] rounded-full" />
                        <span>Background Active</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Wake Sensitivity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Wake sensitivity ({wakeSensitivity}%):</label>
                  <div className="sm:col-span-2 flex flex-col space-y-1">
                    <input
                      type="range"
                      min="10"
                      max="95"
                      step="5"
                      value={wakeSensitivity}
                      onChange={(e) => setWakeSensitivity(parseInt(e.target.value))}
                      className="accent-[#00f2ff] cursor-pointer"
                    />
                    <div className="flex justify-between text-[8px] text-gray-500 uppercase tracking-wider">
                      <span>Low (For Noisy Rooms)</span>
                      <span>High (For Quiet Rooms)</span>
                    </div>
                  </div>
                </div>

                {/* Voice Gender */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Speech Accent Gender:</label>
                  <div className="sm:col-span-2 flex space-x-3">
                    <button
                      onClick={() => setVoiceGender("Male")}
                      className={`flex-1 py-2 border rounded-none transition font-mono uppercase text-[10px] tracking-wider ${
                        voiceGender === "Male"
                          ? "border-[#00f2ff] bg-[#00f2ff]/10 text-[#00f2ff] font-bold"
                          : "border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 text-gray-400"
                      }`}
                    >
                      Male (J.A.R.V.I.S. Classic)
                    </button>
                    <button
                      onClick={() => setVoiceGender("Female")}
                      className={`flex-1 py-2 border rounded-none transition font-mono uppercase text-[10px] tracking-wider ${
                        voiceGender === "Female"
                          ? "border-[#00f2ff] bg-[#00f2ff]/10 text-[#00f2ff] font-bold"
                          : "border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 text-gray-400"
                      }`}
                    >
                      Female (F.R.I.D.A.Y. Accent)
                    </button>
                  </div>
                </div>

                {/* Speech rate */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Speech Rate ({voiceSpeed}x):</label>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={voiceSpeed}
                    onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                    className="sm:col-span-2 accent-[#00f2ff] cursor-pointer"
                  />
                </div>

                {/* Speech Volume */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Vocal Output Volume ({Math.round(voiceVolume * 100)}%):</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={voiceVolume}
                    onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                    className="sm:col-span-2 accent-[#00f2ff] cursor-pointer"
                  />
                </div>

                {/* Vocals Toggle */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <label className="text-[#00f2ff]/60 uppercase tracking-wider font-bold">Vocal Output state:</label>
                  <div className="sm:col-span-2">
                    <button
                      onClick={() => setIsVoiceOn(!isVoiceOn)}
                      className={`px-6 py-2 border rounded-none font-mono uppercase text-[10px] tracking-wider transition ${
                        isVoiceOn 
                          ? "border-[#00ffcc]/40 bg-[#00ffcc]/10 text-[#00ffcc]" 
                          : "border-red-500/40 bg-red-500/10 text-red-400"
                      }`}
                    >
                      {isVoiceOn ? "Sound Arrays On" : "Sound Arrays Muted"}
                    </button>
                  </div>
                </div>

                {/* SENSORY GESTURE MAPPING NETWORK PROTOCOL */}
                <div className="border-t border-[#00f2ff]/10 pt-4">
                  <GestureMappingRegistry
                    isCameraActive={isCameraOn}
                    videoElementRef={videoRef}
                    onTriggerCommand={handleTriggerGestureAction}
                    isDestructivePending={isDestructivePending}
                    onConfirmDestructiveAction={confirmPurgeHistory}
                    onCancelDestructiveAction={cancelPurgeHistory}
                    addToast={addToast}
                    speakText={speakText}
                    logSystem={logSystem}
                  />
                </div>

                {/* Commit Settings */}
                <div className="pt-4 border-t border-[#00f2ff]/10 flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    className="px-6 py-2.5 bg-[#00f2ff] hover:bg-[#00ccff] text-black rounded-none font-mono text-xs uppercase font-bold tracking-wider transition shadow-lg shadow-[#00f2ff]/10"
                  >
                    COMMIT VARIABLES
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: Chaining Matrix */}
          {activeTab === "chaining" && (
            <ChainingMatrix 
              onAddReminder={addReminderFromChain}
              setActiveTab={setActiveTab}
              addToast={(msg, type) => addToast(msg, type === "info" ? "info" : type === "warning" ? "warning" : type === "error" ? "warning" : "success")}
            />
          )}

          {/* TAB 10: Core Topology */}
          {activeTab === "topology" && (
            <CoreTopology
              isWakeWordActive={isWakeWordActive}
              setIsWakeWordActive={setIsWakeWordActive}
              wakeDetectorState={wakeDetectorState}
              wakeDetectorEnergy={wakeDetectorEnergy}
              wakeSensitivity={wakeSensitivity}
              setWakeSensitivity={setWakeSensitivity}
              userName={userName}
              speakText={speakText}
              addToast={(msg, type) => addToast(msg, type === "error" ? "warning" : type)}
              logSystem={logSystem}
            />
          )}
        </main>

        {/* Right Sidebar - System Integrity and Active Modules (Geometric Balance Theme) */}
        <aside className="hidden xl:flex w-72 border-l border-[#00f2ff]/20 bg-black/40 p-6 flex-col space-y-8 shrink-0 justify-between select-none z-10">
          <div className="space-y-6">
            {/* Active Modules Block */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold tracking-[0.15em] uppercase text-[#00f2ff] border-b border-[#00f2ff]/20 pb-2 flex items-center justify-between font-mono">
                <span>Active Modules</span>
                <span className="w-1.5 h-1.5 bg-[#00f2ff] rotate-45 animate-ping" />
              </h2>
              <ul className="space-y-3.5 text-[11px] font-mono">
                <li className="flex justify-between items-center">
                  <span className="text-[#00f2ff]/60">GEMINI ENGINE</span>
                  <span className="text-[#00ffcc] font-bold">ONLINE</span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="text-[#00f2ff]/60">SPEECH COGNITION</span>
                  <span className={`font-bold ${aiStatus !== "STANDBY" ? "text-[#00ffcc] animate-pulse" : "text-[#00f2ff]/60"}`}>
                    {aiStatus}
                  </span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="text-[#00f2ff]/60">DESKTOP AUTOMATION</span>
                  <span className="text-[#00ffcc] font-bold">READY</span>
                </li>
              </ul>
            </div>

            {/* Automation Queue Block */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold tracking-[0.15em] uppercase text-[#00f2ff] border-b border-[#00f2ff]/20 pb-2 flex items-center justify-between font-mono">
                <span>Automation Queue</span>
                <span className="w-1.5 h-1.5 border border-[#00f2ff]/50 rotate-45" />
              </h2>
              <ul className="space-y-3 text-[11px] font-mono text-[#00f2ff]/60">
                <li className="flex justify-between items-center">
                  <span>Cleanup Temp Files</span>
                  <span className="text-[10px] text-[#00f2ff]/40 font-bold">04:00 AM</span>
                </li>
                <li className="flex justify-between items-center">
                  <span>Sync Workspace DB</span>
                  <span className="text-[10px] text-[#00f2ff]/40 font-bold">TRIGGER</span>
                </li>
                <li className="flex justify-between items-center">
                  <span>Compress Log Archive</span>
                  <span className="text-[10px] text-[#00f2ff]/40 font-bold">DAILY</span>
                </li>
              </ul>
            </div>
          </div>

          {/* System Integrity (Links dynamically to systemIntegrity state) */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold tracking-[0.15em] uppercase text-[#00f2ff] border-b border-[#00f2ff]/20 pb-2 flex items-center justify-between font-mono">
              <span>System Integrity</span>
              <span className="text-[#00ffcc] font-bold">{systemIntegrity}%</span>
            </h2>
            <div className="space-y-2">
              <div className="h-1 bg-[#00f2ff]/10 w-full rounded-none overflow-hidden">
                <div 
                  className="h-full bg-[#00f2ff] transition-all duration-1000 shadow-[0_0_8px_#00f2ff]" 
                  style={{ width: `${systemIntegrity}%` }}
                />
              </div>
              <p className="text-[10px] text-[#00f2ff]/50 font-mono leading-normal uppercase text-justify text-xs">
                Encryption layers: AES-256 + RSA-4096 active. Satellite uplinks secured.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* GLOBAL AUTHORIZATION PROTOCOL OVERLAY */}
      {isDestructivePending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in font-mono">
          <div className="w-full max-w-md border border-red-500 bg-[#0c0303]/95 p-6 space-y-6 relative shadow-2xl shadow-red-950/40">
            {/* Hologram scan line */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%)] bg-[length:100%_4px] opacity-45" />
            
            <div className="flex items-center space-x-3 text-red-500 border-b border-red-500/20 pb-3">
              <Shield className="w-5 h-5 animate-pulse" />
              <h4 className="text-sm uppercase tracking-[0.2em] font-bold">DESTRUCTIVE PROTOCOL ENGAGED</h4>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-red-950/20 border border-red-500/30 p-3 text-red-300 leading-relaxed text-justify">
                WARNING: ARCHIVE PURGE SEQUENCE INITIATED. COMMITTING WILL IRREVERSIBLY WIPE ALL DIALOG LOGS AND TRANSACTION MATRICES.
              </div>

              <div className="p-3 bg-black/40 border border-[#00f2ff]/10 space-y-2">
                <span className="text-[#00f2ff] font-bold uppercase tracking-wider text-[10px] block">Sensory Recognition Stream</span>
                <p className="text-gray-400 text-[11px] leading-relaxed">
                  Hold up a <span className="text-[#00ffcc] font-bold">Thumbs Up (👍)</span> gesture to your active camera feed, or click BYPASS to manually force confirmation.
                </p>
                
                {/* Embedded feed duplicate */}
                <div className="relative aspect-video max-w-xs mx-auto bg-black border border-[#00f2ff]/20 overflow-hidden mt-2">
                  {!isCameraOn ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 text-center p-4">
                      <p className="text-gray-500 text-[9px] uppercase tracking-wider">Webcam sensor is offline</p>
                      <button
                        onClick={startCamera}
                        className="px-3 py-1 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 border border-[#00f2ff]/30 text-[#00f2ff] transition text-[9px] uppercase font-bold"
                      >
                        Engage Sensor
                      </button>
                    </div>
                  ) : (
                    <video
                      ref={(el) => {
                        if (el) {
                          el.srcObject = videoRef.current?.srcObject || null;
                          if (el.srcObject) {
                            el.play().catch(() => {});
                          }
                        }
                      }}
                      muted
                      playsInline
                      className="w-full h-full object-cover transform scale-x-[-1]"
                    />
                  )}
                  {/* Neon targeting HUD */}
                  <div className="absolute inset-4 border border-[#00f2ff]/10 pointer-events-none flex items-center justify-center">
                    <div className="w-3 h-3 border-t border-l border-[#00f2ff]/40 absolute top-0 left-0" />
                    <div className="w-3 h-3 border-t border-r border-[#00f2ff]/40 absolute top-0 right-0" />
                    <div className="w-3 h-3 border-b border-l border-[#00f2ff]/40 absolute bottom-0 left-0" />
                    <div className="w-3 h-3 border-b border-r border-[#00f2ff]/40 absolute bottom-0 right-0" />
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500/40 animate-ping" />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center pt-3 border-t border-red-500/10 text-[9px]">
              <button
                onClick={cancelPurgeHistory}
                className="px-3 py-1.5 border border-gray-600 hover:bg-gray-800 text-gray-400 transition uppercase font-bold"
              >
                Abort Purge
              </button>

              <div className="flex space-x-2">
                {isCameraOn && (
                  <button
                    onClick={async () => {
                      if (videoRef.current) {
                        const canvas = document.createElement("canvas");
                        canvas.width = 320;
                        canvas.height = 240;
                        const ctx = canvas.getContext("2d");
                        if (ctx) {
                          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                          const base64 = canvas.toDataURL("image/jpeg", 0.85);
                          try {
                            addToast("Processing sensory frame...", "info");
                            const res = await fetch("/api/gesture", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ image: base64 })
                            });
                            if (!res.ok) throw new Error("Fault");
                            const data = await res.json();
                            if (data.gesture === "THUMBS_UP" && data.confidence >= 0.6) {
                              addToast("Sensory signature verified. Executing Purge.", "success");
                              confirmPurgeHistory();
                            } else {
                              addToast(`Signature Mismatch: ${data.gesture || "None"}`, "warning");
                              speakText("Gesture signature mismatched. Confirm with a thumbs up.");
                            }
                          } catch (e) {
                            addToast("Sensor analysis pipeline failure.", "warning");
                          }
                        }
                      }
                    }}
                    className="px-3 py-1.5 bg-purple-950/40 border border-purple-500/40 hover:bg-purple-950/60 text-purple-300 transition uppercase font-bold"
                  >
                    SCAN SIGNATURE
                  </button>
                )}
                
                <button
                  onClick={confirmPurgeHistory}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-black transition uppercase font-bold shadow-lg shadow-red-600/20"
                >
                  Bypass & Purge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Toasts HUD notifications */}
      <div className="fixed bottom-6 right-6 z-50 space-y-3 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start space-x-3 p-4 rounded-none border shadow-xl backdrop-blur-md animate-[slideIn_0.3s_ease-out] font-mono text-xs ${
              t.type === "success"
                ? "bg-black/80 border-green-500/40 text-green-300"
                : t.type === "warning"
                ? "bg-black/80 border-yellow-500/40 text-yellow-300"
                : "bg-black/80 border-[#00f2ff]/30 text-[#00ffcc]"
            }`}
          >
            <AlertCircle className="w-5 h-5 shrink-0 animate-pulse text-[#00f2ff]" />
            <div className="flex-1 min-w-0">
              <p className="font-bold uppercase tracking-wider mb-1">
                {t.type === "success" ? "OS SUCCESS" : t.type === "warning" ? "OS ALERT" : "SYSTEM MESSAGE"}
              </p>
              <p className="text-[11px] leading-relaxed opacity-90">{t.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
