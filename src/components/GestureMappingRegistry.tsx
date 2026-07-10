import React, { useState, useEffect, useRef } from "react";
import { 
  Hand, Sliders, Play, Square, Video, HelpCircle, 
  Check, ShieldAlert, Sparkles, AlertCircle, RefreshCw,
  Volume2, VolumeX, Radio, Power, Trash2
} from "lucide-react";

export type GestureType = "THUMBS_UP" | "THUMBS_DOWN" | "PALM" | "FIST" | "PEACE";

export type ActionType = 
  | "CONFIRM_DESTRUCTIVE" 
  | "INTERRUPT_SPEECH" 
  | "START_VOICE_STREAM" 
  | "MUTE_UNMUTE" 
  | "SYSTEM_SCAN" 
  | "DISMISS_ALERTS" 
  | "NONE";

export interface GestureMap {
  THUMBS_UP: ActionType;
  THUMBS_DOWN: ActionType;
  PALM: ActionType;
  FIST: ActionType;
  PEACE: ActionType;
}

interface GestureMappingRegistryProps {
  isCameraActive: boolean;
  videoElementRef: React.RefObject<HTMLVideoElement | null>;
  onTriggerCommand: (action: ActionType) => void;
  isDestructivePending: boolean;
  onConfirmDestructiveAction: () => void;
  onCancelDestructiveAction: () => void;
  addToast: (msg: string, type: "success" | "info" | "warning") => void;
  speakText: (text: string) => void;
  logSystem: (msg: string) => void;
}

const DEFAULT_MAPS: GestureMap = {
  THUMBS_UP: "CONFIRM_DESTRUCTIVE",
  THUMBS_DOWN: "MUTE_UNMUTE",
  PALM: "INTERRUPT_SPEECH",
  FIST: "DISMISS_ALERTS",
  PEACE: "SYSTEM_SCAN"
};

