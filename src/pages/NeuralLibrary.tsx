import { motion } from 'motion/react';
import { Headphones, Play, Star, Clock, Trash2, Search, Filter, Sparkles, Lock } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNeuralAudio } from '../contexts/NeuralAudioContext';
import { useStore } from '../store/useStore';

const SAVED_SESSIONS = [
  {
    id: '1',
    title: 'Deep Focus Alpha',
    waveType: 'Alpha',
    frequency: 10.5,
    duration: '45:00',
    intensity: 85,
    isFavorite: true,
    isPro: false
  },
  {
    id: '2',
    title: 'Gamma Peak Performance',
    waveType: 'Gamma',
    frequency: 40.0,
    duration: '20:00',
    intensity: 95,
    isFavorite: true,
    isPro: true
  },
  {
    id: '3',
    title: 'Theta Creative Flow',
    waveType: 'Theta',
    frequency: 6.5,
    duration: '60:00',
    intensity: 70,
    isFavorite: false,
    isPro: false
  },
  {
    id: '4',
    title: 'Delta Deep Recovery',
    waveType: 'Delta',
    frequency: 2.5,
    duration: '30:00',
    intensity: 60,
    isFavorite: false,
    isPro: true
  }
];

export default function NeuralLibrary() {
  const { setActiveSignature, setIsPlaying } = useNeuralAudio();
  const { user } = useStore();

  const handlePlay = (session: any) => {
    if (session.isPro && user?.subscriptionStatus === 'Neural Free') {
      alert("This is a Pro session. Please upgrade to access.");
      return;
    }
    setActiveSignature({
      frequency: session.frequency,
      waveType: session.waveType as any,
      intensity: session.intensity,
      description: session.title
    });
    setIsPlaying(true);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Neural Library</h1>
          <p className="text-white/60">Your collection of personalized cognitive signatures.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input 
              type="text" 
              placeholder="Search signatures..."
              className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-neural-purple transition-colors"
              onChange={(e) => console.log('Searching:', e.target.value)}
            />
          </div>
          <button 
            onClick={() => alert("Filter options: Wave Type, Intensity, Date Created.")}
            className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors active:scale-95"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAVED_SESSIONS.map((session, i) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "glass-card p-6 group relative overflow-hidden",
              session.isPro && user?.subscriptionStatus === 'Neural Free' && "opacity-80"
            )}
          >
            <div className="flex justify-between items-start mb-6">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                session.waveType === 'Alpha' ? 'bg-cognition-blue/20 text-cognition-blue' :
                session.waveType === 'Gamma' ? 'bg-neural-purple/20 text-neural-purple' :
                session.waveType === 'Theta' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-neural-pink/20 text-neural-pink'
              )}>
                <Headphones className="w-6 h-6" />
              </div>
              <div className="flex gap-2">
                {session.isPro && (
                  <div className="px-2 py-1 rounded-md bg-neural-purple/20 border border-neural-purple/30 text-[10px] font-bold text-neural-purple flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> PRO
                  </div>
                )}
                <button 
                  onClick={() => alert("Signature added to favorites.")}
                  className={cn("p-2 rounded-lg transition-colors active:scale-90", session.isFavorite ? "text-yellow-500 bg-yellow-500/10" : "text-white/20 hover:text-white hover:bg-white/5")}
                >
                  <Star className="w-4 h-4" fill={session.isFavorite ? "currentColor" : "none"} />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-2">{session.title}</h3>
            <div className="flex items-center gap-4 text-xs text-white/40 mb-6">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {session.duration}
              </div>
              <div className="flex items-center gap-1 uppercase tracking-widest font-bold">
                {session.waveType} • {session.frequency}Hz
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => handlePlay(session)}
                className={cn(
                  "flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95",
                  session.isPro && user?.subscriptionStatus === 'Neural Free'
                    ? "bg-white/5 text-white/40 cursor-not-allowed"
                    : "bg-white text-black hover:scale-[1.02]"
                )}
              >
                {session.isPro && user?.subscriptionStatus === 'Neural Free' ? (
                  <><Lock className="w-3 h-3" /> Locked</>
                ) : (
                  <><Play className="w-3 h-3 fill-black" /> Play Session</>
                )}
              </button>
              <button 
                onClick={() => alert("Signature deleted from library.")}
                className="p-3 bg-white/5 border border-white/10 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar (Visual Only) */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5">
              <div className="h-full bg-neural-purple/30 w-1/3" />
            </div>
          </motion.div>
        ))}

        {/* Add New Card */}
        <button 
          onClick={() => alert("AI Signature Generator: Describe your desired mental state to generate a custom soundscape.")}
          className="glass-card p-6 border-dashed border-white/20 flex flex-col items-center justify-center gap-4 hover:border-neural-purple/50 hover:bg-neural-purple/5 transition-all group active:scale-95"
        >
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-neural-purple/20 transition-colors">
            <Sparkles className="w-6 h-6 text-white/20 group-hover:text-neural-purple" />
          </div>
          <div className="text-center">
            <h3 className="font-bold text-white/60 group-hover:text-white transition-colors">Generate New Signature</h3>
            <p className="text-xs text-white/40">Use AI to create a custom soundscape</p>
          </div>
        </button>
      </div>
    </div>
  );
}
