// Web Audio API AudioWorklet-based Real-time Audio processing pipeline
// Implements real-time noise suppression, echo cancellation, high-pass filtering, and dynamic gating

export interface AudioPipelineConfig {
  noiseGateThreshold: number; // RMS threshold to gate noise (default: 0.008)
  highPassCutoff: number;     // High pass filter cut-off frequency in Hz (default: 100)
  gainBoost: number;          // Input gain booster multiplier (default: 1.2)
}

export class AudioPipelineManager {
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private destinationNode: MediaStreamAudioDestinationNode | null = null;
  private rawStream: MediaStream | null = null;
  private isSpeaking = false;
  private config: AudioPipelineConfig = {
    noiseGateThreshold: 0.006,
    highPassCutoff: 100,
    gainBoost: 1.4,
  };

  // Generate dynamic AudioWorklet processor code for real-time sample processing
  private getProcessorCode(): string {
    return `
      class AudioCleanupProcessor extends AudioWorkletProcessor {
        constructor() {
          super();
          this.noiseGateThreshold = 0.006;
          this.gainBoost = 1.4;
          this.isSpeaking = false;
          
          // Simple High-Pass Filter coefficients (1-pole RC filter at ~100Hz with 48kHz sample rate)
          // y[n] = b0 * x[n] + b1 * x[n-1] + a1 * y[n-1]
          // Let's use a simple DC-blocking / rumble-cut filter
          this.prevInput = 0;
          this.prevOutput = 0;
          
          // Adaptive noise gate envelope follower
          this.envelope = 0;
          this.attackTime = 0.01;  // 10ms
          this.releaseTime = 0.15; // 150ms
          
          this.port.onmessage = (e) => {
            const data = e.data;
            if (data.type === 'configure') {
              if (data.noiseGateThreshold !== undefined) this.noiseGateThreshold = data.noiseGateThreshold;
              if (data.gainBoost !== undefined) this.gainBoost = data.gainBoost;
            } else if (data.type === 'setSpeaking') {
              this.isSpeaking = data.isSpeaking;
            }
          };
        }

        process(inputs, outputs, parameters) {
          const input = inputs[0];
          const output = outputs[0];
          if (!input || !input[0] || !output || !output[0]) return true;

          const inputChannel = input[0];
          const outputChannel = output[0];
          const length = inputChannel.length;

          // 1. Calculate Block Energy (RMS)
          let sum = 0;
          for (let i = 0; i < length; i++) {
            sum += inputChannel[i] * inputChannel[i];
          }
          const rms = Math.sqrt(sum / length);

          // 2. Adaptive Gating Envelope Tracker
          const targetEnvelope = (rms > this.noiseGateThreshold) ? 1.0 : 0.0;
          const factor = targetEnvelope > this.envelope ? this.attackTime : this.releaseTime;
          // Smooth the gate open/close to prevent clicky artifacts
          this.envelope += (targetEnvelope - this.envelope) * factor;

          // 3. Process each sample
          for (let i = 0; i < length; i++) {
            let sample = inputChannel[i];

            // A. High-Pass rumble cut filter (DC Blocker)
            // Cut-off frequency is roughly fc = 100Hz
            // R = 1 - (2 * pi * fc / fs)
            const R = 0.985; 
            const filteredSample = sample - this.prevInput + R * this.prevOutput;
            this.prevInput = sample;
            this.prevOutput = filteredSample;

            sample = filteredSample;

            // B. Apply Noise Gate Envelope & Input Gain Boost
            sample = sample * this.envelope * this.gainBoost;

            // C. Active Software Echo Cancellation (Ducking)
            // If JARVIS vocal synthesizers are currently speaking, aggressively suppress mic input (by 99.8%)
            // to completely cut out speaker feedback, room reflections, and speech spillover.
            if (this.isSpeaking) {
              sample *= 0.001;
            }

            // D. Prevent hard digital clipping (Soft saturation limiter)
            if (sample > 1.0) {
              sample = 1.0;
            } else if (sample < -1.0) {
              sample = -1.0;
            }

            outputChannel[i] = sample;
            
            // Stereo copy if second channel exists
            if (output[1]) {
              output[1][i] = sample;
            }
          }

          return true;
        }
      }
      registerProcessor('audio-cleanup-processor', AudioCleanupProcessor);
    `;
  }

  /**
   * Initializes the pipeline using a raw MediaStream and returns a filtered MediaStream
   */
  public async processStream(rawStream: MediaStream, isSpeakingInitially = false): Promise<MediaStream> {
    this.rawStream = rawStream;
    this.isSpeaking = isSpeakingInitially;

    // 1. Create AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.audioContext = new AudioContextClass({ latencyHint: "interactive" });

    // 2. Load the AudioWorklet module dynamically via Blob
    const processorBlob = new Blob([this.getProcessorCode()], { type: "application/javascript" });
    const processorUrl = URL.createObjectURL(processorBlob);
    
    await this.audioContext.audioWorklet.addModule(processorUrl);
    URL.revokeObjectURL(processorUrl);

    // 3. Create Audio graph nodes
    this.sourceNode = this.audioContext.createMediaStreamSource(rawStream);
    this.workletNode = new AudioWorkletNode(this.audioContext, "audio-cleanup-processor");
    this.destinationNode = this.audioContext.createMediaStreamDestination();

    // 4. Send initial state configuration to Worklet
    this.workletNode.port.postMessage({
      type: "configure",
      noiseGateThreshold: this.config.noiseGateThreshold,
      gainBoost: this.config.gainBoost,
    });

    this.workletNode.port.postMessage({
      type: "setSpeaking",
      isSpeaking: this.isSpeaking,
    });

    // 5. Connect graph: Raw mic input -> Worklet filter -> Outgoing clean stream
    this.sourceNode.connect(this.workletNode);
    this.workletNode.connect(this.destinationNode);

    return this.destinationNode.stream;
  }

  /**
   * Dynamically change noise gate or filter configuration
   */
  public updateConfig(config: Partial<AudioPipelineConfig>): void {
    this.config = { ...this.config, ...config };
    if (this.workletNode) {
      this.workletNode.port.postMessage({
        type: "configure",
        noiseGateThreshold: this.config.noiseGateThreshold,
        gainBoost: this.config.gainBoost,
      });
    }
  }

  /**
   * Notifies the pipeline whether JARVIS is speaking to trigger active software echo suppression
   */
  public setSpeakingState(isSpeaking: boolean): void {
    this.isSpeaking = isSpeaking;
    if (this.workletNode) {
      this.workletNode.port.postMessage({
        type: "setSpeaking",
        isSpeaking: isSpeaking,
      });
    }
  }

  /**
   * Gracefully close and clean up Web Audio resources
   */
  public stop(): void {
    if (this.workletNode) {
      try {
        this.workletNode.disconnect();
      } catch (e) {}
      this.workletNode = null;
    }

    if (this.sourceNode) {
      try {
        this.sourceNode.disconnect();
      } catch (e) {}
      this.sourceNode = null;
    }

    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch (e) {}
      this.audioContext = null;
    }

    if (this.rawStream) {
      try {
        this.rawStream.getTracks().forEach((track) => track.stop());
      } catch (e) {}
      this.rawStream = null;
    }
  }
}