export const GestureMappingRegistry: React.FC<GestureMappingRegistryProps> = ({
  isCameraActive,
  videoElementRef,
  onTriggerCommand,
  isDestructivePending,
  onConfirmDestructiveAction,
  onCancelDestructiveAction,
  addToast,
  speakText,
  logSystem
}) => {
  const [mappings, setMappings] = useState<GestureMap>(DEFAULT_MAPS);
  const [isLiveScanning, setIsLiveScanning] = useState<boolean>(false);
  const [scanInterval, setScanInterval] = useState<number>(3); // seconds
  const [lastDetected, setLastDetected] = useState<{
    gesture: string;
    confidence: number;
    timestamp: string;
    description: string;
  } | null>(null);
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);
  
  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem("jarvis_gesture_map");
    if (saved) {
      try {
        setMappings(JSON.parse(saved));
      } catch (e) {
        console.warn("Failed to parse custom gesture map, falling back to default.", e);
      }
    }
  }, []);

  // Save to local storage
  const handleSaveMap = (newMaps: GestureMap) => {
    setMappings(newMaps);
    localStorage.setItem("jarvis_gesture_map", JSON.stringify(newMaps));
    addToast("Neural Gesture mappings compiled and committed.", "success");
    speakText("Manual gestures catalog updated in local neural core.");
  };

  const handleUpdateSingleMap = (gesture: GestureType, action: ActionType) => {
    const updated = { ...mappings, [gesture]: action };
    handleSaveMap(updated);
  };

  // Perform a single frame capture and post to /api/gesture
  const performSingleGestureScan = async () => {
    if (!videoElementRef.current || !isCameraActive) {
      addToast("Sensor offline. Please engage visual webcam stream first.", "warning");
      return;
    }

    if (!hiddenCanvasRef.current) {
      hiddenCanvasRef.current = document.createElement("canvas");
    }

    const video = videoElementRef.current;
    const canvas = hiddenCanvasRef.current;
    
    // Set appropriate capture dimensions
    canvas.width = 320;
    canvas.height = 240;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      setIsApiLoading(true);
      // Draw frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL("image/jpeg", 0.85);

      const res = await fetch("/api/gesture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 })
      });

      if (!res.ok) throw new Error("Gateway uplink communication failed");
      const data = await res.json();

      if (data && data.gesture) {
        const detectedGesture = data.gesture as GestureType | "NONE";
        const confidence = data.confidence || 0;
        const description = data.description || "No description compiled.";

        setLastDetected({
          gesture: detectedGesture,
          confidence,
          timestamp: new Date().toLocaleTimeString(),
          description
        });

        logSystem(`Sensory scan complete. Detected: ${detectedGesture} (${Math.round(confidence * 100)}%)`);

        // Check if confidence is above threshold
        if (detectedGesture !== "NONE" && confidence >= 0.65) {
          const mappedAction = mappings[detectedGesture];
          if (mappedAction && mappedAction !== "NONE") {
            addToast(`Neural Match: ${detectedGesture} => ${mappedAction}`, "success");
            speakText(`Gesture recognized, Sir. Activating ${mappedAction.replace("_", " ")}.`);
            
            // Execute the action
            if (mappedAction === "CONFIRM_DESTRUCTIVE" && isDestructivePending) {
              onConfirmDestructiveAction();
            } else {
              onTriggerCommand(mappedAction);
            }
          } else {
            addToast(`Recognized ${detectedGesture} (No command mapped)`, "info");
          }
        }
      }
    } catch (err: any) {
      console.error("Gesture analysis failure:", err);
      logSystem("Gesture diagnostic framework experienced a capture fault.");
    } finally {
      setIsApiLoading(false);
    }
  };

  // Background scanner loop
  useEffect(() => {
    if (isLiveScanning && isCameraActive) {
      logSystem("Background visual gesture scanner online.");
      timerRef.current = setInterval(() => {
        performSingleGestureScan();
      }, scanInterval * 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        logSystem("Background visual gesture scanner deactivated.");
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isLiveScanning, isCameraActive, scanInterval, mappings, isDestructivePending]);

  // Handle direct command simulations
  const simulateGestureTrigger = (gesture: GestureType) => {
    const mappedAction = mappings[gesture];
    addToast(`[SIMULATED] Manual Gesture: ${gesture}`, "info");
    logSystem(`User injected simulated neural gesture: ${gesture}`);
    
    if (mappedAction && mappedAction !== "NONE") {
      addToast(`Action Engaged: ${mappedAction}`, "success");
      speakText(`Simulated ${gesture.replace("_", " ")} trigger. Executing ${mappedAction.replace("_", " ")}.`);
      
      if (mappedAction === "CONFIRM_DESTRUCTIVE" && isDestructivePending) {
        onConfirmDestructiveAction();
      } else {
        onTriggerCommand(mappedAction);
      }
    } else {
      addToast(`Gesture ${gesture} is not linked to any command.`, "warning");
    }
  };

  const gestureLabel = (g: GestureType) => {
    switch(g) {
      case "THUMBS_UP": return "👍 Thumbs Up";
      case "THUMBS_DOWN": return "👎 Thumbs Down";
      case "PALM": return "✋ Open Palm / Stop";
      case "FIST": return "✊ Closed Fist";
      case "PEACE": return "✌️ Peace / V-Sign";
    }
  };

  const actionLabel = (a: ActionType) => {
    switch(a) {
      case "CONFIRM_DESTRUCTIVE": return "🛡️ Confirm Destructive Action / Purge Logs";
      case "INTERRUPT_SPEECH": return "🔇 Interrupt Vocal Speech Response";
      case "START_VOICE_STREAM": return "🎙️ Trigger Voice Command stream";
      case "MUTE_UNMUTE": return "🔊 Toggle Vocal Sound Array Mute";
      case "SYSTEM_SCAN": return "👁️ Trigger Sensory Core Diagnostic Scan";
      case "DISMISS_ALERTS": return "🔔 Dismiss Active HUD System Toasts";
      case "NONE": return "🚫 Disable Mapping (Unlinked)";
    }
  };

  return (
    <div className="border border-[#00f2ff]/20 bg-black/40 p-5 space-y-6 font-mono text-xs">
      
      {/* HUD Header */}
      <div className="border-b border-[#00f2ff]/10 pb-3 flex items-center justify-between">
        <h4 className="text-[#00f2ff] font-bold uppercase tracking-[0.15em] flex items-center space-x-2">
          <Hand className="w-4 h-4 text-[#00f2ff] animate-pulse" />
          <span>Manual Sensory Gesture Map Network</span>
        </h4>
        <span className="text-[9px] text-[#00f2ff]/50 px-2 py-0.5 border border-[#00f2ff]/20 bg-[#00f2ff]/5 font-mono">
          SUITE: VISION_V3
        </span>
      </div>

      {/* Dynamic Instruction */}
      <p className="text-gray-400 text-[11px] leading-relaxed">
        Establish manual gesture protocols to trigger rapid mechanical shortcuts. Point your hand clearly at the webcam sensor in suitable lighting.
      </p>

      {/* DESTRUCTIVE ACTION ALERT OVERLAY IF ACTIVE */}
      {isDestructivePending && (
        <div className="border border-red-500 bg-red-950/30 p-4 space-y-3 animate-pulse relative">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-red-400 font-bold tracking-wider uppercase text-[11px]">PENDING AUTHORIZATION SIGNAL</span>
              <p className="text-gray-300 text-[10px]">
                JARVIS has received a purge request. Please show the mapped gesture to confirm or use the buttons below.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 items-center justify-between pt-2 border-t border-red-500/10">
            <div className="flex space-x-2">
              <span className="text-xs text-gray-400">Required Gesture:</span>
              <span className="text-xs text-[#00ffcc] font-bold uppercase">
                {gestureLabel(
                  (Object.keys(mappings) as GestureType[]).find(k => mappings[k] === "CONFIRM_DESTRUCTIVE") || "THUMBS_UP"
                )}
              </span>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onCancelDestructiveAction}
                className="px-3 py-1 bg-gray-800 text-gray-300 hover:bg-gray-700 transition font-mono text-[9px] uppercase font-bold"
              >
                Cancel Purge
              </button>
              <button
                onClick={onConfirmDestructiveAction}
                className="px-3 py-1 bg-red-500 text-black hover:bg-red-400 transition font-mono text-[9px] uppercase font-bold"
              >
                Bypass & Purge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mappings Matrix Configurator */}
      <div className="space-y-3">
        <span className="text-[#00f2ff]/70 font-bold uppercase tracking-wider text-[10px]">Neural Mappings Matrix</span>
        <div className="border border-[#00f2ff]/10 divide-y divide-[#00f2ff]/10">
          {(["THUMBS_UP", "THUMBS_DOWN", "PALM", "FIST", "PEACE"] as GestureType[]).map((gesture) => {
            const mappedAction = mappings[gesture];
            return (
              <div key={gesture} className="p-3 sm:flex items-center justify-between gap-4 bg-black/25 hover:bg-[#00f2ff]/5 transition">
                <div className="flex items-center space-x-3 pb-2 sm:pb-0">
                  <span className="text-sm font-bold">{gestureLabel(gesture)}</span>
                </div>
                
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <select
                    value={mappedAction}
                    onChange={(e) => handleUpdateSingleMap(gesture, e.target.value as ActionType)}
                    className="flex-1 sm:w-64 bg-black/60 border border-[#00f2ff]/30 text-[#00f2ff] px-2 py-1.5 focus:outline-none focus:border-[#00f2ff] font-mono text-[11px] h-8"
                  >
                    {(["CONFIRM_DESTRUCTIVE", "INTERRUPT_SPEECH", "START_VOICE_STREAM", "MUTE_UNMUTE", "SYSTEM_SCAN", "DISMISS_ALERTS", "NONE"] as ActionType[]).map((action) => (
                      <option key={action} value={action} className="bg-black text-[#00f2ff]">
                        {actionLabel(action)}
                      </option>
                    ))}
                  </select>

                  {/* Manual Simulation Button */}
                  <button
                    onClick={() => simulateGestureTrigger(gesture)}
                    title="Simulate recognition of this gesture"
                    className="p-1.5 border border-[#00f2ff]/20 text-[#00f2ff]/70 hover:border-[#00f2ff] hover:text-[#00f2ff] bg-black/40 transition flex items-center justify-center h-8 w-8"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Video Sensory Hub */}
      <div className="border border-[#00f2ff]/15 bg-black/60 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-[#00f2ff]">
            <Video className="w-4 h-4" />
            <span className="font-bold uppercase tracking-wider text-[10px]">Webcam Sensory Capture & Test Chamber</span>
          </div>
          {isCameraActive ? (
            <span className="text-[9px] font-mono text-[#00ffcc] uppercase animate-pulse flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-[#00ffcc] rounded-full" />
              <span>Camera Feed Linked</span>
            </span>
          ) : (
            <span className="text-[9px] font-mono text-red-400 uppercase flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
              <span>Sensor Offline</span>
            </span>
          )}
        </div>

        {/* Real-time Recognition controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Loop controls */}
          <div className="space-y-3 border-r border-[#00f2ff]/10 pr-0 md:pr-4">
            <div className="flex flex-col space-y-1">
              <span className="text-gray-400 text-[10px] uppercase">Active Recognition Loop</span>
              <p className="text-[9px] text-gray-500">Periodically grabs frame from active camera stream and runs cloud classification.</p>
            </div>

            <div className="flex space-x-2">
              <button
                type="button"
                disabled={!isCameraActive}
                onClick={() => {
                  setIsLiveScanning(!isLiveScanning);
                  addToast(
                    !isLiveScanning 
                      ? "Webcam scanner interval initiated." 
                      : "Webcam scanner suspended.", 
                    "info"
                  );
                }}
                className={`flex-1 py-1.5 border rounded-none font-bold uppercase text-[9px] tracking-wider transition flex items-center justify-center space-x-1.5 ${
                  isLiveScanning
                    ? "border-[#00ffcc]/40 bg-[#00ffcc]/10 text-[#00ffcc]"
                    : "border-[#00f2ff]/20 hover:bg-[#00f2ff]/5 text-gray-400 disabled:opacity-40"
                }`}
              >
                {isLiveScanning ? (
                  <>
                    <Square className="w-3 h-3 text-[#00ffcc]" />
                    <span>SUSPEND RECOGNIZER</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-3 h-3 text-gray-400 animate-pulse" />
                    <span>ENGAGE LIVE SCANNER</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!isCameraActive || isApiLoading}
                onClick={performSingleGestureScan}
                className="px-3 py-1.5 border border-[#00f2ff]/40 bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 text-[#00f2ff] font-bold uppercase text-[9px] tracking-wider transition disabled:opacity-40 flex items-center justify-center"
              >
                {isApiLoading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <span>SCAN NOW</span>}
              </button>
            </div>

            {/* Interval slider */}
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[9px] text-gray-400">
                <span>Scan Interval:</span>
                <span className="text-[#00f2ff] font-bold">{scanInterval}s</span>
              </div>
              <input
                type="range"
                min="2"
                max="10"
                step="1"
                disabled={!isCameraActive}
                value={scanInterval}
                onChange={(e) => setScanInterval(parseInt(e.target.value))}
                className="w-full accent-[#00f2ff] cursor-pointer disabled:opacity-30"
              />
            </div>
          </div>

          {/* Diagnostic telemetry report output */}
          <div className="flex flex-col justify-between bg-black/40 border border-[#00f2ff]/10 p-3 min-h-[90px] relative">
            <span className="text-[#00f2ff]/50 text-[8px] uppercase absolute top-1 right-2">Uplink Telemetry</span>
            
            {lastDetected ? (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-gray-400">Detected:</span>
                  <span className="text-[#00ffcc] font-bold uppercase">{lastDetected.gesture}</span>
                </div>
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-gray-400">Confidence:</span>
                  <span className="text-[#00f2ff] font-bold">{Math.round(lastDetected.confidence * 100)}%</span>
                </div>
                <p className="text-[9px] text-gray-300 leading-normal border-t border-[#00f2ff]/10 pt-1">
                  {lastDetected.description}
                </p>
                <div className="text-[7px] text-gray-500 text-right uppercase">
                  TIMETICK: {lastDetected.timestamp}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 py-3 text-center space-y-1">
                <AlertCircle className="w-4 h-4 text-gray-600" />
                <span className="text-[9px] uppercase tracking-wider">No recognition cycles logged yet.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
