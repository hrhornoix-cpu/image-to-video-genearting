
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { GeneratedImage } from '../types';

const ImageStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<GeneratedImage[]>([]);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const url = await geminiService.generateImage(prompt);
      const newImg: GeneratedImage = {
        id: Date.now().toString(),
        url,
        prompt
      };
      setHistory([newImg, ...history]);
      setPrompt('');
    } catch (err) {
      console.error(err);
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="glass p-8 rounded-3xl border border-white/10 shadow-2xl">
        <h3 className="text-2xl font-bold mb-6">Visual Artist Studio</h3>
        <div className="space-y-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your visual masterpiece in detail... (e.g., A cybernetic lighthouse on a crystalline planet, 4k, cinematic lighting)"
            className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
          />
          <div className="flex justify-between items-center">
            <div className="text-xs text-gray-500">
              Model: Gemini 3 Pro Image (1K/2K support)
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <span>Generate Image</span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isGenerating && (
          <div className="aspect-square glass rounded-3xl overflow-hidden animate-pulse flex items-center justify-center border-2 border-dashed border-white/10">
            <div className="text-center">
              <div className="text-3xl mb-2">🎨</div>
              <p className="text-sm text-gray-400">Dreaming of your image...</p>
            </div>
          </div>
        )}
        {history.map((img) => (
          <div key={img.id} className="group relative aspect-square glass rounded-3xl overflow-hidden border border-white/10 transition-transform hover:scale-[1.02]">
            <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
              <p className="text-sm line-clamp-3 mb-4">{img.prompt}</p>
              <button 
                onClick={() => {
                   const link = document.createElement('a');
                   link.href = img.url;
                   link.download = `gemini-art-${img.id}.png`;
                   link.click();
                }}
                className="w-full py-2 bg-white text-black rounded-lg font-bold text-sm"
              >
                Download PNG
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageStudio;
