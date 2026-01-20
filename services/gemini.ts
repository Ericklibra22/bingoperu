
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";

function decodeBase64(base64: string) {
  try {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  } catch (e) {
    return new Uint8Array(0);
  }
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export class GeminiService {
  private static instance: GeminiService;
  private ai: any = null;
  private audioContext: AudioContext | null = null;

  private constructor() {
    this.initializeAI();
  }

  private initializeAI() {
    try {
      if (process.env.API_KEY) {
        this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      }
    } catch (e) {
      console.warn("Nexus AI: Fallo silencioso en inicialización. Modo offline activado.");
    }
  }

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  public async chat(message: string): Promise<{ text: string, groundingSources?: any[] }> {
    if (!this.ai) return { text: "AI Offline. Verifique configuración en AWS." };
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: message,
      });
      return { text: response.text || '', groundingSources: [] };
    } catch (e) {
      return { text: "Error de conexión con el motor de IA." };
    }
  }

  public async playBingoAudio(num: number): Promise<void> {
    if (!this.ai) return;
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Número ${num}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
        },
      });
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio && this.audioContext) {
        const buffer = await decodeAudioData(decodeBase64(base64Audio), this.audioContext, 24000, 1);
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(this.audioContext.destination);
        source.start();
      }
    } catch (e) {
      console.error("TTS Error");
    }
  }

  public async generateBingoPhrase(num: number): Promise<string> {
    return `¡Atención, número ${num}!`;
  }

  public connectLive(callbacks: any) {
    if (!this.ai) return Promise.reject("AI Offline");
    return this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks,
      config: { responseModalities: [Modality.AUDIO] },
    });
  }

  public async generateImage(prompt: string): Promise<string> {
    return "";
  }
}

export const gemini = GeminiService.getInstance();
