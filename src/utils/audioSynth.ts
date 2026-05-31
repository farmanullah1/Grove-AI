/**
 * Self-contained Web Audio Synthesizer for tactile feedback chime sounds.
 * Generates natural cozy ambient drops, key clicks, and completion chimes in real-time.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

// Low level synthesizer parameters
export function playClickSound(volumeScale = 0.15) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    // Tiny wooden mechanical click
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);

    gainNode.gain.setValueAtTime(volumeScale, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  } catch (error) {
    console.warn("Audio Synthesizer is blocked or unsupported", error);
  }
}

export function playWaterDropSound(volumeScale = 0.2) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    // Bubble drop sweep
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(volumeScale, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (err) {
    console.warn("Water dropdown play failure", err);
  }
}

export function playChimeSound(volumeScale = 0.2) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const now = ctx.currentTime;
    
    // Polyphonic peaceful chime (two warm, overlapping tone paths)
    const tones = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 chord notes
    
    tones.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + index * 0.08);
      
      const noteDuration = 0.6;
      const startNoteTime = now + index * 0.08;
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(volumeScale * 0.4, startNoteTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startNoteTime + noteDuration);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(startNoteTime);
      osc.stop(startNoteTime + noteDuration + 0.05);
    });
  } catch (err) {
    console.warn("Chime play failure", err);
  }
}

// Gentle breathing guide sound hum for meditation helper
let breathOsc: OscillatorNode | null = null;
let breathGain: GainNode | null = null;

export function startBreathingHum() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    
    if (breathOsc) return;

    breathOsc = ctx.createOscillator();
    breathGain = ctx.createGain();

    breathOsc.type = "sine";
    breathOsc.frequency.setValueAtTime(120, ctx.currentTime);

    breathGain.gain.setValueAtTime(0.005, ctx.currentTime);

    breathOsc.connect(breathGain);
    breathGain.connect(ctx.destination);

    breathOsc.start();
  } catch (err) {
    console.warn("Fails starting hum", err);
  }
}

export function setBreathingHumVolume(normalizedWave: number) {
  try {
    if (breathGain && audioCtx) {
      // Scale dynamic sound layer linearly between 0.001 and 0.03
      const targetVolume = 0.001 + (normalizedWave * 0.025);
      breathGain.gain.linearRampToValueAtTime(targetVolume, audioCtx.currentTime + 0.1);
      
      // Fine-adjust pitch slightly to synchronize with deep breathing expansion
      if (breathOsc) {
        breathOsc.frequency.linearRampToValueAtTime(110 + (normalizedWave * 20), audioCtx.currentTime + 0.1);
      }
    }
  } catch (err) {
    // silent
  }
}

export function stopBreathingHum() {
  try {
    if (breathOsc) {
      breathOsc.stop();
      breathOsc.disconnect();
      breathOsc = null;
    }
    if (breathGain) {
      breathGain.disconnect();
      breathGain = null;
    }
  } catch (err) {
    // silent
  }
}

// Ambient nature soundscape synthesizers
let ambientNoiseSource: AudioBufferSourceNode | null = null;
let ambientNoiseGain: GainNode | null = null;
let ambientFilter: BiquadFilterNode | null = null;
let ambientLfo: OscillatorNode | null = null;
let ambientLfoGain: GainNode | null = null;

let cricketTimer: any = null;
let cricketGainNode: GainNode | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  // Create a 2-second stereo noise buffer
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return buffer;
}

export function startAmbientSoundscape(type: "crickets" | "rain" | "waves" | "off", volumeScale = 0.5) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    // Clean up any existing ambient sounds first
    stopAmbientSoundscape();

    if (type === "off") return;

    const now = ctx.currentTime;

    if (type === "rain") {
      // 🌧️ Gentle Rainfall: Filtered white noise with static low-pass settings
      const noiseBuf = getNoiseBuffer(ctx);
      ambientNoiseSource = ctx.createBufferSource();
      ambientNoiseSource.buffer = noiseBuf;
      ambientNoiseSource.loop = true;

      ambientFilter = ctx.createBiquadFilter();
      ambientFilter.type = "lowpass";
      ambientFilter.frequency.setValueAtTime(850, now);
      ambientFilter.Q.setValueAtTime(1, now);

      ambientNoiseGain = ctx.createGain();
      // Safe, sweet, dry rain level
      ambientNoiseGain.gain.setValueAtTime(volumeScale * 0.12, now);

      ambientNoiseSource.connect(ambientFilter);
      ambientFilter.connect(ambientNoiseGain);
      ambientNoiseGain.connect(ctx.destination);

      ambientNoiseSource.start(0);

    } else if (type === "waves") {
      // 🌊 Forest Stream Waves: Filtered white noise modulated with a slow 0.08Hz LFO
      const noiseBuf = getNoiseBuffer(ctx);
      ambientNoiseSource = ctx.createBufferSource();
      ambientNoiseSource.buffer = noiseBuf;
      ambientNoiseSource.loop = true;

      ambientFilter = ctx.createBiquadFilter();
      ambientFilter.type = "lowpass";
      ambientFilter.frequency.setValueAtTime(450, now); // Baseline center

      ambientLfo = ctx.createOscillator();
      ambientLfo.type = "sine";
      ambientLfo.frequency.setValueAtTime(0.08, now); // 12.5 seconds per wave swell

      ambientLfoGain = ctx.createGain();
      ambientLfoGain.gain.setValueAtTime(280, now); // Mooring +/- 280 Hz range

      ambientNoiseGain = ctx.createGain();
      ambientNoiseGain.gain.setValueAtTime(volumeScale * 0.15, now);

      // Connect LFO Modulator
      ambientLfo.connect(ambientLfoGain);
      ambientLfoGain.connect(ambientFilter.frequency);

      // Connect Noise Signal
      ambientNoiseSource.connect(ambientFilter);
      ambientFilter.connect(ambientNoiseGain);
      ambientNoiseGain.connect(ctx.destination);

      ambientLfo.start(0);
      ambientNoiseSource.start(0);

    } else if (type === "crickets") {
      // 🌲 Woodland Crickets: High pitched soft wood crickets pulsing synthetically
      cricketGainNode = ctx.createGain();
      cricketGainNode.gain.setValueAtTime(volumeScale * 0.04, now);
      cricketGainNode.connect(ctx.destination);

      // Small organic pulse scheduler for cricket chirps
      const triggerChirp = () => {
        try {
          const context = getAudioContext();
          if (!context || !cricketGainNode) return;
          const t = context.currentTime;
          
          // Chirp timing (e.g. 5 bursts in a sequence)
          const bursts = 4 + Math.floor(Math.random() * 3);
          const carrierFreqs = [4200, 4400, 4600]; // Multi-harmonic frequencies for authentic outdoor atmosphere
          
          carrierFreqs.forEach((freq, indexFreq) => {
            const osc = context.createOscillator();
            const gain = context.createGain();
            
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq + (indexFreq * 80), t);
            
            // Generate rhythmic chirping burst envelopes
            gain.gain.setValueAtTime(0, t);
            for (let b = 0; b < bursts; b++) {
              const burstStart = t + (b * 0.08);
              gain.gain.linearRampToValueAtTime(0.3 / carrierFreqs.length, burstStart + 0.015);
              gain.gain.exponentialRampToValueAtTime(0.001, burstStart + 0.06);
            }
            
            osc.connect(gain);
            gain.connect(cricketGainNode!);
            osc.start(t);
            osc.stop(t + (bursts * 0.09));
          });
        } catch (e) {
          // ignore
        }
      };

      // Initial chirp and repeat intervals
      triggerChirp();
      cricketTimer = setInterval(() => {
        // Randomly offset chirp delivery to sound biological and real
        if (Math.random() > 0.3) {
          triggerChirp();
        }
      }, 1500);
    }

  } catch (err) {
    console.warn("Fails to start ambient soundscapes", err);
  }
}

export function stopAmbientSoundscape() {
  try {
    if (ambientNoiseSource) {
      ambientNoiseSource.stop();
      ambientNoiseSource.disconnect();
      ambientNoiseSource = null;
    }
    if (ambientFilter) {
      ambientFilter.disconnect();
      ambientFilter = null;
    }
    if (ambientNoiseGain) {
      ambientNoiseGain.disconnect();
      ambientNoiseGain = null;
    }
    if (ambientLfo) {
      ambientLfo.stop();
      ambientLfo.disconnect();
      ambientLfo = null;
    }
    if (ambientLfoGain) {
      ambientLfoGain.disconnect();
      ambientLfoGain = null;
    }
    if (cricketTimer) {
      clearInterval(cricketTimer);
      cricketTimer = null;
    }
    if (cricketGainNode) {
      cricketGainNode.disconnect();
      cricketGainNode = null;
    }
  } catch (e) {
    // ignore
  }
}

export function updateAmbientVolume(volume: number) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (ambientNoiseGain) {
      ambientNoiseGain.gain.linearRampToValueAtTime(volume * 0.15, now + 0.2);
    }
    if (cricketGainNode) {
      cricketGainNode.gain.linearRampToValueAtTime(volume * 0.05, now + 0.2);
    }
  } catch (e) {
    // ignore
  }
}

// Low level continuous target frequency acoustic resonance generator for mindful relaxation
let solfeggioOsc1: OscillatorNode | null = null;
let solfeggioOsc2: OscillatorNode | null = null;
let solfeggioLfo: OscillatorNode | null = null;
let solfeggioLfoGain: GainNode | null = null;
let solfeggioGain: GainNode | null = null;

export function startSolfeggioTone(freq: number, style: "sine" | "triangle" | "sine-lfo", volumeScale = 0.2) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    // Completely initialize previous wave structure
    stopSolfeggioTone();

    const now = ctx.currentTime;
    solfeggioGain = ctx.createGain();
    // Safety clamp (0.01 initial gain to avoid sudden spikes, smooth ramp up)
    solfeggioGain.gain.setValueAtTime(0.005, now);
    solfeggioGain.gain.linearRampToValueAtTime(volumeScale * 0.05, now + 0.4);

    solfeggioOsc1 = ctx.createOscillator();
    solfeggioOsc1.type = style === "triangle" ? "triangle" : "sine";
    solfeggioOsc1.frequency.setValueAtTime(freq, now);

    // Deep companion sub-harmonic oscillator (perfect matching octave lower) for rich body warmth
    solfeggioOsc2 = ctx.createOscillator();
    solfeggioOsc2.type = "sine";
    solfeggioOsc2.frequency.setValueAtTime(freq / 2, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.4, now);

    solfeggioOsc1.connect(solfeggioGain);
    solfeggioOsc2.connect(subGain);
    subGain.connect(solfeggioGain);

    if (style === "sine-lfo") {
      // Connect an extremely slow Low Frequency Oscillator (LFO) to create calming tides
      solfeggioLfo = ctx.createOscillator();
      solfeggioLfo.type = "sine";
      solfeggioLfo.frequency.setValueAtTime(0.08, now); // ~12-second cycle

      solfeggioLfoGain = ctx.createGain();
      // Modulate output gain dynamically back and forth between 30% and 100%
      solfeggioLfoGain.gain.setValueAtTime(volumeScale * 0.02, now);

      solfeggioLfo.connect(solfeggioLfoGain);
      solfeggioLfoGain.connect(solfeggioGain.gain);
      solfeggioLfo.start(now);
    }

    solfeggioGain.connect(ctx.destination);
    solfeggioOsc1.start(now);
    solfeggioOsc2.start(now);
  } catch (err) {
    console.warn("Solfeggio tuning synth initial failure", err);
  }
}

export function stopSolfeggioTone() {
  try {
    if (solfeggioOsc1) {
      solfeggioOsc1.stop();
      solfeggioOsc1.disconnect();
      solfeggioOsc1 = null;
    }
    if (solfeggioOsc2) {
      solfeggioOsc2.stop();
      solfeggioOsc2.disconnect();
      solfeggioOsc2 = null;
    }
    if (solfeggioLfo) {
      solfeggioLfo.stop();
      solfeggioLfo.disconnect();
      solfeggioLfo = null;
    }
    if (solfeggioLfoGain) {
      solfeggioLfoGain.disconnect();
      solfeggioLfoGain = null;
    }
    if (solfeggioGain) {
      solfeggioGain.disconnect();
      solfeggioGain = null;
    }
  } catch (err) {
    // ignore
  }
}

export function updateSolfeggioVolume(volume: number) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (solfeggioGain) {
      solfeggioGain.gain.linearRampToValueAtTime(volume * 0.05, now + 0.15);
    }
  } catch (err) {
    // ignore
  }
}


