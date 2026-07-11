import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Activity, Layers, Disc } from "lucide-react";

interface AcousticVisualizerProps {
  aiStatus: "STANDBY" | "LISTENING" | "USER_SPEAKING" | "THINKING" | "SPEAKING";
}

type VisualizerMode = "BARS" | "WAVEFORM" | "CIRCULAR";

export const AcousticVisualizer: React.FC<AcousticVisualizerProps> = ({ aiStatus }) => {
  const [visualMode, setVisualMode] = useState<VisualizerMode>("BARS");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Audio state refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Active micro-microphone pipeline setup
  useEffect(() => {
    if (aiStatus === "LISTENING" || aiStatus === "USER_SPEAKING") {
      setupRealAudio();
    } else {
      cleanupRealAudio();
    }

    return () => {
      cleanupRealAudio();
    };
  }, [aiStatus]);

  const setupRealAudio = async () => {
    try {
      cleanupRealAudio();
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
    } catch (err) {
      console.warn("AcousticVisualizer mic capture skipped (falling back to dynamic simulation):", err);
    }
  };

  const cleanupRealAudio = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  };

  // Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set precise canvas resolution matching screen size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resizeCanvas();

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(canvas);

    // Simulated Speech cadence parameters
    let speechPhase = 0;
    let idlePhase = 0;
    let synapticSeed = 0;

    const render = () => {
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // Clear with dark, transparent overlay for glowing trails
      ctx.fillStyle = "rgba(2, 5, 10, 0.25)";
      ctx.fillRect(0, 0, width, height);

      // Collect data from analyzer or generate high-fidelity simulations
      const bufferLength = analyserRef.current ? analyserRef.current.frequencyBinCount : 128;
      const dataArray = new Uint8Array(bufferLength);

      if (analyserRef.current && (aiStatus === "LISTENING" || aiStatus === "USER_SPEAKING")) {
        analyserRef.current.getByteFrequencyData(dataArray);
      } else {
        // Fallbacks with physical motion modeling
        if (aiStatus === "LISTENING") {
          // Mic active but no speech yet - generate low-frequency, calm radar fluctuations
          for (let i = 0; i < bufferLength; i++) {
            const noise = Math.sin(i * 0.08 + idlePhase * 1.5) * Math.cos(i * 0.04 + idlePhase * 0.8);
            dataArray[i] = Math.max(10, (0.2 + noise * 0.1) * 255 + Math.random() * 5);
          }
        } else if (aiStatus === "USER_SPEAKING") {
          // Active user speaking simulation - dynamic, high-amplitude formants and jittery speech spikes
          speechPhase += 0.15;
          const voiceIntensity = 0.5 + 0.5 * Math.abs(Math.sin(speechPhase * 0.8) * Math.cos(speechPhase * 0.35));
          for (let i = 0; i < bufferLength; i++) {
            const formant1 = Math.exp(-Math.pow(i - 15, 2) / 60);
            const formant2 = Math.exp(-Math.pow(i - 40, 2) / 100);
            const formant3 = Math.exp(-Math.pow(i - 80, 2) / 120);
            const baseWave = Math.sin(i * 0.25 + speechPhase * 5) * 0.6 + 0.4;
            dataArray[i] = Math.min(255, (formant1 * 0.9 + formant2 * 0.7 + formant3 * 0.4 + baseWave * 0.3) * voiceIntensity * 240 + Math.random() * 35);
          }
        } else if (aiStatus === "SPEAKING") {
          // JARVIS speaking simulation - rapid voice cadences and pauses
          speechPhase += 0.08;
          const voiceIntensity = Math.abs(Math.sin(speechPhase * 0.6) * Math.cos(speechPhase * 0.2));
          const isPaused = Math.sin(speechPhase * 0.1) < -0.65; // Simulated breathing or punctuation pause

          for (let i = 0; i < bufferLength; i++) {
            if (isPaused) {
              dataArray[i] = Math.max(10, Math.sin(i * 0.2 + speechPhase) * 15 + Math.random() * 8);
            } else {
              // Create vocal formant spikes
              const formant1 = Math.exp(-Math.pow(i - 20, 2) / 100);
              const formant2 = Math.exp(-Math.pow(i - 50, 2) / 150);
              const baseWave = Math.sin(i * 0.1 + speechPhase * 4) * 0.5 + 0.5;
              dataArray[i] = Math.min(255, (formant1 * 0.8 + formant2 * 0.5 + baseWave * 0.2) * voiceIntensity * 230 + Math.random() * 25);
            }
          }
        } else if (aiStatus === "THINKING") {
          // AI Synaptic Thinking - lightning sweeps, scanning waves
          synapticSeed += 0.12;
          const sweepX = (Math.sin(synapticSeed * 0.5) + 1) / 2 * bufferLength;

          for (let i = 0; i < bufferLength; i++) {
            const sweepDist = Math.abs(i - sweepX);
            const sweepIntensity = Math.exp(-Math.pow(sweepDist, 2) / 25);
            const highFreqGrid = Math.sin(i * 0.8) > 0.5 ? 80 : 20;
            dataArray[i] = Math.min(255, sweepIntensity * 190 + highFreqGrid + Math.random() * 15);
          }
        } else {
          // STANDBY: Calm ambient quantum humming
          idlePhase += 0.015;
          for (let i = 0; i < bufferLength; i++) {
            const wave = Math.sin(i * 0.08 + idlePhase) * Math.cos(i * 0.04 - idlePhase * 0.5);
            dataArray[i] = Math.max(10, (0.15 + wave * 0.1) * 255);
          }
        }
      }

      // Render Styles
      if (visualMode === "BARS") {
        renderBars(ctx, dataArray, bufferLength, width, height);
      } else if (visualMode === "CIRCULAR") {
        renderCircular(ctx, dataArray, bufferLength, width, height);
      } else {
        renderWaveform(ctx, dataArray, bufferLength, width, height);
      }

      // Render high-tech boundary details overlay
      renderHUDOverlays(ctx, width, height);

      // Tick global speeds
      idlePhase += 0.02;

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      resizeObserver.disconnect();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [visualMode, aiStatus]);

  const renderBars = (
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    bufferLength: number,
    width: number,
    height: number
  ) => {
    const totalBars = Math.min(bufferLength, 55);
    const spacing = 4;
    const barWidth = (width - (totalBars - 1) * spacing) / totalBars;

    for (let i = 0; i < totalBars; i++) {
      // Mirror spectrum for advanced cinematic layout
      const dataIndex = i < totalBars / 2 ? (totalBars / 2 - i) * 2 : (i - totalBars / 2) * 2;
      const value = dataArray[dataIndex % bufferLength];
      const percent = value / 255;
      const barHeight = Math.max(3, percent * (height - 18));

      // Dynamic glowing colors based on state
      let mainColor = "rgba(0, 242, 255, 0.85)";
      let glowColor = "rgba(0, 242, 255, 0.3)";
      if (aiStatus === "LISTENING") {
        mainColor = "rgba(239, 68, 68, 0.9)";
        glowColor = "rgba(239, 68, 68, 0.35)";
      } else if (aiStatus === "USER_SPEAKING") {
        mainColor = "rgba(249, 115, 22, 0.95)";
        glowColor = "rgba(249, 115, 22, 0.4)";
      } else if (aiStatus === "SPEAKING") {
        mainColor = "rgba(0, 255, 204, 0.9)";
        glowColor = "rgba(0, 255, 204, 0.35)";
      } else if (aiStatus === "THINKING") {
        mainColor = "rgba(168, 85, 247, 0.85)";
        glowColor = "rgba(168, 85, 247, 0.3)";
      }

      const x = i * (barWidth + spacing);
      const y = height - barHeight - 4;

      // Draw subtle glow shadow
      ctx.shadowBlur = 10;
      ctx.shadowColor = glowColor;

      // Draw high-tech multi-segmented bars
      const segmentCount = Math.max(2, Math.floor(barHeight / 4));
      const segmentHeight = barHeight / segmentCount;

      for (let s = 0; s < segmentCount; s++) {
        const segY = y + s * segmentHeight;
        const opacityMultiplier = 0.4 + (s / segmentCount) * 0.6;
        ctx.fillStyle = mainColor.replace(/[\d.]+\)$/, `${opacityMultiplier})`);
        
        // Render stylized pill / block
        ctx.fillRect(x, segY, barWidth, segmentHeight - 1.2);
      }

      ctx.shadowBlur = 0; // Reset
    }
  };

  const renderWaveform = (
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    bufferLength: number,
    width: number,
    height: number
  ) => {
    ctx.lineWidth = 1.8;
    
    // Choose neon themes based on system status
    let themeColor = "#00f2ff";
    if (aiStatus === "LISTENING") themeColor = "#ef4444";
    else if (aiStatus === "USER_SPEAKING") themeColor = "#f97316";
    else if (aiStatus === "SPEAKING") themeColor = "#00ffcc";
    else if (aiStatus === "THINKING") themeColor = "#a855f7";

    // Draw secondary background guide wave
    ctx.beginPath();
    ctx.strokeStyle = `${themeColor}15`;
    ctx.moveTo(0, height / 2);
    for (let i = 0; i < width; i += 5) {
      const value = dataArray[Math.floor((i / width) * bufferLength)] || 10;
      const amplitude = (value / 255) * (height / 3);
      const y = height / 2 + Math.sin(i * 0.08) * amplitude * 0.6;
      ctx.lineTo(i, y);
    }
    ctx.stroke();

    // Draw primary high-intensity vector wave
    ctx.shadowBlur = 12;
    ctx.shadowColor = `${themeColor}50`;
    ctx.strokeStyle = themeColor;
    ctx.beginPath();
    
    ctx.moveTo(0, height / 2);
    for (let i = 0; i < width; i++) {
      const dataIdx = Math.floor((i / width) * bufferLength);
      const value = dataArray[dataIdx];
      const percent = value / 255;
      
      // Mirror sine factor so wave converges elegantly at boundaries
      const boundaryFactor = Math.sin((i / width) * Math.PI);
      const amplitude = percent * (height / 2.2) * boundaryFactor;
      
      const waveShift = Math.sin(i * 0.04) * amplitude;
      const y = height / 2 + waveShift;
      
      if (i === 0) ctx.moveTo(i, y);
      else ctx.lineTo(i, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  const renderCircular = (
    ctx: CanvasRenderingContext2D,
    dataArray: Uint8Array,
    bufferLength: number,
    width: number,
    height: number
  ) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const baseRadius = Math.min(width, height) * 0.32;

    let themeColor = "#00f2ff";
    if (aiStatus === "LISTENING") themeColor = "#ef4444";
    else if (aiStatus === "USER_SPEAKING") themeColor = "#f97316";
    else if (aiStatus === "SPEAKING") themeColor = "#00ffcc";
    else if (aiStatus === "THINKING") themeColor = "#a855f7";

    // Radial background radar circles
    ctx.strokeStyle = `${themeColor}12`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(centerX, centerY, baseRadius * 0.6, 0, Math.PI * 2);
    ctx.stroke();

    // Draw oscilloscopic radar points
    ctx.lineWidth = 2;
    ctx.strokeStyle = themeColor;
    ctx.shadowBlur = 10;
    ctx.shadowColor = `${themeColor}40`;
    ctx.beginPath();

    const points = Math.min(bufferLength, 80);
    for (let i = 0; i <= points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const value = dataArray[i % bufferLength] || 10;
      const percent = value / 255;
      const offset = percent * (baseRadius * 0.85);
      const radius = baseRadius + offset;

      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Small rotating inner radar sweeping arm
    const time = Date.now() * 0.0035;
    ctx.beginPath();
    ctx.strokeStyle = `${themeColor}25`;
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + Math.cos(time) * (baseRadius * 1.5),
      centerY + Math.sin(time) * (baseRadius * 1.5)
    );
    ctx.stroke();

    ctx.shadowBlur = 0;
  };

  const renderHUDOverlays = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Hologram corner tick marks
    ctx.strokeStyle = "rgba(0, 242, 255, 0.25)";
    ctx.lineWidth = 1;
    
    // Top-Left
    ctx.beginPath();
    ctx.moveTo(4, 10); ctx.lineTo(4, 4); ctx.lineTo(10, 4);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(width - 4, height - 10); ctx.lineTo(width - 4, height - 4); ctx.lineTo(width - 10, height - 4);
    ctx.stroke();

    // Small HUD digital labels in corners
    ctx.fillStyle = "rgba(0, 242, 255, 0.4)";
    ctx.font = "7px monospace";
    ctx.fillText("DECIBEL GAIN: DYN", 12, 10);
    ctx.fillText("SYS.FREQ: 142.8HZ", width - 90, 10);
    
    // Grid reference values on bottom left
    ctx.fillText("00:44:A2", 12, height - 8);
  };

  return (
    <div className="border border-[#00f2ff]/15 bg-black/40 backdrop-blur-sm p-3 relative flex flex-col space-y-2">
      {/* Header and Controls */}
      <div className="flex items-center justify-between text-[10px] font-mono select-none">
        <div className="flex items-center space-x-1.5 text-[#00f2ff]">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <span className="font-bold uppercase tracking-[0.12em]">Acoustic Frequency Array</span>
        </div>
        
        {/* Toggle Mode buttons */}
        <div className="flex space-x-1 border border-[#00f2ff]/20 p-0.5 bg-black/60">
          {(["BARS", "WAVEFORM", "CIRCULAR"] as VisualizerMode[]).map((mode) => {
            const isActive = visualMode === mode;
            return (
              <button
                key={mode}
                onClick={() => setVisualMode(mode)}
                className={`px-2 py-0.5 text-[8px] uppercase tracking-wider font-bold transition-all ${
                  isActive
                    ? "bg-[#00f2ff]/15 border border-[#00f2ff]/30 text-[#00f2ff]"
                    : "text-gray-500 hover:text-gray-300"
                }`}
                title={`Switch to ${mode} visual HUD`}
              >
                {mode === "BARS" && <Layers className="w-2.5 h-2.5 inline" />}
                {mode === "WAVEFORM" && <Sparkles className="w-2.5 h-2.5 inline" />}
                {mode === "CIRCULAR" && <Disc className="w-2.5 h-2.5 inline" />}
                <span className="ml-1 hidden sm:inline">{mode}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actual Rendering Canvas */}
      <div className="relative h-20 w-full bg-black/25 overflow-hidden border border-[#00f2ff]/10">
        <canvas ref={canvasRef} className="w-full h-full block" />
        
        {/* Hologram aesthetic scanlines */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px]" />
      </div>
    </div>
  );
};
