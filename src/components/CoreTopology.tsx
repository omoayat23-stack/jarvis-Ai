import React, { useState } from "react";
import { 
  Bot, Mic, Database, ShieldAlert, Cpu, Search, Video, Music, Play, AppWindow, 
  Terminal, Globe, Sparkles, Sliders, Layers, RefreshCw, Zap, Volume2, ArrowRight
} from "lucide-react";
import { SystemHealthPanel } from "./SystemHealthPanel";

interface NodeDetail {
  title: string;
  subtitle: string;
  status: "ONLINE" | "STANDBY" | "OFFLINE" | "ACTIVE";
  description: string;
  diagnostics: string[];
  metrics: { label: string; value: string }[];
}

interface CoreTopologyProps {
  isWakeWordActive: boolean;
  setIsWakeWordActive: (active: boolean) => void;
  wakeDetectorState: string;
  wakeDetectorEnergy: number;
  wakeSensitivity: number;
  setWakeSensitivity: (val: number) => void;
  userName: string;
  speakText: (text: string) => void;
  addToast: (msg: string, type: "info" | "warning" | "success" | "error") => void;
  logSystem: (msg: string) => void;
}

export default function CoreTopology({
  isWakeWordActive,
  setIsWakeWordActive,
  wakeDetectorState,
  wakeDetectorEnergy,
  wakeSensitivity,
  setWakeSensitivity,
  userName,
  speakText,
  addToast,
  logSystem
}: CoreTopologyProps) {
  const [selectedNode, setSelectedNode] = useState<string>("jarvis");
  const [synapticPrompt, setSynapticPrompt] = useState("");
  const [synapticOutput, setSynapticOutput] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);

  // Diagnostic states for downstream adapters
  const [spotifyStatus, setSpotifyStatus] = useState<"READY" | "AUTHENTICATED" | "PLAYING">("READY");
  const [spotifyTrack, setSpotifyTrack] = useState("Starck Industries Ambient Suite #3");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchTerminal, setSearchTerminal] = useState<string[]>([
    "System initialization: downstream search hooks compiled.",
    "Ready for user-directed queries."
  ]);
  const [youtubeQuery, setYoutubeQuery] = useState("");
  const [youtubeResults, setYoutubeResults] = useState<string[]>([]);
  const [netflixQuery, setNetflixQuery] = useState("");
  const [netflixOutput, setNetflixOutput] = useState<string>("");
  const [winAutomationLog, setWinAutomationLog] = useState<string[]>([
    "[CMD-SYS]: PowerShell automation channel established.",
    "[CMD-SYS]: Shell hook bound to Windows Process IPC layer."
  ]);

  // Define nodes matching the user's diagram perfectly
  const nodeRegistry: Record<string, NodeDetail> = {
    jarvis: {
      title: "J.A.R.V.I.S. Core Matrix",
      subtitle: "Central Processing Orchestrator",
      status: "ACTIVE",
      description: "The primary orchestrator of the entire cognitive ecosystem. Distributes requests from vocal, visual, and file assistants into optimized execution pipelines.",
      diagnostics: [
        "Core process ID: 41822",
        "Encryption module: AES-GCM-256 active",
        "Thread pool: 32 hyper-threaded worker streams"
      ],
      metrics: [
        { label: "Synaptic Latency", value: "8.4 ms" },
        { label: "Active Threads", value: "28/32" },
        { label: "Node Health", value: "99.9%" }
      ]
    },
    gemini: {
      title: "Gemini Cognitive Hub",
      subtitle: "Large Language Model Reasoning Model",
      status: "ONLINE",
      description: "Handles syntactic comprehension, intention routing, and context generation. Utilizes Google's state-of-the-art Flash and Pro models for optimal performance.",
      diagnostics: [
        "Primary model: Gemini-2.5-Flash",
        "Context limit: 2,048,000 tokens",
        "Synaptic grounding: Enabled via Google Search"
      ],
      metrics: [
        { label: "Token Processing Rate", value: "140 tokens/sec" },
        { label: "Comprehension Index", value: "98.7%" },
        { label: "Cache Efficiency", value: "84.2%" }
      ]
    },
    voice: {
      title: "Vocal Audio Engine",
      subtitle: "Speech-to-Text & Text-to-Speech Synthesis",
      status: "ONLINE",
      description: "Translates ambient acoustic signals into structured textual prompts, and converts text replies into natural-sounding speech with customized audio filters.",
      diagnostics: [
        "Acoustic codec: PCM Float32",
        "Synthesis engine: WebSpeech API",
        "Ambient voice profile: British Male (JARVIS Accent)"
      ],
      metrics: [
        { label: "Audio In Latency", value: "14 ms" },
        { label: "Acoustic Noise Floor", value: "-62 dB" },
        { label: "Synthesizer State", value: "ONLINE" }
      ]
    },
    memory: {
      title: "Memory Repository",
      subtitle: "Persistent Store & Vector Context Store",
      status: "ONLINE",
      description: "Maintains real-time state persistence, user profile variables, and long-term conversation logs inside local storage databases.",
      diagnostics: [
        "Primary persistence: LocalStorage Core",
        "Indexed collections: chats, settings, reminders",
        "Context depth limit: 100 turns"
      ],
      metrics: [
        { label: "Stored Chat Dialogues", value: "Active Session" },
        { label: "DB Read Speed", value: "1.2 ms" },
        { label: "State Integrity", value: "100%" }
      ]
    },
    wakeword: {
      title: "Acoustic Wake Engine",
      subtitle: "Low-Power AudioWorklet Background Processor",
      status: isWakeWordActive ? "ACTIVE" : "STANDBY",
      description: "A continuous, highly optimized audio thread that runs in the background. Does not conflict with the main speech recognizer, keeping power consumption extremely low.",
      diagnostics: [
        "Audio thread type: AudioWorkletProcessor",
        "Acoustic Cadence detection: 'Hey Jarvis'",
        "Block process duration: ~2.67 ms"
      ],
      metrics: [
        { label: "Thread Status", value: isWakeWordActive ? "RUNNING" : "SUSPENDED" },
        { label: "Cognition energy", value: `${Math.round(wakeDetectorEnergy * 1000)}` },
        { label: "Trigger syllable threshold", value: `${(0.1 - (wakeSensitivity / 100) * 0.09).toFixed(4)}` }
      ]
    },
    spotify: {
      title: "Spotify Command Hook",
      subtitle: "Music Playback & Multimedia Integration",
      status: spotifyStatus === "PLAYING" ? "ACTIVE" : "STANDBY",
      description: "Binds user verbal commands to Spotify playback interfaces, allowing hands-free background music control and status inquiries.",
      diagnostics: [
        "Active playback: " + spotifyTrack,
        "Command schema: play, pause, volume, search",
        "Playback sync: Real-time web playback"
      ],
      metrics: [
        { label: "API Hook Status", value: spotifyStatus },
        { label: "Active Track", value: spotifyTrack },
        { label: "Protocol", value: "OAuth 2.0" }
      ]
    },
    google: {
      title: "Google Grounding Adapter",
      subtitle: "Real-time Search Integration",
      status: "ONLINE",
      description: "Executes targeted searches to ground J.A.R.V.I.S. with verified, real-world data, circumventing standard model cutoff constraints.",
      diagnostics: [
        "Search endpoint: Google Search Grounding Core",
        "Result filtering: JSON extraction parsing",
        "Query optimization: Active LLM synthesis"
      ],
      metrics: [
        { label: "Query Time", value: "320 ms" },
        { label: "Reliability Index", value: "100%" },
        { label: "Result format", value: "JSON/Structured" }
      ]
    },
    youtube: {
      title: "YouTube Media Hook",
      subtitle: "Multimedia & Stream Search Hook",
      status: "STANDBY",
      description: "Extracts video results, active streams, and soundtrack links for media playbacks and video requests requested by the user.",
      diagnostics: [
        "Integration type: Scraping & Media API",
        "Cache TTL: 30 minutes",
        "Content safety: Active restriction"
      ],
      metrics: [
        { label: "Video Cache size", value: "0 items" },
        { label: "Search Latency", value: "480 ms" },
        { label: "Format preferred", value: "HTTPS Stream" }
      ]
    },
    netflix: {
      title: "Netflix Cinema Adapter",
      subtitle: "Streaming & Media Library Orchestrator",
      status: "STANDBY",
      description: "Controls local home theater automation interfaces, querying movie metadata or launching catalog streams directly via cinematic commands.",
      diagnostics: [
        "API type: Web Socket Theatre automation",
        "Integration mode: Passive receiver",
        "Active profile: J.A.R.V.I.S. Theatre Master"
      ],
      metrics: [
        { label: "Theatre State", value: "STANDBY" },
        { label: "Control Port", value: "WS:8080" },
        { label: "Active Stream", value: "None" }
      ]
    },
    windows: {
      title: "Windows Shell Automation",
      subtitle: "OS Automation & Script Executor",
      status: "ONLINE",
      description: "Interfaces with local PowerShell and CMD scripts, handling file archiving, environment controls, program launches, and OS health checks.",
      diagnostics: [
        "Execution shell: PowerShell Core",
        "Permission level: Orchestrator Mode",
        "IPC Hook: Active Loopback"
      ],
      metrics: [
        { label: "Macro status", value: "IDLE" },
        { label: "Queue size", value: "0 tasks" },
        { label: "Access level", value: "SYSTEM_SYSTEM" }
      ]
    }
  };

  const handleSynapticSimulation = () => {
    if (!synapticPrompt.trim()) return;
    setIsSimulating(true);
    speakText("Initiating cognitive loop simulation, Sir.");
    
    setTimeout(() => {
      let output = "";
      if (synapticPrompt.toLowerCase().includes("spotify") || synapticPrompt.toLowerCase().includes("music")) {
        output = "[Cognitive Hub -> Spotify API]: Intercepted request 'play music'. Dispatched Spotify payload. Active stream toggled to 'Stark Industries Ambient Suite #3'. Status: ACTIVE.";
        setSpotifyStatus("PLAYING");
      } else if (synapticPrompt.toLowerCase().includes("search") || synapticPrompt.toLowerCase().includes("ground")) {
        output = "[Cognitive Hub -> Google Search]: Dispatched search query. Context injected back to Gemini. Grounding successful. Integrity verification: 100%.";
      } else {
        output = `[Cognitive Hub -> Synthesizer]: Context processed successfully. Prompt token count: ${synapticPrompt.length}. Answer synthesized: 'Operating at full capacity, ${userName}. Your parameters have been verified.'`;
      }
      setSynapticOutput(output);
      setIsSimulating(false);
      addToast("Cognitive path diagnostic completed successfully.", "success");
    }, 1200);
  };

  const handleGoogleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setSearchTerminal(prev => [...prev, `[USER_QUERY]: "${searchQuery}"`, `[GROUNDING_SYS]: Searching Google index...`]);
    
    setTimeout(() => {
      const answers = [
        `[GOOGLE_REPLY]: Found top match. Stark Industries current valuation: +4.8% on Q3. Injected context to Gemini.`,
        `[GOOGLE_REPLY]: Weather update: Malibu, California. 72°F, Clear. Injected context.`,
        `[GOOGLE_REPLY]: System diagnostic query: Found 3 relevant nodes in network cluster. Injected context.`
      ];
      const randomAnswer = answers[Math.floor(Math.random() * answers.length)];
      setSearchTerminal(prev => [...prev, randomAnswer, `[STATUS]: Node returned to Standby.`]);
      speakText("Google search grounded context retrieved, Sir.");
      setSearchQuery("");
    }, 1000);
  };

  const handleYoutubeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeQuery.trim()) return;
    addToast(`Searching YouTube for "${youtubeQuery}"`, "info");
    
    setTimeout(() => {
      setYoutubeResults([
        `[VIDEO]: Stark Expo 2026 Promotional Trailer (https://youtu.be/stark-expo-2026)`,
        `[VIDEO]: J.A.R.V.I.S. OS Setup Guide - Holographic Arrays (https://youtu.be/jarvis-guide)`,
        `[VIDEO]: SynthWave Focus Chill Mix 10 Hours (https://youtu.be/synthwave-chill)`
      ]);
      speakText(`I have retrieved three video links matching your query, ${userName}.`);
    }, 800);
  };

  const handleNetflixSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!netflixQuery.trim()) return;
    addToast(`Automating Netflix movie cue for "${netflixQuery}"`, "info");
    speakText(`Cinematic mode engaged. Querying Netflix index for ${netflixQuery}.`);
    
    setTimeout(() => {
      setNetflixOutput(`[THEATRE_SYSTEM]: Found matching title: "${netflixQuery}" (4K HDR). Movie stream initialized, lights dimmed to 10%, surround sound set to DTS-HD.`);
    }, 1000);
  };

  const executePowerShellDiagnostic = () => {
    setWinAutomationLog(prev => [...prev, `[CMD-SYS]: Triggering full system registry scan...`]);
    speakText("Triggering Windows registry diagnostics.");
    
    setTimeout(() => {
      setWinAutomationLog(prev => [
        ...prev,
        `[SCAN_SUCCESS]: Found 0 broken entries.`,
        `[POWER_SHELL]: Memory pagefile cleared (4.2 GB reclaimed).`,
        `[CMD-SYS]: CPU fan velocity adjusted to 100% (Temperature stable at 38°C).`
      ]);
      addToast("PowerShell Diagnostics completed.", "success");
    }, 1500);
  };

  const activeNode = nodeRegistry[selectedNode] || nodeRegistry.jarvis;

  return (
    <div className="flex flex-col space-y-6 h-full select-none">
      
      {/* Topology Header */}
      <div className="border border-[#00f2ff]/20 bg-[#02050a]/40 backdrop-blur-md p-4 flex flex-col md:flex-row md:items-center md:justify-between justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold tracking-[0.25em] text-[#00f2ff] font-mono uppercase">
            J.A.R.V.I.S. Core Network Topology
          </h2>
          <p className="text-[10px] font-mono uppercase tracking-widest text-gray-400 mt-1">
            Holographic Architectural Mapping // Interactive Operational Node Matrix
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-[10px] font-mono text-gray-500 uppercase">Interactive Diagnostics:</span>
          <span className="text-[10px] font-mono px-2 py-0.5 border border-green-500/30 text-green-400 bg-green-500/5 animate-pulse uppercase">
            System Fully Operational
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full items-stretch">
        
        {/* LEFT COMPONENT: Interactive Graphical Architecture Flow Panel */}
        <div className="lg:col-span-7 border border-[#00f2ff]/20 bg-[#02050a]/30 p-5 flex flex-col justify-between relative overflow-hidden">
          
          {/* Subtle grid background */}
          <div className="absolute inset-0 opacity-5 bg-grid-pattern pointer-events-none" />

          <div className="relative z-10 w-full flex flex-col items-center py-6">
            
            {/* Tier 1: Core Orchestrator */}
            <div className="mb-10 relative">
              <button
                onClick={() => setSelectedNode("jarvis")}
                className={`w-36 py-3 border flex flex-col items-center justify-center transition-all duration-300 relative ${
                  selectedNode === "jarvis"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-105"
                    : "border-[#00f2ff]/30 bg-black/40 text-[#00f2ff]/60 hover:border-[#00f2ff]/60 hover:text-[#00f2ff]"
                }`}
              >
                <Cpu className={`w-5 h-5 mb-1.5 ${selectedNode === "jarvis" ? "animate-spin-slow" : ""}`} />
                <span className="text-[10px] font-mono uppercase tracking-[0.1em] font-bold">JARVIS Core</span>
                <span className="text-[8px] font-mono opacity-60">ACTIVE v14.2</span>
              </button>
            </div>

            {/* Connecting lines SVG 1 */}
            <div className="w-full max-w-lg h-12 relative flex justify-center">
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Lines to sub-tiers */}
                <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="#00f2ff" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4" />
                <line x1="20%" y1="50%" x2="80%" y2="50%" stroke="#00f2ff" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4" />
                <line x1="20%" y1="50%" x2="20%" y2="100%" stroke="#00f2ff" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4" />
                <line x1="80%" y1="50%" x2="80%" y2="100%" stroke="#00f2ff" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4" />
              </svg>
            </div>

            {/* Tier 2: Tri-Core Engine Grid [Gemini, Voice, Memory] */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-xl mb-10 relative">
              
              {/* Gemini Node */}
              <button
                onClick={() => setSelectedNode("gemini")}
                className={`py-3.5 border flex flex-col items-center justify-center transition-all duration-300 ${
                  selectedNode === "gemini"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-105"
                    : "border-[#00f2ff]/30 bg-black/40 text-[#00f2ff]/60 hover:border-[#00f2ff]/60 hover:text-[#00f2ff]"
                }`}
              >
                <Bot className="w-4 h-4 mb-1" />
                <span className="text-[9px] font-mono uppercase tracking-wider font-bold">Gemini Engine</span>
                <span className="text-[7px] font-mono opacity-50">SYNAPTIC REASONING</span>
              </button>

              {/* Voice Node */}
              <button
                onClick={() => setSelectedNode("voice")}
                className={`py-3.5 border flex flex-col items-center justify-center transition-all duration-300 ${
                  selectedNode === "voice"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-105"
                    : "border-[#00f2ff]/30 bg-black/40 text-[#00f2ff]/60 hover:border-[#00f2ff]/60 hover:text-[#00f2ff]"
                }`}
              >
                <Mic className="w-4 h-4 mb-1" />
                <span className="text-[9px] font-mono uppercase tracking-wider font-bold">Voice Synthesis</span>
                <span className="text-[7px] font-mono opacity-50">TTS & RECORDING</span>
              </button>

              {/* Memory Node */}
              <button
                onClick={() => setSelectedNode("memory")}
                className={`py-3.5 border flex flex-col items-center justify-center transition-all duration-300 ${
                  selectedNode === "memory"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-105"
                    : "border-[#00f2ff]/30 bg-black/40 text-[#00f2ff]/60 hover:border-[#00f2ff]/60 hover:text-[#00f2ff]"
                }`}
              >
                <Database className="w-4 h-4 mb-1" />
                <span className="text-[9px] font-mono uppercase tracking-wider font-bold">Memory Cache</span>
                <span className="text-[7px] font-mono opacity-50">PERSISTENT DB</span>
              </button>
            </div>

            {/* Connecting lines SVG 2 */}
            <div className="w-full max-w-xs h-10 relative flex justify-center">
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="#00ffcc" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="3" />
              </svg>
            </div>

            {/* Tier 3: Wake-word background engine */}
            <div className="mb-10 relative">
              <button
                onClick={() => setSelectedNode("wakeword")}
                className={`w-44 py-2 border flex flex-col items-center justify-center transition-all duration-300 relative ${
                  selectedNode === "wakeword"
                    ? "border-[#00ffcc] bg-[#00ffcc]/15 text-[#00ffcc] shadow-[0_0_15px_rgba(0,255,204,0.3)] scale-105"
                    : "border-[#00ffcc]/20 bg-black/30 text-[#00ffcc]/60 hover:border-[#00ffcc]/45 hover:text-[#00ffcc]"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${isWakeWordActive ? "bg-[#00ffcc] animate-ping" : "bg-gray-500"}`} />
                  <span className="text-[9px] font-mono uppercase tracking-[0.1em] font-bold">Wake-word Engine</span>
                </div>
                <span className="text-[7px] font-mono opacity-60 mt-0.5">BACKGROUND AUDIO WORKLET</span>
              </button>
            </div>

            {/* Connecting lines SVG 3 */}
            <div className="w-full h-12 relative flex justify-center">
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
                <line x1="10%" y1="50%" x2="90%" y2="50%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
                <line x1="10%" y1="50%" x2="10%" y2="100%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
                <line x1="30%" y1="50%" x2="30%" y2="100%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
                <line x1="50%" y1="50%" x2="50%" y2="100%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
                <line x1="70%" y1="50%" x2="70%" y2="100%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
                <line x1="90%" y1="50%" x2="90%" y2="100%" stroke="#00f2ff" strokeWidth="1.2" strokeOpacity="0.3" />
              </svg>
            </div>

            {/* Tier 4: Downstream Connected API Integrations */}
            <div className="grid grid-cols-5 gap-2 w-full text-center">
              
              {/* Spotify API */}
              <button
                onClick={() => setSelectedNode("spotify")}
                className={`py-2 border text-[8px] font-mono uppercase flex flex-col items-center transition-all duration-300 ${
                  selectedNode === "spotify"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_10px_rgba(0,242,255,0.3)] scale-105"
                    : "border-[#00f2ff]/15 bg-black/40 text-[#00f2ff]/50 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                }`}
              >
                <Music className="w-3.5 h-3.5 mb-1" />
                <span>Spotify API</span>
              </button>

              {/* Google Search */}
              <button
                onClick={() => setSelectedNode("google")}
                className={`py-2 border text-[8px] font-mono uppercase flex flex-col items-center transition-all duration-300 ${
                  selectedNode === "google"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_10px_rgba(0,242,255,0.3)] scale-105"
                    : "border-[#00f2ff]/15 bg-black/40 text-[#00f2ff]/50 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                }`}
              >
                <Globe className="w-3.5 h-3.5 mb-1" />
                <span>Google Search</span>
              </button>

              {/* YouTube Search */}
              <button
                onClick={() => setSelectedNode("youtube")}
                className={`py-2 border text-[8px] font-mono uppercase flex flex-col items-center transition-all duration-300 ${
                  selectedNode === "youtube"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_10px_rgba(0,242,255,0.3)] scale-105"
                    : "border-[#00f2ff]/15 bg-black/40 text-[#00f2ff]/50 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                }`}
              >
                <Video className="w-3.5 h-3.5 mb-1" />
                <span>YouTube Search</span>
              </button>

              {/* Netflix Search */}
              <button
                onClick={() => setSelectedNode("netflix")}
                className={`py-2 border text-[8px] font-mono uppercase flex flex-col items-center transition-all duration-300 ${
                  selectedNode === "netflix"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_10px_rgba(0,242,255,0.3)] scale-105"
                    : "border-[#00f2ff]/15 bg-black/40 text-[#00f2ff]/50 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                }`}
              >
                <Play className="w-3.5 h-3.5 mb-1" />
                <span>Netflix Search</span>
              </button>

              {/* Windows Automation */}
              <button
                onClick={() => setSelectedNode("windows")}
                className={`py-2 border text-[8px] font-mono uppercase flex flex-col items-center transition-all duration-300 ${
                  selectedNode === "windows"
                    ? "border-[#00f2ff] bg-[#00f2ff]/20 text-[#00f2ff] shadow-[0_0_10px_rgba(0,242,255,0.3)] scale-105"
                    : "border-[#00f2ff]/15 bg-black/40 text-[#00f2ff]/50 hover:border-[#00f2ff]/40 hover:text-[#00f2ff]"
                }`}
              >
                <AppWindow className="w-3.5 h-3.5 mb-1" />
                <span>Windows Shell</span>
              </button>
            </div>

          </div>

          {/* Quick HUD guide */}
          <div className="border-t border-[#00f2ff]/10 pt-3 mt-4 text-[9px] font-mono text-[#00f2ff]/50 flex justify-between uppercase">
            <span>Flow direction: Top to Bottom [Acoustic Core priority]</span>
            <span className="text-[#00ffcc]">Click nodes to engage terminal testing</span>
          </div>
        </div>

        {/* RIGHT COMPONENT: Node Interactive Controls & Diagnostics */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          
          {/* Active Node Detail Overview */}
          <div className="border border-[#00f2ff]/20 bg-black/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#00f2ff]/15 pb-2 mb-3">
                <span className="text-[11px] font-mono text-[#00f2ff] font-bold uppercase tracking-wider flex items-center space-x-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#00ffcc]" />
                  <span>Node Diagnostics: {activeNode.title}</span>
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 font-mono border ${
                  activeNode.status === "ACTIVE" || activeNode.status === "ONLINE"
                    ? "border-green-500/30 text-green-400 bg-green-500/5"
                    : "border-amber-500/30 text-amber-400 bg-amber-500/5 animate-pulse"
                }`}>
                  {activeNode.status}
                </span>
              </div>

              <p className="text-xs text-gray-300 font-mono leading-relaxed mb-4">
                {activeNode.description}
              </p>

              {/* Node Metrics Grid */}
              <div className="grid grid-cols-3 gap-2.5 mb-4">
                {activeNode.metrics.map((metric, idx) => (
                  <div key={idx} className="bg-black/40 border border-[#00f2ff]/10 p-2 text-center flex flex-col justify-center">
                    <span className="text-[7.5px] font-mono text-gray-500 uppercase tracking-wider block">{metric.label}</span>
                    <span className="text-[10px] font-mono text-[#00f2ff] font-bold block mt-0.5">{metric.value}</span>
                  </div>
                ))}
              </div>

              {/* Node Logs */}
              <div className="border border-[#00f2ff]/10 bg-black/60 p-3.5 font-mono text-[9px] text-gray-400 space-y-1.5">
                <span className="text-[8px] text-gray-500 block uppercase border-b border-[#00f2ff]/5 pb-1 mb-1">Thread State Logs:</span>
                {activeNode.diagnostics.map((line, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <span className="text-[#00f2ff]/40">⊘</span>
                    <p>{line}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ACTIVE ADAPTER OPERATIONAL SIMULATOR */}
          <div className="border border-[#00f2ff]/15 bg-[#02050a]/40 p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#00f2ff]/10 pb-2 mb-3">
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">Synaptic Sandbox Execution</span>
                <span className="text-[9px] font-mono text-[#00f2ff]/50">MAPPED COMPONENT TESTING</span>
              </div>

              {/* Conditional Sandbox UI based on selected node */}
              
              {/* GEMINI SANDBOX */}
              {selectedNode === "gemini" && (
                <div className="space-y-3 font-mono">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Simulate Cognitive Reasoning Query:</p>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g., Query Spotify API status, search Stark stock..."
                      value={synapticPrompt}
                      onChange={(e) => setSynapticPrompt(e.target.value)}
                      className="flex-1 bg-black border border-[#00f2ff]/20 px-3 py-1.5 text-xs text-[#00f2ff] focus:outline-none"
                    />
                    <button
                      onClick={handleSynapticSimulation}
                      disabled={isSimulating}
                      className="px-3 py-1.5 border border-[#00ffcc]/30 bg-[#00ffcc]/10 text-[#00ffcc] text-[10px] hover:bg-[#00ffcc]/20 font-bold transition"
                    >
                      {isSimulating ? "PROCESSING..." : "SIMULATE"}
                    </button>
                  </div>
                  {synapticOutput && (
                    <div className="border border-[#00ffcc]/10 bg-black/40 p-2.5 text-[9.5px] text-[#00ffcc] whitespace-pre-wrap leading-normal">
                      {synapticOutput}
                    </div>
                  )}
                </div>
              )}

              {/* VOICE ENGINE SANDBOX */}
              {selectedNode === "voice" && (
                <div className="space-y-3 font-mono text-xs">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Speech Engine Diagnostic Synthesis:</p>
                  <button
                    onClick={() => speakText("Vocal arrays tested successfully. All auditory synthetic filters operating within nominal parameters, Sir.")}
                    className="w-full py-2 border border-[#00f2ff]/30 text-[#00f2ff] bg-[#00f2ff]/15 hover:bg-[#00f2ff]/25 transition flex items-center justify-center space-x-2 text-[10px]"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>EMIT TEST SYNTH VOICE MESSAGE</span>
                  </button>
                </div>
              )}

              {/* WAKE ENGINE SANDBOX */}
              {selectedNode === "wakeword" && (
                <div className="space-y-3 font-mono">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Acoustic Wake Configuration:</p>
                  <div className="flex items-center justify-between border border-[#00f2ff]/10 bg-black/40 p-2.5">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-gray-500 uppercase">State:</span>
                      <span className="text-xs text-[#00ffcc] font-bold">{wakeDetectorState}</span>
                    </div>
                    <button
                      onClick={() => {
                        setIsWakeWordActive(!isWakeWordActive);
                      }}
                      className={`px-3 py-1 text-[9px] border transition ${
                        isWakeWordActive 
                          ? "border-red-500/40 text-red-400 hover:bg-red-500/10" 
                          : "border-[#00ffcc]/40 text-[#00ffcc] hover:bg-[#00ffcc]/10"
                      }`}
                    >
                      {isWakeWordActive ? "DISENGAGE DECODER" : "ENGAGE DECODER"}
                    </button>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] text-gray-500">
                      <span>THRESHOLD SENSITIVITY:</span>
                      <span>{wakeSensitivity}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="95"
                      step="5"
                      value={wakeSensitivity}
                      onChange={(e) => setWakeSensitivity(parseInt(e.target.value))}
                      className="w-full accent-[#00f2ff] cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* SPOTIFY SANDBOX */}
              {selectedNode === "spotify" && (
                <div className="space-y-3 font-mono text-xs">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Spotify Playback Automation Tester:</p>
                  <div className="border border-[#00f2ff]/10 bg-black/40 p-3.5 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-gray-500">PLAYBACK:</span>
                      <span className={`text-[9px] px-1.5 py-0.5 border ${spotifyStatus === "PLAYING" ? "border-[#00ffcc]/30 text-[#00ffcc] animate-pulse" : "border-gray-800 text-gray-500"}`}>{spotifyStatus}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-gray-500 block uppercase">Currently Streaming:</span>
                      <span className="text-[11px] text-[#00f2ff] font-bold">{spotifyTrack}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSpotifyStatus(spotifyStatus === "PLAYING" ? "READY" : "PLAYING");
                        speakText(spotifyStatus === "PLAYING" ? "Pausing soundtrack, Sir." : "Engaging Stark Ambient audio channel.");
                      }}
                      className="flex-1 py-1.5 border border-[#00f2ff]/20 text-[#00f2ff] hover:bg-[#00f2ff]/10 text-[9px] uppercase font-bold"
                    >
                      {spotifyStatus === "PLAYING" ? "PAUSE MOCK TRACK" : "PLAY MOCK TRACK"}
                    </button>
                    <button
                      onClick={() => {
                        const tracks = ["Starck Industries Ambient Suite #3", "Tony Stark Lab Tech Ambient Mix", "Retro SynthWave Avengers Instrumental", "AC/DC Back in Black - Lab Remix"];
                        const nextTrack = tracks[Math.floor(Math.random() * tracks.length)];
                        setSpotifyTrack(nextTrack);
                        addToast(`Track changed to ${nextTrack}`, "success");
                        speakText(`Track altered to: ${nextTrack}`);
                      }}
                      className="px-2 py-1.5 border border-[#00ffcc]/20 text-[#00ffcc] hover:bg-[#00ffcc]/10 text-[9px] uppercase font-bold"
                    >
                      SKIP TRACK
                    </button>
                  </div>
                </div>
              )}

              {/* GOOGLE SEARCH GROUNDING SANDBOX */}
              {selectedNode === "google" && (
                <form onSubmit={handleGoogleSearch} className="space-y-3 font-mono">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Run Google Search Live Grounding Command:</p>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g., Stark Industries valuation, Malibu weather today..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-black border border-[#00f2ff]/20 px-3 py-1.5 text-xs text-[#00f2ff] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 bg-[#00f2ff] hover:bg-[#00ccff] text-black text-[10px] font-bold uppercase"
                    >
                      SEARCH
                    </button>
                  </div>
                  <div className="border border-[#00f2ff]/10 bg-black/60 p-2.5 text-[9px] text-gray-400 space-y-1 h-24 overflow-y-auto scrollbar-thin">
                    {searchTerminal.map((line, idx) => (
                      <div key={idx} className="flex space-x-1.5">
                        <span className="text-[#00f2ff]">{">"}</span>
                        <p>{line}</p>
                      </div>
                    ))}
                  </div>
                </form>
              )}

              {/* YOUTUBE SEARCH SANDBOX */}
              {selectedNode === "youtube" && (
                <form onSubmit={handleYoutubeSearch} className="space-y-3 font-mono">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Query YouTube Stream Links:</p>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g., Stark Expo, Synthwave chill beat..."
                      value={youtubeQuery}
                      onChange={(e) => setYoutubeQuery(e.target.value)}
                      className="flex-1 bg-black border border-[#00f2ff]/20 px-3 py-1.5 text-xs text-[#00f2ff] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 bg-[#00f2ff] hover:bg-[#00ccff] text-black text-[10px] font-bold uppercase"
                    >
                      QUERY
                    </button>
                  </div>
                  {youtubeResults.length > 0 && (
                    <div className="border border-[#00f2ff]/10 bg-black/50 p-2.5 text-[9px] text-gray-300 space-y-1">
                      {youtubeResults.map((line, idx) => (
                        <div key={idx} className="text-left text-[#00f2ff] underline hover:text-[#00ffcc] cursor-pointer truncate">
                          {line}
                        </div>
                      ))}
                    </div>
                  )}
                </form>
              )}

              {/* NETFLIX SEARCH SANDBOX */}
              {selectedNode === "netflix" && (
                <form onSubmit={handleNetflixSearch} className="space-y-3 font-mono">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Engage Netflix Cinematic Automation Loop:</p>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g., Iron Man 2, Formula 1 Drive to Survive..."
                      value={netflixQuery}
                      onChange={(e) => setNetflixQuery(e.target.value)}
                      className="flex-1 bg-black border border-[#00f2ff]/20 px-3 py-1.5 text-xs text-[#00f2ff] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 bg-[#00f2ff] hover:bg-[#00ccff] text-black text-[10px] font-bold uppercase"
                    >
                      CUE
                    </button>
                  </div>
                  {netflixOutput && (
                    <div className="border border-[#00ffcc]/15 bg-black/50 p-2.5 text-[9px] text-[#00ffcc] leading-relaxed whitespace-pre-wrap">
                      {netflixOutput}
                    </div>
                  )}
                </form>
              )}

              {/* WINDOWS SHELL SANDBOX */}
              {selectedNode === "windows" && (
                <div className="space-y-3 font-mono">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">Windows Shell Keystroke / Script Emulator:</p>
                    <button
                      onClick={executePowerShellDiagnostic}
                      className="px-2.5 py-1 border border-[#00f2ff]/30 text-[#00f2ff] hover:bg-[#00f2ff]/10 text-[9px] font-bold uppercase"
                    >
                      RUN REGISTRY SCAN
                    </button>
                  </div>
                  <div className="border border-[#00f2ff]/10 bg-black/60 p-2.5 text-[9px] text-gray-400 space-y-1 h-24 overflow-y-auto scrollbar-thin">
                    {winAutomationLog.map((line, idx) => (
                      <div key={idx} className="flex space-x-1.5">
                        <span className="text-[#00f2ff]">{">"}</span>
                        <p>{line}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CORE JARVIS OVERVIEW */}
              {selectedNode === "jarvis" && (
                <div className="space-y-3 font-mono text-xs text-gray-300 leading-relaxed">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Orchestrator Operational Status:</p>
                  <p>
                    All active processes are securely routed through AES-256 context encryption tunnels. The multi-threaded pipeline ensures zero audio buffer dropouts during downstream API commands.
                  </p>
                  <button
                    onClick={() => {
                      speakText("J.A.R.V.I.S. operational matrices reporting full integrity. AudioWorklet is listening continuously. Synaptic pipelines optimized.");
                      addToast("Full diagnostic reports published.", "success");
                    }}
                    className="w-full py-1.5 border border-[#00f2ff]/20 text-[#00f2ff] hover:bg-[#00f2ff]/10 text-[9px] uppercase font-bold text-center block mt-2"
                  >
                    RUN SYSTEM INTEGRITY TEST
                  </button>
                </div>
              )}

              {/* MEMORY REPOSITORY SANDBOX */}
              {selectedNode === "memory" && (
                <div className="space-y-3 font-mono text-xs">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider">Context Repository Options:</p>
                  <button
                    onClick={() => {
                      addToast("Purging temporary file session logs...", "info");
                      speakText("Session memory logs successfully cleared, Sir.");
                    }}
                    className="w-full py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 text-[10px] font-bold uppercase"
                  >
                    PURGE CACHE SYSTEM MEMORY
                  </button>
                </div>
              )}

            </div>
          </div>

          {/* SYSTEM HEALTH PANEL */}
          <SystemHealthPanel />

        </div>

      </div>

    </div>
  );
}
