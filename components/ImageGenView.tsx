
import React, { useState } from 'react';
import { GeneratedImage } from '../types';
import { gemini } from '../services/gemini';

interface ImageGenViewProps {
  images: GeneratedImage[];
  onAddImage: (image: GeneratedImage) => void;
}

const ImageGenView: React.FC<ImageGenViewProps> = ({ images, onAddImage }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const imageUrl = await gemini.generateImage(prompt);
      if (imageUrl) {
        onAddImage({
          id: Date.now().toString(),
          url: imageUrl,
          prompt: prompt,
          timestamp: Date.now()
        });
        setPrompt('');
      }
    } catch (error) {
      console.error('Generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 backdrop-blur-sm">
        <h2 className="text-2xl font-bold text-zinc-100 mb-2">Visual AI Lab</h2>
        <p className="text-zinc-500 mb-6">Describe an image and let Gemini 2.5 Flash Image bring it to life.</p>
        
        <form onSubmit={handleGenerate} className="flex flex-col gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cinematic shot of a futuristic neon city in the clouds, high detail, 8k..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-5 py-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all text-zinc-100 placeholder-zinc-700 resize-none"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating}
            className="self-end px-8 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 rounded-xl text-white font-semibold shadow-lg shadow-indigo-500/20 transition-all transform active:scale-95 flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : 'Generate Art'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((img) => (
          <div key={img.id} className="group relative bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all">
            <img src={img.url} alt={img.prompt} className="w-full aspect-square object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
              <p className="text-sm text-zinc-200 line-clamp-2 italic">"{img.prompt}"</p>
              <div className="mt-3 flex gap-2">
                <button 
                  onClick={() => window.open(img.url)}
                  className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {images.length === 0 && !isGenerating && (
        <div className="h-64 border-2 border-dashed border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-zinc-600">
          <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>Your creative gallery is empty</p>
        </div>
      )}
    </div>
  );
};

export default ImageGenView;
