import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  Zap, 
  Waves, 
  Music, 
  Play, 
  Pause, 
  Save, 
  Sparkles,
  BrainCircuit,
  Heart,
  Wind
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useNeuralAudio } from '../contexts/NeuralAudioContext';

export default function NeuralLab() {
  const { setActiveSignature, isPlaying, setIsPlaying, activeSignature } = useNeuralAudio();
  const [params, setParams] = useState({
    frequency: 10.5,
    waveType: 'Alpha',
    intensity: 70,
    bpm: 60,
    stressLevel: 30,
    description: 'Custom Neural Signature'
  });

  const waveTypes = [
    { name: 'Delta', range: '0.5-4 Hz', color: 'bg-red-500' },
    { name: 'Theta', range: '4-8 Hz', color: 'bg-orange-500' },
    { name: 'Alpha', range: '8-13 Hz', color: 'bg-emerald-500' },
    { name: 'Beta', range: '13-30 Hz', color: 'bg-blue-500' },
    { name: 'Gamma', range: '30-100 Hz', color: 'bg-purple-500' },
  ];

  const handleApply = () => {
    setActiveSignature({
      ...params,
      description: `Manual Lab: ${params.waveType} @ ${params.frequency}Hz`
    });
    setIsPlaying(true);
  };

  return (
    <div className="space-y-8 pb-20 px-4 md:px-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Neural Lab</h1>
          <p className="text-white/60">Manually synthesize and fine-tune your cognitive soundscapes.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleApply}
            className="px-6 py-3 bg-neural-purple text-white font-bold rounded-xl flex items-center gap-2 glow-purple hover:scale-105 transition-transform"
          >
            {isPlaying && activeSignature?.description.startsWith('Manual Lab') ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying && activeSignature?.description.startsWith('Manual Lab') ? 'Pause Lab' : 'Apply & Play'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Parameters Section */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-8 space-y-10">
            {/* Wave Type Selection */}
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                <Waves className="w-4 h-4" /> Neural Wave Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {waveTypes.map((type) => (
                  <button
                    key={type.name}
                    onClick={() => setParams({ ...params, waveType: type.name })}
                    className={cn(
                      "p-4 rounded-2xl border transition-all text-center space-y-2",
                      params.waveType === type.name 
                        ? "bg-neural-purple/20 border-neural-purple text-white" 
                        : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                    )}
                  >
                    <div className={cn("w-2 h-2 rounded-full mx-auto", type.color)} />
                    <p className="text-xs font-bold">{type.name}</p>
                    <p className="text-[8px] opacity-60">{type.range}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Frequency (Hz)
                    </label>
                    <span className="text-sm font-mono text-neural-purple">{params.frequency} Hz</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" max="100" step="0.1"
                    value={params.frequency}
                    onChange={(e) => setParams({ ...params, frequency: parseFloat(e.target.value) })}
                    className="w-full accent-neural-purple"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                      <Activity className="w-4 h-4" /> Intensity (%)
                    </label>
                    <span className="text-sm font-mono text-neural-purple">{params.intensity}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100"
                    value={params.intensity}
                    onChange={(e) => setParams({ ...params, intensity: parseInt(e.target.value) })}
                    className="w-full accent-neural-purple"
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                      <Music className="w-4 h-4" /> BPM (Tempo)
                    </label>
                    <span className="text-sm font-mono text-cognition-blue">{params.bpm} BPM</span>
                  </div>
                  <input 
                    type="range" 
                    min="40" max="180"
                    value={params.bpm}
                    onChange={(e) => setParams({ ...params, bpm: parseInt(e.target.value) })}
                    className="w-full accent-cognition-blue"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                      <Heart className="w-4 h-4" /> Stress Level (%)
                    </label>
                    <span className="text-sm font-mono text-neural-pink">{params.stressLevel}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100"
                    value={params.stressLevel}
                    onChange={(e) => setParams({ ...params, stressLevel: parseInt(e.target.value) })}
                    className="w-full accent-neural-pink"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Visualizer Placeholder */}
          <div className="glass-card p-8 h-48 flex items-center gap-2">
            {Array.from({ length: 40 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: isPlaying ? [10, Math.random() * 80 + 20, 10] : 10,
                  opacity: isPlaying ? [0.2, 0.8, 0.2] : 0.2
                }}
                transition={{ 
                  duration: 1.5, 
                  repeat: Infinity, 
                  delay: i * 0.05,
                  ease: "easeInOut"
                }}
                className="flex-1 bg-neural-purple rounded-full"
              />
            ))}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5 text-neural-purple" />
              <h3 className="font-bold">Lab Presets</h3>
            </div>
            <div className="space-y-2">
              {[
                { name: 'Deep Focus Alpha', freq: 10.5, type: 'Alpha', bpm: 60 },
                { name: 'High Energy Gamma', freq: 40.0, type: 'Gamma', bpm: 120 },
                { name: 'Creative Theta', freq: 6.5, type: 'Theta', bpm: 80 },
                { name: 'Recovery Delta', freq: 2.5, type: 'Delta', bpm: 50 },
              ].map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setParams({ ...params, frequency: preset.freq, waveType: preset.type, bpm: preset.bpm })}
                  className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-left hover:bg-white/10 transition-all flex items-center justify-between group"
                >
                  <span className="text-xs font-bold text-white/60 group-hover:text-white">{preset.name}</span>
                  <Play className="w-3 h-3 text-white/20 group-hover:text-neural-purple" />
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 space-y-4 bg-neural-purple/5 border-neural-purple/20">
            <div className="flex items-center gap-3 mb-2">
              <BrainCircuit className="w-5 h-5 text-neural-purple" />
              <h3 className="font-bold">Neuro-Tips</h3>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              Lowering the <span className="text-cognition-blue font-bold">BPM</span> below your resting heart rate (usually 60-70) can help induce a state of deep relaxation and focus.
            </p>
            <p className="text-xs text-white/60 leading-relaxed">
              Increasing <span className="text-neural-purple font-bold">Frequency</span> to Gamma levels (30-100Hz) is associated with peak cognitive performance and rapid information processing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
