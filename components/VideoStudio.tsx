
import React, { useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';

const VideoStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    if (typeof (window as any).aistudio !== 'undefined') {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    }
  };

  const handleSelectKey = async () => {
    if (typeof (window as any).aistudio !== 'undefined') {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true); // Assume success per instructions
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isPending) return;

    setIsPending(true);
    setStatus('Initializing Veo pipeline...');
    setVideoUrl(null);

    try {
      let operation = await geminiService.generateVideo(prompt);
      
      while (!operation.done) {
        setStatus('Synthesizing frames... This may take a few minutes.');
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await geminiService.getOperation(operation);
      }

      const downloadLink = (operation as any).response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        setStatus('Finalizing video file...');
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
        setStatus('Generation complete!');
      } else {
        throw new Error("No video generated");
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('Requested entity was not found')) {
        setHasKey(false);
        alert("Please re-select your API key (entity not found).");
      } else {
        setStatus('Error: Video generation failed.');
      }
    } finally {
      setIsPending(false);
    }
  };

  if (!hasKey) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] glass rounded-3xl p-12 text-center">
        <div className="text-6xl mb-6">🔒</div>
        <h3 className="text-3xl font-bold mb-4">Paid API Key Required</h3>
        <p className="text-gray-400 max-w-md mb-8">
          Veo video generation requires a paid GCP project API key. 
          Please link your project to continue.
        </p>
        <button 
          onClick={handleSelectKey}
          className="px-10 py-4 bg-blue-600 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/40"
        >
          Select API Key
        </button>
        <a 
          href="https://ai.google.dev/gemini-api/docs/billing" 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-6 text-sm text-blue-400 hover:underline"
        >
          View Billing Documentation
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />
        <h3 className="text-2xl font-bold mb-6">Motion Director Studio</h3>
        <div className="space-y-6">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Script your cinematic vision... (e.g., A panoramic drone shot of a neon city submerged in bioluminescent water, 4k, highly detailed)"
            className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-orange-500 text-lg"
          />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-gray-500">Model: Veo 3.1 Fast Generate</p>
              <p className="text-[10px] text-orange-400">1080p · 16:9 · Cinematic</p>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isPending || !prompt.trim()}
              className="px-8 py-3 bg-gradient-to-r from-amber-600 to-orange-600 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
            >
              {isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <span>Director's Cut</span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl overflow-hidden min-h-[400px] flex items-center justify-center border border-white/10">
        {videoUrl ? (
          <video src={videoUrl} controls autoPlay loop className="w-full h-auto" />
        ) : isPending ? (
          <div className="text-center p-12 space-y-6">
            <div className="flex justify-center space-x-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-4 h-4 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
            <p className="text-xl font-medium text-orange-400">{status}</p>
            <p className="text-sm text-gray-500 max-w-sm">Video generation typically takes 1-3 minutes. Please do not refresh the page.</p>
          </div>
        ) : (
          <div className="text-center space-y-4 opacity-50">
            <div className="text-6xl">🎬</div>
            <p className="text-gray-400">Enter a prompt above to generate cinematic video.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoStudio;
