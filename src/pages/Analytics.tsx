import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { BarChart3, TrendingUp, BrainCircuit, Zap, Clock, Calendar, ChevronRight, Info, Download, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const focusData7Days = [
  { day: 'Mon', score: 65 },
  { day: 'Tue', score: 78 },
  { day: 'Wed', score: 85 },
  { day: 'Thu', score: 70 },
  { day: 'Fri', score: 92 },
  { day: 'Sat', score: 60 },
  { day: 'Sun', score: 55 },
];

const focusData30Days = [
  { day: 'W1', score: 72 },
  { day: 'W2', score: 84 },
  { day: 'W3', score: 68 },
  { day: 'W4', score: 91 },
];

const distributionData = [
  { name: 'Deep Focus', value: 45, color: '#7B5CFF' },
  { name: 'Flow State', value: 25, color: '#5EE0FF' },
  { name: 'Creative', value: 15, color: '#FF5CE1' },
  { name: 'Recovery', value: 15, color: '#ffffff20' },
];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('7d');
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const currentData = timeRange === '7d' ? focusData7Days : focusData30Days;

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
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
      pdf.save(`sonaflow-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div ref={reportRef} className="space-y-8 pb-20 p-4 md:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Detailed Analytics</h1>
          <p className="text-white/60">Deep dive into your cognitive performance metrics.</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-white/5 border border-white/10 rounded-xl p-1">
            <button 
              onClick={() => setTimeRange('7d')}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                timeRange === '7d' ? "bg-neural-purple text-white glow-purple" : "text-white/40 hover:text-white"
              )}
            >
              7 Days
            </button>
            <button 
              onClick={() => setTimeRange('30d')}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                timeRange === '30d' ? "bg-neural-purple text-white glow-purple" : "text-white/40 hover:text-white"
              )}
            >
              30 Days
            </button>
          </div>
          <button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-xl text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
          >
            {isExporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Focus Score Chart */}
        <div className="lg:col-span-2 glass-card p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Daily Focus Score</h3>
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
              <TrendingUp className="w-4 h-4" />
              +12.4% vs last week
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="day" stroke="#ffffff20" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff20" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#16161E', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {currentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.score > 80 ? '#7B5CFF' : entry.score > 60 ? '#5EE0FF' : '#ffffff20'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Session Distribution */}
        <div className="glass-card p-8 flex flex-col">
          <h3 className="text-xl font-bold mb-8">Session Distribution</h3>
          <div className="flex-1 flex items-center justify-center">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#16161E', border: '1px solid #ffffff10', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-3 mt-6">
            {distributionData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-white/60">{item.name}</span>
                </div>
                <span className="text-xs font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Total Focus Time', value: '42h 15m', icon: Clock, color: 'text-neural-purple' },
          { label: 'Avg. Concentration', value: '8.2/10', icon: BrainCircuit, color: 'text-cognition-blue' },
          { label: 'Recovery Sessions', value: '18', icon: Zap, color: 'text-neural-pink' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 flex items-center gap-6">
            <div className={cn("p-4 rounded-2xl bg-white/5", stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-white/40 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Cognitive Score Breakdown */}
      <div className="glass-card p-8">
        <h3 className="text-xl font-bold mb-8">Cognitive Score Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {[
            { label: 'Mental Clarity', value: 85, color: 'bg-neural-purple' },
            { label: 'Stress Resilience', value: 72, color: 'bg-cognition-blue' },
            { label: 'Information Processing', value: 91, color: 'bg-neural-pink' },
            { label: 'Creative Fluidity', value: 64, color: 'bg-orange-500' },
          ].map((metric, i) => (
            <div key={i} className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-sm font-medium">{metric.label}</span>
                <span className="text-xs font-bold text-white/40">{metric.value}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: `${metric.value}%` }}
                  viewport={{ once: true }}
                  className={cn("h-full", metric.color)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
