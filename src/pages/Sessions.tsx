import { useState } from 'react';
import { motion } from 'motion/react';
import { Headphones, Play, Clock, BrainCircuit, Zap, Moon, Flame, BookOpen, Filter, Search, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { SessionType } from '../types';
import { useNeuralAudio } from '../contexts/NeuralAudioContext';

const sessions = [
  { id: '1', title: 'Deep Focus Alpha', type: 'Deep Focus', duration: 2700, freq: 10, desc: 'Alpha waves for sustained concentration and flow.', icon: BrainCircuit, color: 'text-neural-purple', waveType: 'Alpha' },
  { id: '2', title: 'Flow State Beta', type: 'Flow State', duration: 3600, freq: 15, desc: 'Beta frequencies to enter the high-performance zone.', icon: Flame, color: 'text-orange-500', waveType: 'Beta' },
  { id: '3', title: 'Creative Insight Theta', type: 'Creative Mode', duration: 1800, freq: 6, desc: 'Theta waves to unlock subconscious creativity.', icon: Zap, color: 'text-cognition-blue', waveType: 'Theta' },
  { id: '4', title: 'Neural Recovery Delta', type: 'Cognitive Recovery', duration: 1200, freq: 2, desc: 'Deep delta stimulation for mental reset and recovery.', icon: Moon, color: 'text-neural-pink', waveType: 'Delta' },
  { id: '5', title: 'Rapid Learning Gamma', type: 'Learning Mode', duration: 2400, freq: 40, desc: 'High gamma frequencies for information processing.', icon: BookOpen, color: 'text-emerald-400', waveType: 'Gamma' },
  { id: '6', title: 'Zen Focus', type: 'Deep Focus', duration: 3000, freq: 8, desc: 'Low alpha waves for calm, steady productivity.', icon: BrainCircuit, color: 'text-neural-purple', waveType: 'Alpha' },
];

export default function Sessions() {
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const { setActiveSignature, setIsPlaying } = useNeuralAudio();

  const handleStartSession = (session: any) => {
    setActiveSignature({
      frequency: session.freq,
      waveType: session.waveType as any,
      intensity: 80,
      description: session.title
    });
    setIsPlaying(true);
  };

  const filteredSessions = sessions.filter(s => 
    (filter === 'All' || s.type === filter) &&
    (s.title.toLowerCase().includes(search.toLowerCase()))
  );

  const categories = ['All', 'Deep Focus', 'Flow State', 'Creative Mode', 'Cognitive Recovery', 'Learning Mode'];

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Audio Sessions</h1>
          <p className="text-white/60">Choose a neuro-stimulation program tailored to your current goal.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <input 
              type="text" 
              placeholder="Search sessions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm focus:border-neural-purple outline-none transition-colors w-64"
            />
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-all",
              filter === cat 
                ? "bg-neural-purple border-neural-purple text-white glow-purple" 
                : "bg-white/5 border-white/10 text-white/60 hover:border-white/20 hover:text-white"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSessions.map((session, i) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card group overflow-hidden flex flex-col"
          >
            <div className="p-8 flex-1">
              <div className="flex items-center justify-between mb-6">
                <div className={cn("p-3 rounded-xl bg-white/5", session.color)}>
                  <session.icon className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2 text-xs text-white/40 font-mono">
                  <Clock className="w-3 h-3" />
                  {Math.floor(session.duration / 60)}:00
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2 group-hover:text-cognition-blue transition-colors">{session.title}</h3>
              <p className="text-sm text-white/60 leading-relaxed mb-6">{session.desc}</p>
              
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Neural Freq</span>
                    <span className="text-[10px] text-cognition-blue font-mono">{session.freq}Hz</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cognition-blue" 
                      style={{ width: `${(session.freq / 40) * 100}%` }} 
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => handleStartSession(session)}
              className="w-full py-4 bg-white/5 border-t border-white/10 flex items-center justify-center gap-2 font-bold text-sm group-hover:bg-neural-purple transition-all group-hover:text-white active:scale-95"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Session
            </button>
          </motion.div>
        ))}
      </div>

      {/* AI Recommendation Banner */}
      <div className="glass-card p-10 neural-gradient relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-4">
            <BrainCircuit className="w-3 h-3" /> AI Recommendation
          </div>
          <h2 className="text-3xl font-bold mb-4 tracking-tight">Need a cognitive reset?</h2>
          <p className="text-white/80 leading-relaxed">
            Our AI analyzed your recent workload and stress levels. We recommend a 20-minute 
            <span className="font-bold"> Neural Recovery Delta</span> session to prevent burnout.
          </p>
        </div>
        <button 
          onClick={() => handleStartSession(sessions[3])}
          className="relative z-10 px-8 py-4 bg-white text-black font-bold rounded-2xl hover:scale-105 transition-transform flex items-center gap-3 shrink-0 active:scale-95"
        >
          Start Recommended Session <ChevronRight className="w-5 h-5" />
        </button>
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/10 blur-[100px] rounded-full" />
      </div>
    </div>
  );
}
