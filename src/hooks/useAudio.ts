import { useRef, useCallback } from 'react';

export interface AudioHook {
  playShoot: () => void;
  playExplosion: (isPlayer?: boolean) => void;
  startUFO: () => void;
  stopUFO: () => void;
  playPowerUp: () => void;
  playMarch: (step: number) => void;
  playExtraLife: () => void;
}

export function useAudio(): AudioHook {
  const ctxRef = useRef<AudioContext | null>(null);
  const ufoOscRef = useRef<OscillatorNode | null>(null);
  const ufoGainRef = useRef<GainNode | null>(null);
  const ufoLfoRef = useRef<OscillatorNode | null>(null);
  const marchStepRef = useRef(0);

  const getCtx = useCallback((): AudioContext => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playShoot = useCallback(() => {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  }, [getCtx]);

  const playExplosion = useCallback((isPlayer = false) => {
    try {
      const ctx = getCtx();
      const bufferSize = ctx.sampleRate * 0.3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = isPlayer ? 2000 : 800;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(ctx.currentTime);
      source.stop(ctx.currentTime + 0.3);
    } catch {}
  }, [getCtx]);

  const startUFO = useCallback(() => {
    try {
      const ctx = getCtx();
      if (ufoOscRef.current) return;

      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 220;

      lfo.type = 'sine';
      lfo.frequency.value = 3; // 3Hz wobble
      lfoGain.gain.value = 110; // +/- 110Hz modulation (220 to 330)

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(ctx.destination);

      lfo.start();
      osc.start();

      ufoOscRef.current = osc;
      ufoGainRef.current = gain;
      ufoLfoRef.current = lfo;
    } catch {}
  }, [getCtx]);

  const stopUFO = useCallback(() => {
    try {
      ufoOscRef.current?.stop();
      ufoLfoRef.current?.stop();
      ufoOscRef.current = null;
      ufoGainRef.current = null;
      ufoLfoRef.current = null;
    } catch {}
  }, []);

  const playPowerUp = useCallback(() => {
    try {
      const ctx = getCtx();
      const notes = [261.63, 329.63, 392.0, 523.25]; // C E G C
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.08;
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      });
    } catch {}
  }, [getCtx]);

  const marchNotes = [110, 138.59, 92.5, 73.42]; // low bass notes
  const playMarch = useCallback((_step: number) => {
    try {
      const ctx = getCtx();
      const note = marchNotes[marchStepRef.current % 4];
      marchStepRef.current++;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = note;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  }, [getCtx]);

  const playExtraLife = useCallback(() => {
    try {
      const ctx = getCtx();
      const notes = [261.63, 329.63, 392.0, 523.25, 659.26]; // C E G C E
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.1;
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.09);
      });
    } catch {}
  }, [getCtx]);

  return { playShoot, playExplosion, startUFO, stopUFO, playPowerUp, playMarch, playExtraLife };
}
