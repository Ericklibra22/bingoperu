
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";

// Funciones de utilidad para audio PCM según guías de Gemini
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
    console.error("Error decoding base64 audio", e);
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
    try {
      // Solo inicializamos si la API_KEY existe para evitar crash total
      if (process.env.API_KEY) {
        this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      } else {
        console.warn("Nexus Core: API_KEY no configurada. El sistema operará en modo limitado.");
      }
    } catch (e) {
      console.error("Nexus Core: Fallo crítico de inicialización.", e);
    }
  }

  public static getInstance(): GeminiService {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  private getAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  public async playBingoAudio(num: number): Promise<void> {
    if (!this.ai) return;
    const ctx = this.getAudioContext();
    const textPrompt = `Genera un canto de bingo peruano corto para el número ${num}. Usa jerga (ej: 'el 22 los patitos'). Máximo 6 palabras.`;
    
    try {
      const textResponse = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: textPrompt,
      });
      const phrase = textResponse.text || `¡Número ${num}!`;

      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Dilo con emoción de locutor de casino peruano: ${phrase}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioBuffer = await decodeAudioData(
          decodeBase64(base64Audio),
          ctx,
          24000,
          1
        );
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
      }
    } catch (error) {
      console.error("Error en TTS de Bingo:", error);
    }
  }

  public async generateBingoPhrase(num: number): Promise<string> {
    if (!this.ai) return `¡Número ${num}!`;
    const prompt = `Canta el número ${num} para un bingo peruano. Usa jerga local. Sé breve. Máximo 10 palabras.`;
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      return response.text?.replace(/"/g, '') || `¡Salió el ${num}!`;
    } catch {
      return `¡Atención, número ${num}!`;
    }
  }

  public connectLive(callbacks: {
    onopen: () => void;
    onmessage: (message: LiveServerMessage) => Promise<void>;
    onclose: () => void;
    onerror: (e: any) => void;
  }) {
    if (!this.ai) {
      callbacks.onerror(new Error("AI no inicializada"));
      return Promise.reject("AI no inicializada");
    }
    return this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: 'Eres un asistente virtual de Bingo Perú AI. Interactúa con el usuario de forma profesional y animada con jerga peruana.',
      },
    });
  }

  public async chat(message: string): Promise<{ text: string, groundingSources?: any[] }> {
    if (!this.ai) return { text: "Error: El núcleo de IA no está conectado. Revisa tu API_KEY en AWS." };
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: message,
        config: { tools: [{ googleSearch: {} }] },
      });
      return {
        text: response.text || '',
        groundingSources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
    } catch (error) {
      return { text: "Error de comunicación con el servidor de IA." };
    }
  }

  public async generateImage(prompt: string): Promise<string> {
    if (!this.ai) throw new Error("AI no conectada");
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] }
      });
      const parts = response.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
      throw new Error("No image data");
    } catch (error) {
      throw error;
    }
  }
}

export const gemini = GeminiService.getInstance();
