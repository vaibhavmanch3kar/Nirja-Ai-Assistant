export class AudioStreamer {
  private audioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private recorder: AudioWorkletNode | null = null;
  private analyser: AnalyserNode | null = null;
  private playbackQueue: Int16Array[] = [];
  private currentSource: AudioBufferSourceNode | null = null;
  private isPlaying = false;
  private onAudioInput: (data: string) => void;
  private sampleRate = 16000;
  private outputSampleRate = 24000;

  constructor(onAudioInput: (data: string) => void) {
    this.onAudioInput = onAudioInput;
  }

  async start() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext({ sampleRate: this.sampleRate });
    }
    
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    // Load AudioWorklet if not already loaded
    try {
      await this.audioContext.audioWorklet.addModule(
        new URL('./worklets/pcm-processor.ts', import.meta.url)
      );
    } catch (e) {
      // Module might already be added
    }

    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: this.sampleRate,
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
      },
    });

    this.source = this.audioContext.createMediaStreamSource(this.stream);
    this.recorder = new AudioWorkletNode(this.audioContext, 'pcm-processor');
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256;

    this.recorder.port.onmessage = (e) => {
      const pcm16 = e.data;
      const base64 = this.arrayBufferToBase64(pcm16);
      this.onAudioInput(base64);
    };

    this.source.connect(this.analyser);
    this.source.connect(this.recorder);
    this.recorder.connect(this.audioContext.destination);
  }

  stop() {
    this.stream?.getTracks().forEach((track) => track.stop());
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
    this.isPlaying = false;
    this.playbackQueue = [];
    this.currentSource = null;
  }

  enqueueAudio(base64: string) {
    const binary = atob(base64);
    const bytes = new Int16Array(binary.length / 2);
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = binary.charCodeAt(i * 2) | (binary.charCodeAt(i * 2 + 1) << 8);
    }
    this.playbackQueue.push(bytes);
    if (!this.isPlaying) {
      this.playNext();
    }
  }

  private async playNext() {
    if (this.playbackQueue.length === 0 || !this.audioContext) {
      this.isPlaying = false;
      this.currentSource = null;
      return;
    }

    this.isPlaying = true;
    const pcm16 = this.playbackQueue.shift()!;
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768.0;
    }

    const buffer = this.audioContext.createBuffer(1, float32.length, this.outputSampleRate);
    buffer.getChannelData(0).set(float32);

    this.currentSource = this.audioContext.createBufferSource();
    this.currentSource.buffer = buffer;
    this.currentSource.connect(this.audioContext.destination);
    this.currentSource.onended = () => {
      if (this.isPlaying) {
        this.playNext();
      }
    };
    this.currentSource.start();
  }

  cancelPlayback() {
    this.playbackQueue = [];
    if (this.currentSource) {
      this.currentSource.stop();
      this.currentSource = null;
    }
    this.isPlaying = false;
  }

  getAmplitude(): number {
    if (!this.analyser) return 0;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(dataArray);
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const v = (dataArray[i] - 128) / 128;
      sum += v * v;
    }
    return Math.sqrt(sum / dataArray.length);
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}
