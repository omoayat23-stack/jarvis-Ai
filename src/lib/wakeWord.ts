// Background low-power Wake Word detection using AudioWorklet

export interface WakeWordConfig {
  thresholdHigh: number;
  thresholdLow: number;
}

export type WakeWordState = "OFF" | "STANDBY" | "HEY_DETECTED" | "GAP_DETECTED" | "JARVIS_DETECTED";

export interface WakeWordCallbacks {
  onTrigger: () => void;
  onEnergy: (rms: number) => void;
  onLog: (msg: string) => void;
  onStateChange: (state: WakeWordState) => void;
  onError: (err: any) => void;
}

export class WakeWordDetector {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private callbacks: WakeWordCallbacks;
  private isListening = false;
  private config: WakeWordConfig = {
    thresholdHigh: 0.035,
    thresholdLow: 0.012,
  };

  constructor(callbacks: WakeWordCallbacks) {
    this.callbacks = callbacks;
  }

  // Generate dynamic AudioWorklet code to bypass Vite file-loading limitations
  private getWorkletCode(): string {
    return `
      class WakeWordProcessor extends AudioWorkletProcessor {
        constructor() {
          super();
          this.state = 0; // 0: IDLE, 1: HEY_ACTIVE, 2: GAP_ACTIVE, 3: JARVIS_ACTIVE
          this.stateTimer = 0;
          this.silenceTimer = 0;
          this.visualThrottle = 0;
          
          this.thresholdHigh = 0.035;
          this.thresholdLow = 0.012;

          this.port.onmessage = (e) => {
            if (e.data && e.data.type === 'configure') {
              if (e.data.thresholdHigh !== undefined) this.thresholdHigh = e.data.thresholdHigh;
              if (e.data.thresholdLow !== undefined) this.thresholdLow = e.data.thresholdLow;
            }
          };
        }

        process(inputs, outputs, parameters) {
          const input = inputs[0];
          if (!input || !input[0]) return true;

          const channelData = input[0];
          const length = channelData.length;

          // Calculate Root Mean Square energy
          let sum = 0;
          for (let i = 0; i < length; i++) {
            sum += channelData[i] * channelData[i];
          }
          const rms = Math.sqrt(sum / length);

          // Throttled real-time visual telemetry feedback
          this.visualThrottle++;
          if (this.visualThrottle >= 8) {
            this.port.postMessage({ type: 'rms', rms });
            this.visualThrottle = 0;
          }

          // Frame timing based on typical Web Audio sample rate (e.g. 48000 Hz, 128 block size)
          // block duration is ~2.66ms at 48kHz
          const blockDuration = length / sampleRate;

          // Cadence Matching State Machine for "Hey Jarvis"
          if (this.state === 0) {
            if (rms > this.thresholdHigh) {
              this.state = 1;
              this.stateTimer = 0;
              this.port.postMessage({ type: 'state', state: 'HEY_DETECTED' });
              this.port.postMessage({ type: 'log', message: 'Detecting first energy peak ("Hey")...' });
            }
          } else if (this.state === 1) {
            this.stateTimer += blockDuration;
            if (rms < this.thresholdLow) {
              // "Hey" sound ended. Must be 70ms to 450ms long to filter out ambient transient noises
              if (this.stateTimer >= 0.07 && this.stateTimer <= 0.45) {
                this.state = 2;
                this.silenceTimer = 0;
                this.port.postMessage({ type: 'state', state: 'GAP_DETECTED' });
                this.port.postMessage({ type: 'log', message: 'Syllable 1 ("Hey") validated. Waiting for vocal gap...' });
              } else {
                this.state = 0;
                this.port.postMessage({ type: 'state', state: 'STANDBY' });
              }
            } else if (this.stateTimer > 0.55) {
              // Sound too long, reset
              this.state = 0;
              this.port.postMessage({ type: 'state', state: 'STANDBY' });
            }
          } else if (this.state === 2) {
            this.silenceTimer += blockDuration;
            if (rms > this.thresholdHigh) {
              // Syllable 2 ("Jarvis") started. The gap between syllables must be 40ms to 400ms
              if (this.silenceTimer >= 0.04 && this.silenceTimer <= 0.4) {
                this.state = 3;
                this.stateTimer = 0;
                this.port.postMessage({ type: 'state', state: 'JARVIS_DETECTED' });
                this.port.postMessage({ type: 'log', message: 'Vocal gap validated. Detecting second peak ("Jarvis")...' });
              } else {
                // If gap is invalid, treat this as a potential new "Hey" trigger
                this.state = 1;
                this.stateTimer = 0;
                this.port.postMessage({ type: 'state', state: 'HEY_DETECTED' });
              }
            } else if (this.silenceTimer > 0.45) {
              // Gap too long, reset to standby
              this.state = 0;
              this.port.postMessage({ type: 'state', state: 'STANDBY' });
            }
          } else if (this.state === 3) {
            this.stateTimer += blockDuration;
            if (rms < this.thresholdLow) {
              // "Jarvis" sound ended. Must be 150ms to 800ms long
              if (this.stateTimer >= 0.15 && this.stateTimer <= 0.8) {
                this.port.postMessage({ type: 'trigger' });
                this.port.postMessage({ type: 'log', message: 'Syllable 2 ("Jarvis") validated.' });
              }
              this.state = 0;
              this.port.postMessage({ type: 'state', state: 'STANDBY' });
            } else if (this.stateTimer > 0.9) {
              // Sound too long, reset
              this.state = 0;
              this.port.postMessage({ type: 'state', state: 'STANDBY' });
            }
          }

          return true;
        }
      }
      registerProcessor('wake-word-processor', WakeWordProcessor);
    `;
  }

