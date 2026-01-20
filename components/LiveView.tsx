
import React, { useState, useEffect, useRef } from 'react';
import { gemini } from '../services/gemini';
import { LiveServerMessage, Blob } from '@google/genai';

// Implement audio decoding logic manually as per guidelines
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Implement audio encoding logic manually as per guidelines
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Standard raw PCM decoding as per guidelines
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

const LiveView: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [status, setStatus] = useState('Standby');
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    setIsConnecting(true);
    setStatus('Requesting microphone...');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

      const sessionPromise = gemini.connectLive({
        onopen: () => {
          setIsActive(true);
          setIsConnecting(false);
          setStatus('Nexus Live Connected');
          
          const source = inputCtx.createMediaStreamSource(stream);
          const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const int16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
            
            const pcmBlob: Blob = {
              // Fix: Use the manual encode function to safely convert raw PCM bytes to base64
              data: encode(new Uint8Array(int16.buffer)),
              mimeType: 'audio/pcm;rate=16000',
            };
            
            sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputCtx.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
          const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio && audioContextRef.current) {
            const ctx = audioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const buffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }
          if (message.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onclose: () => stopSession(),
        onerror: (e: any) => {
          console.error(e);
          stopSession();
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (e) {
      console.error(e);
      setIsConnecting(false);
      setStatus('Connection Failed');
    }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    setIsActive(false);
    setIsConnecting(false);
    setStatus('Standby');
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-4xl mx-auto space-y-12 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-zinc-100 tracking-tight">Vocal Nexus Interface</h2>
        <p className="text-zinc-500 font-medium">Ultra-low latency real-time voice interaction.</p>
      </div>

      <div className="relative flex items-center justify-center">
        {/* Animated Rings */}
        {isActive && (
          <>
            <div className="absolute w-64 h-64 border-2 border-indigo-500/20 rounded-full animate-ping" />
            <div className="absolute w-80 h-80 border border-violet-500/10 rounded-full animate-[ping_3s_infinite]" />
          </>
        )}

        <button
          onClick={isActive ? stopSession : startSession}
          disabled={isConnecting}
          className={`relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-2xl ${
            isActive 
              ? 'bg-zinc-100 text-zinc-950 scale-110' 
              : 'bg-zinc-900 border border-zinc-800 text-zinc-100 hover:border-indigo-500/50'
          }`}
        >
          {isConnecting ? (
            <svg className="animate-spin h-10 w-10" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <>
              <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={isActive ? "M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10l6 2-6 2V10z" : "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"} />
              </svg>
              <span className="text-xs font-bold uppercase tracking-widest">{isActive ? 'Terminate' : 'Initiate'}</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-col items-center space-y-3">
        <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border transition-colors ${
          isActive ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400' : 'bg-zinc-900 border-zinc-800 text-zinc-500'
        }`}>
          {status}
        </div>
        {isActive && (
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-1 h-4 bg-indigo-500 rounded-full animate-pulse" style={{ animationDelay: `${i * 150}ms`, height: `${Math.random() * 20 + 10}px` }} />
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full text-zinc-500 text-xs">
        <div className="p-4 bg-zinc-900/30 border border-zinc-800/50 rounded-xl">
          <p className="font-bold text-zinc-400 mb-1">Low Latency</p>
          Powered by Gemini 2.5 Native Audio for immediate responses.
        </div>
        <div className="p-4 bg-zinc-900/30 border border-zinc-800/50 rounded-xl">
          <p className="font-bold text-zinc-400 mb-1">Adaptive Audio</p>
          Dynamic noise reduction and clear speech synthesis.
        </div>
        <div className="p-4 bg-zinc-900/30 border border-zinc-800/50 rounded-xl">
          <p className="font-bold text-zinc-400 mb-1">Encrypted</p>
          End-to-end processing for secure workspace conversations.
        </div>
      </div>
    </div>
  );
};

export default LiveView;
