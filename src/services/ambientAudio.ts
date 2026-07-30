/**
 * Demagh Darsh - Web Audio API Ambient Sound Synthesizer
 * High-performance, 0-asset procedural ambient soundscapes.
 */

export type AmbientType = 
  | 'rain'
  | 'ocean'
  | 'fireplace'
  | 'coffeeshop'
  | 'forest'
  | 'brown_noise'
  | 'wind'
  | 'library';

export interface AmbientTrack {
  id: AmbientType;
  nameAr: string;
  nameEn: string;
  icon: string; // Emoji or Lucide icon key
  descriptionAr: string;
  descriptionEn: string;
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    id: 'rain',
    nameAr: 'أصوات المطر',
    nameEn: 'Gentle Rain',
    icon: '🌧️',
    descriptionAr: 'تساقط هادئ للمطر لمساعدة الذهن على الاسترخاء والتركيز.',
    descriptionEn: 'Soothing rain drops creating a calm mental sanctuary.',
  },
  {
    id: 'ocean',
    nameAr: 'أمواج المحيط',
    nameEn: 'Ocean Waves',
    icon: '🌊',
    descriptionAr: 'مد وجزر متناغم يحاكي إيقاع التنفس الهادئ.',
    descriptionEn: 'Rhythmic ocean swells for steady focus.',
  },
  {
    id: 'brown_noise',
    nameAr: 'الضوضاء البنية',
    nameEn: 'Deep Brown Noise',
    icon: '🎧',
    descriptionAr: 'ترددات منخفضة وتأثير عميق للتركيز الفائق وتصفية الذهن.',
    descriptionEn: 'Deep low frequencies ideal for hyper-focus.',
  },
  {
    id: 'fireplace',
    nameAr: 'دفء المدفأة',
    nameEn: 'Warm Fireplace',
    icon: '🔥',
    descriptionAr: 'خرير الجمر الدافئ وأجواء مكتبية مريحة.',
    descriptionEn: 'Crackling hearth embers for a cozy workspace.',
  },
  {
    id: 'wind',
    nameAr: 'نسيم الرياح',
    nameEn: 'Mountain Wind',
    icon: '🌬️',
    descriptionAr: 'نسيم الرياح بين الجبال للمساعدة على التفكير المنظم.',
    descriptionEn: 'Sweeping mountain wind for creative clarity.',
  },
  {
    id: 'coffeeshop',
    nameAr: 'أجواء المقاهي',
    nameEn: 'Coffee Shop',
    icon: '☕',
    descriptionAr: 'همس خلفي دافئ يرفع الإنتاجية بدون تشتيت.',
    descriptionEn: 'Warm background chatter boost for active productivity.',
  },
  {
    id: 'forest',
    nameAr: 'طبيعة الغابة',
    nameEn: 'Forest Sanctuary',
    icon: '🍃',
    descriptionAr: 'حفيف الأشجار وطبيعة هادئة تحاكي البيئة المفتوحة.',
    descriptionEn: 'Gentle rustling leaves and open natural air.',
  },
  {
    id: 'library',
    nameAr: 'هدوء المكتبة',
    nameEn: 'Quiet Library',
    icon: '📚',
    descriptionAr: 'صمت دافئ وهدوء تام مخصص للعمل الاستيعابي المعمق.',
    descriptionEn: 'Subtle acoustic warmth for heavy reading.',
  },
];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentType: AmbientType | null = null;
  private playing: boolean = false;
  private volume: number = 0.5;
  private cleanups: (() => void)[] = [];
  private listeners: Set<(playing: boolean, currentType: AmbientType | null) => void> = new Set();

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public subscribe(fn: (playing: boolean, currentType: AmbientType | null) => void) {
    this.listeners.add(fn);
    fn(this.playing, this.currentType);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.playing, this.currentType));
  }

  public setVolume(val: number) {
    // val in 0 .. 1
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.linearRampToValueAtTime(this.volume, this.ctx.currentTime + 0.1);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public isAudioPlaying(): boolean {
    return this.playing;
  }

  public getCurrentTrack(): AmbientType | null {
    return this.currentType;
  }

  public stop() {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.playing = false;
    this.currentType = null;
    this.notify();
  }

  public toggle(type: AmbientType) {
    if (this.playing && this.currentType === type) {
      this.stop();
    } else {
      this.play(type);
    }
  }

  public play(type: AmbientType) {
    this.stop();
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.currentType = type;
    this.playing = true;

    switch (type) {
      case 'rain':
        this.synthesizeRain();
        break;
      case 'ocean':
        this.synthesizeOcean();
        break;
      case 'brown_noise':
        this.synthesizeBrownNoise();
        break;
      case 'fireplace':
        this.synthesizeFireplace();
        break;
      case 'wind':
        this.synthesizeWind();
        break;
      case 'coffeeshop':
        this.synthesizeCoffeeShop();
        break;
      case 'forest':
        this.synthesizeForest();
        break;
      case 'library':
        this.synthesizeLibrary();
        break;
      default:
        this.synthesizeRain();
    }

    this.notify();
  }

  // --- Web Audio Generators ---

  private createNoiseBuffer(duration: number = 5): AudioBuffer {
    if (!this.ctx) throw new Error('No audio context');
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private synthesizeRain() {
    if (!this.ctx || !this.masterGain) return;

    // Pink/White noise through bandpass
    const noiseBuffer = this.createNoiseBuffer(5);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, this.ctx.currentTime);

    const filter2 = this.ctx.createBiquadFilter();
    filter2.type = 'highpass';
    filter2.frequency.setValueAtTime(300, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.35, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(filter2);
    filter2.connect(gainNode);
    gainNode.connect(this.masterGain);

    noiseNode.start();

    // Subtle drop clicks
    let dropInterval = setInterval(() => {
      if (!this.ctx || !this.masterGain || !this.playing) return;
      const osc = this.ctx.createOscillator();
      const dropGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600 + Math.random() * 800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.05);

      dropGain.gain.setValueAtTime(0.01 + Math.random() * 0.02, this.ctx.currentTime);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.05);

      osc.connect(dropGain);
      dropGain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    }, 150);

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        noiseNode.disconnect();
      } catch (e) {}
      clearInterval(dropInterval);
    });
  }

  private synthesizeOcean() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(6);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, this.ctx.currentTime);

    // LFO for wave swelling
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // ~8 second swell cycle

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(250, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.4, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    noiseNode.start();
    lfo.start();

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        lfo.stop();
        noiseNode.disconnect();
        lfo.disconnect();
      } catch (e) {}
    });
  }

  private synthesizeBrownNoise() {
    if (!this.ctx || !this.masterGain) return;

    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Boost brown noise volume level
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);

    source.connect(gainNode);
    gainNode.connect(this.masterGain);
    source.start();

    this.cleanups.push(() => {
      try {
        source.stop();
        source.disconnect();
      } catch (e) {}
    });
  }

  private synthesizeFireplace() {
    if (!this.ctx || !this.masterGain) return;

    // Warm rumble base
    const noiseBuffer = this.createNoiseBuffer(5);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);
    noiseNode.start();

    // Random pops and crackles
    let crackleInterval = setInterval(() => {
      if (!this.ctx || !this.masterGain || !this.playing) return;
      const crackleOsc = this.ctx.createBufferSource();
      const popBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.02, this.ctx.sampleRate);
      const popData = popBuf.getChannelData(0);
      for (let i = 0; i < popData.length; i++) {
        popData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.003));
      }
      crackleOsc.buffer = popBuf;

      const popFilter = this.ctx.createBiquadFilter();
      popFilter.type = 'bandpass';
      popFilter.frequency.setValueAtTime(1200 + Math.random() * 2500, this.ctx.currentTime);

      const popGain = this.ctx.createGain();
      popGain.gain.setValueAtTime(0.05 + Math.random() * 0.1, this.ctx.currentTime);

      crackleOsc.connect(popFilter);
      popFilter.connect(popGain);
      popGain.connect(this.masterGain);
      crackleOsc.start();
    }, 120);

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        noiseNode.disconnect();
      } catch (e) {}
      clearInterval(crackleInterval);
    });
  }

  private synthesizeWind() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(6);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3, this.ctx.currentTime);
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);

    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.2, this.ctx.currentTime);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(280, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.35, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);

    noiseNode.start();
    lfo.start();

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        lfo.stop();
        noiseNode.disconnect();
        lfo.disconnect();
      } catch (e) {}
    });
  }

  private synthesizeCoffeeShop() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(5);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.2, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.25, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);
    noiseNode.start();

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        noiseNode.disconnect();
      } catch (e) {}
    });
  }

  private synthesizeForest() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(5);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.25, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);
    noiseNode.start();

    // Occasional gentle bird chirp
    let chirpInterval = setInterval(() => {
      if (!this.ctx || !this.masterGain || !this.playing) return;
      if (Math.random() < 0.4) {
        const osc = this.ctx.createOscillator();
        const chirpGain = this.ctx.createGain();
        osc.type = 'sine';
        const startFreq = 2200 + Math.random() * 800;
        osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(startFreq + 600, this.ctx.currentTime + 0.1);

        chirpGain.gain.setValueAtTime(0.02, this.ctx.currentTime);
        chirpGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.12);

        osc.connect(chirpGain);
        chirpGain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.13);
      }
    }, 1800);

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        noiseNode.disconnect();
      } catch (e) {}
      clearInterval(chirpInterval);
    });
  }

  private synthesizeLibrary() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(5);
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, this.ctx.currentTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.18, this.ctx.currentTime);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.masterGain);
    noiseNode.start();

    this.cleanups.push(() => {
      try {
        noiseNode.stop();
        noiseNode.disconnect();
      } catch (e) {}
    });
  }
}

export const ambientAudioService = new AmbientAudioEngine();
