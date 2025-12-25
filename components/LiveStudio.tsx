
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { decodePCM, decodeAudioData } from '../services/geminiService';

const LiveStudio: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [status, setStatus] = useState('Standby');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const toggleConnection = async () => {
    if (isActive) {
      cleanup();
      setIsActive(false);
      setStatus('Standby');
      return;
    }

    try {
      setStatus('Connecting...');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = audioCtx;
      outputAudioContextRef.current = outAudioCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('Active');
            setIsActive(true);
            const source = audioCtx.createMediaStreamSource(stream);
            const scriptProcessor = audioCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              
              let binary = '';
              const bytes = new Uint8Array(int16.buffer);
              for (let i = 0; i < bytes.byteLength; i++) {
                binary += String.fromCharCode(bytes[i]);
              }
              const pcmData = btoa(binary);

              sessionPromise.then(session => {
                session.sendRealtimeInput({ 
                  media: { data: pcmData, mimeType: 'audio/pcm;rate=16000' } 
                });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(audioCtx.destination);
            (window as any)._sp = scriptProcessor; // Keep alive
          },
          onmessage: async (msg: any) => {
            const audioBase64 = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioBase64 && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBytes = decodePCM(audioBase64);
              const buffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
              
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (msg.serverContent?.outputTranscription) {
              setTranscription(prev => [...prev, `Assistant: ${msg.serverContent.outputTranscription.text}`]);
            }
            if (msg.serverContent?.inputTranscription) {
              setTranscription(prev => [...prev, `You: ${msg.serverContent.inputTranscription.text}`]);
            }
            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live Error', e);
            setStatus('Error');
          },
          onclose: () => {
            setStatus('Closed');
            setIsActive(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          systemInstruction: "You are a warm, human-like voice assistant. Be concise and friendly."
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (err) {
      console.error(err);
      setStatus('Failed to connect');
    }
  };

  const cleanup = () => {
    if (sessionRef.current) {
      sessionRef.current.then((s: any) => s.close());
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
  };

  useEffect(() => {
    return () => cleanup();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="glass p-10 rounded-[40px] text-center space-y-8 border-white/5">
        <div className="relative inline-block">
          <div className={`absolute inset-0 bg-green-500 rounded-full blur-3xl transition-opacity duration-1000 ${isActive ? 'opacity-30 animate-pulse' : 'opacity-0'}`} />
          <button 
            onClick={toggleConnection}
            className={`relative w-32 h-32 rounded-full flex items-center justify-center text-4xl shadow-2xl transition-all active:scale-95 ${
              isActive 
                ? 'bg-red-500 hover:bg-red-600 shadow-red-900/40' 
                : 'bg-green-600 hover:bg-green-500 shadow-green-900/40'
            }`}
          >
            {isActive ? '⏹️' : '🎙️'}
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="text-3xl font-bold">{isActive ? 'Voice Session Active' : 'Start Voice Chat'}</h3>
          <p className={`font-medium ${isActive ? 'text-green-400' : 'text-gray-500'}`}>Status: {status}</p>
        </div>

        <div className="h-64 glass rounded-3xl overflow-y-auto p-6 text-left space-y-4 border-white/5 bg-black/20">
          {transcription.length === 0 ? (
            <p className="text-gray-600 text-center mt-20">Transcriptions will appear here in real-time...</p>
          ) : (
            transcription.map((line, i) => (
              <div key={i} className={`p-3 rounded-xl text-sm ${line.startsWith('You:') ? 'bg-blue-600/20 text-blue-200' : 'bg-green-600/20 text-green-200'}`}>
                {line}
              </div>
            ))
          )}
        </div>

        <div className="flex justify-center space-x-8 text-xs text-gray-500">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>PCM 16kHz Mono</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <span>Low Latency (~200ms)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStudio;