  public async start(): Promise<void> {
    if (this.isListening) return;

    try {
      this.callbacks.onLog("Initializing lower-power background Acoustic Wake Worklet stream...");
      this.callbacks.onStateChange("STANDBY");

      // Obtain microphone stream
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Initialize AudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtx({ latencyHint: "interactive" });

      // Build worklet from dynamic blob URL
      const workletBlob = new Blob([this.getWorkletCode()], { type: "application/javascript" });
      const workletUrl = URL.createObjectURL(workletBlob);

      await this.audioContext.audioWorklet.addModule(workletUrl);
      URL.revokeObjectURL(workletUrl); // Free memory allocation

      if (!this.isListening) {
        // Safe check if stopped during async loading
        this.cleanup();
        return;
      }

      const sourceNode = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.workletNode = new AudioWorkletNode(this.audioContext, "wake-word-processor");

      // Listen to worklet processor messages
      this.workletNode.port.onmessage = (e) => {
        if (!this.isListening) return;

        const data = e.data;
        if (data.type === "rms") {
          this.callbacks.onEnergy(data.rms);
        } else if (data.type === "state") {
          this.callbacks.onStateChange(data.state as WakeWordState);
        } else if (data.type === "log") {
          this.callbacks.onLog(`[Worklet Thread]: ${data.message}`);
        } else if (data.type === "trigger") {
          this.callbacks.onLog("🚀 [Acoustic Wake Core]: Hey Jarvis match confirmed! Dispatching core event.");
          this.callbacks.onTrigger();
        }
      };

      // Push initial configuration settings
      this.workletNode.port.postMessage({
        type: "configure",
        thresholdHigh: this.config.thresholdHigh,
        thresholdLow: this.config.thresholdLow,
      });

      // Connect graph
      sourceNode.connect(this.workletNode);
      
      this.isListening = true;
      this.callbacks.onLog("Background low-power AudioWorklet is now actively scanning acoustic environment.");
    } catch (err: any) {
      this.callbacks.onError(err);
      this.callbacks.onStateChange("OFF");
      this.cleanup();
      throw err;
    }
  }

  public stop(): void {
    this.callbacks.onLog("Terminating acoustic background Wake Worklet processing thread.");
    this.cleanup();
    this.callbacks.onStateChange("OFF");
  }

  public configure(config: Partial<WakeWordConfig>): void {
    this.config = { ...this.config, ...config };
    if (this.workletNode && this.isListening) {
      this.workletNode.port.postMessage({
        type: "configure",
        thresholdHigh: this.config.thresholdHigh,
        thresholdLow: this.config.thresholdLow,
      });
    }
  }

  public isActive(): boolean {
    return this.isListening;
  }

  private cleanup(): void {
    this.isListening = false;
    
    if (this.workletNode) {
      try {
        this.workletNode.disconnect();
      } catch (e) {}
      this.workletNode = null;
    }

    if (this.mediaStream) {
      try {
        this.mediaStream.getTracks().forEach((track) => track.stop());
      } catch (e) {}
      this.mediaStream = null;
    }

    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch (e) {}
      this.audioContext = null;
    }
  }
}
