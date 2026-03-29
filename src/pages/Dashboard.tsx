import { motion } from 'motion/react';
import { Zap, Flame, Moon, BrainCircuit, TrendingUp, AlertCircle, ChevronRight, Play, Sparkles, Download, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../store/useStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useNeuralAudio } from '../contexts/NeuralAudioContext';
import { useState, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const allData = [
  { name: 'Mon', focus: 65, energy: 80 },
  { name: 'Tue', focus: 78, energy: 70 },
  { name: 'Wed', focus: 85, energy: 75 },
  { name: 'Thu', focus: 70, energy: 60 },
  { name: 'Fri', focus: 92, energy: 85 },
  { name: 'Sat', focus: 60, energy: 90 },
  { name: 'Sun', focus: 55, energy: 95 },
];

const last7DaysData = [
  { name: 'Day 1', focus: 70, energy: 75 },
  { name: 'Day 2', focus: 82, energy: 65 },
  { name: 'Day 3', focus: 75, energy: 80 },
  { name: 'Day 4', focus: 88, energy: 70 },
  { name: 'Day 5', focus: 95, energy: 90 },
  { name: 'Day 6', focus: 80, energy: 85 },
  { name: 'Day 7', focus: 85, energy: 80 },
];

export default function Dashboard({ onOpenAssessment }: { onOpenAssessment?: () => void }) {
  const { user } = useStore();
  const { setActiveSignature, setIsPlaying } = useNeuralAudio();
  const [timeRange, setTimeRange] = useState<'7d' | 'all'>('all');
  const [isExporting, setIsExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const hasData = false; // For now, let's assume new users have no data. In a real app, this would come from Firestore.
  const data = hasData ? (timeRange === '7d' ? last7DaysData : allData) : [];

  const quickSessions = [
    { title: 'Deep Work', wave: 'Alpha', freq: 10.5, icon: BrainCircuit, color: 'text-cognition-blue', bg: 'bg-cognition-blue/10' },
    { title: 'Power Nap', wave: 'Delta', freq: 2.5, icon: Moon, color: 'text-neural-pink', bg: 'bg-neural-pink/10' },
    { title: 'Peak State', wave: 'Gamma', freq: 40.0, icon: Zap, color: 'text-neural-purple', bg: 'bg-neural-purple/10' },
    { title: 'Creative', wave: 'Theta', freq: 6.5, icon: Sparkles, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  ];

  const handleQuickStart = (session: any) => {
    setActiveSignature({
      frequency: session.freq,
      waveType: session.wave as any,
      intensity: 80,
      description: `Quick ${session.title} Session`
    });
    setIsPlaying(true);
  };

  const exportToPDF = async () => {
    if (!dashboardRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(dashboardRef.current, {
        backgroundColor: '#0a0a0f',
        scale: 2,
        logging: false,
        useCORS: true,
        onclone: (clonedDoc) => {
          // Fix for html2canvas not supporting oklab/oklch colors
          const elements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i] as HTMLElement;
            
            // 1. Fix for Tailwind v4 oklab gradients
            // Tailwind v4 uses "to bottom right in oklab" which html2canvas fails on
            const bgImage = window.getComputedStyle(el).backgroundImage;
            if (bgImage && bgImage.includes('oklab')) {
              // Simplify the gradient for the PDF export
              el.style.backgroundImage = 'linear-gradient(to bottom right, #7B5CFF, #5EE0FF, #FF5CE1)';
            }

            // 2. Fix for other oklab/oklch properties
            const style = window.getComputedStyle(el);
            const colorProps = ['color', 'backgroundColor', 'borderColor', 'fill', 'stroke'];
            colorProps.forEach(prop => {
              const value = (el.style as any)[prop] || style.getPropertyValue(prop);
              if (value && (value.includes('oklab') || value.includes('oklch'))) {
                // Replace with a safe fallback
                if (prop === 'color') (el.style as any)[prop] = '#ffffff';
                else if (prop === 'backgroundColor') (el.style as any)[prop] = 'rgba(255, 255, 255, 0.05)';
                else (el.style as any)[prop] = 'rgba(255, 255, 255, 0.1)';
              }
            });
          }
        }
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('sonaflow-report.pdf');
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div ref={dashboardRef} className="space-y-8 pb-12">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="text-white/60">
            {hasData ? (
              <>Your cognitive performance is <span className="text-cognition-blue font-medium">12% higher</span> than last week.</>
            ) : (
              <>Welcome to your first neural experience. Start a session to begin tracking your cognitive performance.</>
            )}
          </p>
        </div>
        <div className="flex gap-4">
          {hasData && (
            <button 
              onClick={exportToPDF}
              disabled={isExporting}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-2 text-sm font-bold disabled:opacity-50"
            >
              <Download className={cn("w-4 h-4", isExporting && "animate-bounce")} />
              {isExporting ? 'Exporting...' : 'Export PDF'}
            </button>
          )}
          <div className="glass-card px-6 py-3 flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Daily Goal</p>
              <p className="text-sm font-bold">{hasData ? '32 / 45 min' : '0 / 45 min'}</p>
            </div>
            <div className="w-12 h-12 relative">
              <svg className="w-full h-full -rotate-90">
                <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/5" />
                <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="4" className="text-neural-purple" strokeDasharray="125.6" strokeDashoffset={125.6 * (1 - (hasData ? 32/45 : 0))} />
              </svg>
              <Flame className="w-4 h-4 text-neural-purple absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
          <button 
            onClick={onOpenAssessment}
            className="px-6 py-3 glass-card hover:bg-white/10 transition-colors flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-neural-pink" />
            <span>Assessment</span>
          </button>
        </div>
      </div>

      {/* Quick Start Presets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickSessions.map((session, i) => (
          <motion.button
            key={i}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleQuickStart(session)}
            className="glass-card p-4 flex items-center gap-4 hover:border-white/20 transition-all text-left"
          >
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", session.bg)}>
              <session.icon className={cn("w-5 h-5", session.color)} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white/40">{session.wave}</p>
              <p className="font-bold text-sm">{session.title}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Focus Score', value: '84', icon: BrainCircuit, color: 'text-neural-purple', trend: '+5%' },
          { label: 'Energy Level', value: '72%', icon: Zap, color: 'text-cognition-blue', trend: '-2%' },
          { label: 'Stress Level', value: 'Low', icon: Moon, color: 'text-neural-pink', trend: 'Stable' },
          { label: 'Flow Sessions', value: '12', icon: Flame, color: 'text-orange-500', trend: '+3' },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-2 rounded-lg bg-white/5", kpi.color)}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <span className={cn("text-xs font-bold px-2 py-1 rounded-full bg-white/5", 
                kpi.trend.startsWith('+') ? 'text-emerald-400' : 
                kpi.trend.startsWith('-') ? 'text-red-400' : 'text-white/40'
              )}>
                {kpi.trend}
              </span>
            </div>
            <h3 className="text-white/40 text-sm font-medium mb-1">{kpi.label}</h3>
            <p className="text-3xl font-bold tracking-tighter">{kpi.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 glass-card p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Performance Trends</h3>
            <div className="flex items-center gap-6">
              <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                <button 
                  onClick={() => setTimeRange('7d')}
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", timeRange === '7d' ? "bg-neural-purple text-white shadow-lg" : "text-white/40 hover:text-white")}
                >
                  Last 7 Days
                </button>
                <button 
                  onClick={() => setTimeRange('all')}
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", timeRange === 'all' ? "bg-neural-purple text-white shadow-lg" : "text-white/40 hover:text-white")}
                >
                  All Time
                </button>
              </div>
              <div className="hidden md:flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-neural-purple" />
                  <span className="text-xs text-white/60">Focus</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cognition-blue" />
                  <span className="text-xs text-white/60">Energy</span>
                </div>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7B5CFF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#7B5CFF" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5EE0FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#5EE0FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#16161E', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="focus" stroke="#7B5CFF" strokeWidth={3} fillOpacity={1} fill="url(#colorFocus)" />
                <Area type="monotone" dataKey="energy" stroke="#5EE0FF" strokeWidth={3} fillOpacity={1} fill="url(#colorEnergy)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      {/* AI Insights */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-cognition-blue" />
            AI Productivity Insights
          </h3>
          <div className="space-y-4">
            {[
              { 
                title: "Optimal Focus Window", 
                desc: "Your focus peaks between 9:00 AM and 11:30 AM. Schedule deep work then.",
                type: "insight",
                action: () => setTimeRange('all')
              },
              { 
                title: "Cognitive Fatigue Warning", 
                desc: "You've been in high-focus sessions for 3 hours. Take a 15-min recovery break.",
                type: "warning",
                action: () => handleQuickStart(quickSessions[1]) // Power Nap
              },
              { 
                title: "Recommended Session", 
                desc: "Based on your current stress, 'Alpha Wave Recovery' is recommended.",
                type: "action",
                action: () => handleQuickStart(quickSessions[0]) // Deep Work
              }
            ].map((insight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                onClick={insight.action}
                className="glass-card p-5 relative overflow-hidden group cursor-pointer hover:border-white/20 transition-colors active:scale-95"
              >
                <div className={cn("absolute top-0 left-0 w-1 h-full", 
                  insight.type === 'warning' ? 'bg-neural-pink' : 
                  insight.type === 'action' ? 'bg-cognition-blue' : 'bg-neural-purple'
                )} />
                <h4 className="font-bold text-sm mb-1">{insight.title}</h4>
                <p className="text-xs text-white/60 leading-relaxed">{insight.desc}</p>
                <ChevronRight className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-white/20 group-hover:text-white transition-colors" />
              </motion.div>
            ))}
          </div>

          <div className="glass-card p-6 neural-gradient relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2">Ready for Deep Focus?</h3>
              <p className="text-sm text-white/80 mb-4">Start your personalized 45-minute neural stimulation session.</p>
              <button 
                onClick={() => handleQuickStart(quickSessions[0])}
                className="w-full py-3 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-lg"
              >
                <Play className="w-4 h-4 fill-black" /> Start Session
              </button>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 blur-3xl rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
