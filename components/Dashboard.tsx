
import React from 'react';
import { AppView } from '../types';

interface DashboardProps {
  onViewChange: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onViewChange }) => {
  const cards = [
    {
      id: 'chat',
      title: 'Expert Reasoning',
      desc: 'Deep research, complex coding, and strategic analysis with Gemini 3 Pro.',
      icon: '🧠',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      id: 'image',
      title: 'Visual Arts',
      desc: 'High-fidelity 2K/4K image generation with professional grade aesthetic control.',
      icon: '🌈',
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'video',
      title: 'Motion Studio',
      desc: 'Generate cinematic videos with Veo 3.1. High resolution and temporal consistency.',
      icon: '📹',
      color: 'from-amber-500 to-orange-500'
    },
    {
      id: 'live',
      title: 'Real-time Voice',
      desc: 'Low-latency natural conversations. Multimodal audio-visual interaction.',
      icon: '🎙️',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  return (
    <div className="space-y-12">
      <header>
        <h2 className="text-4xl font-bold mb-4">Welcome to Gemini Ultra Studio</h2>
        <p className="text-gray-400 max-w-2xl text-lg">
          Harness the world's most capable AI models to build, create, and reason at the speed of thought. 
          Select a studio tool below to get started.
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-6">
        {cards.map((card) => (
          <div 
            key={card.id}
            onClick={() => onViewChange(card.id as AppView)}
            className="group glass p-8 rounded-3xl cursor-pointer hover:border-blue-500/50 transition-all hover:scale-[1.02]"
          >
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center text-3xl mb-6 shadow-lg`}>
              {card.icon}
            </div>
            <h3 className="text-2xl font-bold mb-3 group-hover:text-blue-400 transition-colors">{card.title}</h3>
            <p className="text-gray-400 mb-6 leading-relaxed">{card.desc}</p>
            <div className="flex items-center text-blue-400 font-medium group-hover:translate-x-2 transition-transform">
              Launch Studio 
              <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      <section className="glass rounded-3xl p-8 border-white/5">
        <h4 className="text-xl font-semibold mb-6">Recent Activity</h4>
        <div className="flex items-center justify-center h-40 text-gray-500 border-2 border-dashed border-white/5 rounded-2xl">
          Your creative history will appear here.
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
