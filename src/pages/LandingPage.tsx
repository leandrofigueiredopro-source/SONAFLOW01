import { useState, useEffect, useRef } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import Logo from '../components/Logo';
import AuthModal from '../components/AuthModal';
import { BrainCircuit, Zap, Shield, Sparkles, ArrowRight, MousePointer2, Cpu, Activity, Globe, BarChart3, TrendingUp, Clock, DollarSign, Building2, Flame } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const comparisonData = [
  { month: 'Jan', withoutSona: 65, withSona: 65 },
  { month: 'Feb', withoutSona: 63, withSona: 68 },
  { month: 'Mar', withoutSona: 66, withSona: 75 },
  { month: 'Apr', withoutSona: 64, withSona: 82 },
  { month: 'May', withoutSona: 62, withSona: 88 },
  { month: 'Jun', withoutSona: 65, withSona: 92 },
];

export default function LandingPage() {
  const [workforceSize, setWorkforceSize] = useState(500);
  const [avgSalary, setAvgSalary] = useState(85000);
  const [annualRevenue, setAnnualRevenue] = useState(50000000);
  const [totalHours, setTotalHours] = useState(1920);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Neural Free');

  const productivityLossFactor = 0.21;
  const financialLoss = workforceSize * avgSalary * productivityLossFactor;
  const revenueImpact = annualRevenue * 0.025;
  const totalLoss = financialLoss + revenueImpact;

  const handleLogin = (plan: string = 'Neural Free') => {
    setSelectedPlan(plan);
    setIsAuthModalOpen(true);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="min-h-screen text-white overflow-x-hidden selection:bg-neural-purple/30">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-20 border-b border-white/5 backdrop-blur-xl z-50 flex items-center justify-between px-8 md:px-16">
        <Logo size="md" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
        <div className="hidden md:flex items-center gap-12 text-xs font-bold uppercase tracking-widest text-white/40">
          <a href="#features" className="hover:text-white transition-colors relative group">
            Features
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neural-purple transition-all group-hover:w-full" />
          </a>
          <a href="#roi" className="hover:text-white transition-colors relative group">
            ROI Calculator
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neural-purple transition-all group-hover:w-full" />
          </a>
          <a href="#pricing" className="hover:text-white transition-colors relative group">
            Pricing
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neural-purple transition-all group-hover:w-full" />
          </a>
          <a href="#faq" className="hover:text-white transition-colors relative group">
            FAQ
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-neural-purple transition-all group-hover:w-full" />
          </a>
        </div>
        <button 
          onClick={() => handleLogin()}
          className="px-6 py-2.5 bg-white text-black rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
        >
          Get Started
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-32 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm"
          >
            <div className="w-2 h-2 rounded-full bg-cognition-blue animate-pulse" />
            <span className="text-xs font-bold tracking-widest uppercase text-white/60">Neural Network v2.5 Active</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <Logo size="lg" className="mb-12" />
            <h1 className="text-[12vw] md:text-[10vw] font-black tracking-tighter mb-8 leading-[0.8] uppercase">
              <span className="block">Elevate</span>
              <span className="neural-gradient bg-clip-text text-transparent block">Cognition</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="max-w-2xl mx-auto text-lg md:text-xl text-white/40 mb-12 font-medium leading-relaxed"
          >
            The world's first AI-driven cognitive performance layer. 
            Sync your neural rhythms with adaptive stimulation.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <button
              onClick={() => handleLogin()}
              className="group relative px-10 py-5 bg-white text-black font-black rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95"
            >
              <div className="absolute inset-0 bg-neural-purple opacity-0 group-hover:opacity-10 transition-opacity" />
              <span className="relative flex items-center gap-3">
                ENTER THE FLOW <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            <button 
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-5 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition-all backdrop-blur-md active:scale-95"
            >
              EXPLORE TECH
            </button>
          </motion.div>
        </div>

        {/* Floating Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-neural-purple/10 blur-[120px] rounded-full -z-10 animate-pulse" />
      </section>

      {/* Trusted By Section */}
      <section className="py-20 border-y border-white/5 bg-white/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-8">
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-12">
            Pioneering Cognitive Performance for Global Leaders
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
            <div className="flex items-center gap-2 font-black text-xl italic">NEURALINK</div>
            <div className="flex items-center gap-2 font-black text-xl">OPENAI</div>
            <div className="flex items-center gap-2 font-black text-xl tracking-widest">G-X</div>
            <div className="flex items-center gap-2 font-black text-xl underline decoration-neural-purple">COGNIX</div>
            <div className="flex items-center gap-2 font-black text-xl">SYNTEX</div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-32 px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-black tracking-tighter uppercase mb-4">The <span className="text-neural-purple">Sona</span> Protocol</h2>
            <p className="text-white/40 font-medium">Three steps to cognitive dominance.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { step: '01', title: 'Neural Mapping', desc: 'Connect your cognitive profile and define your performance goals.', icon: BrainCircuit },
              { step: '02', title: 'Adaptive Sync', desc: 'Our AI generates real-time neural signatures that adapt to your brainwaves.', icon: Cpu },
              { step: '03', title: 'Flow State', desc: 'Enter deep focus instantly and maintain it for extended durations.', icon: Zap }
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative p-8 glass-card group hover:border-neural-purple/50 transition-all"
              >
                <div className="text-6xl font-black text-white/5 absolute -top-10 left-4 group-hover:text-neural-purple/10 transition-colors">
                  {item.step}
                </div>
                <div className="w-12 h-12 rounded-xl bg-neural-purple/10 flex items-center justify-center mb-6">
                  <item.icon className="w-6 h-6 text-neural-purple" />
                </div>
                <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">{item.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 px-8 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black tracking-tighter uppercase mb-4">Neural <span className="text-cognition-blue">Capabilities</span></h2>
          <p className="text-white/40 font-medium">Precision-engineered for the modern cognitive athlete.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="md:col-span-8 glass-card p-12 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <BrainCircuit className="w-32 h-32" />
            </div>
            <h3 className="text-4xl font-bold mb-6 tracking-tight">Adaptive Neural Stimulation</h3>
            <p className="text-xl text-white/40 max-w-xl leading-relaxed">
              Our proprietary AI models analyze your cognitive load in real-time, 
              adjusting binaural frequencies to maintain your peak flow state 
              without mental fatigue.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="md:col-span-4 glass-card p-12 bg-cognition-blue/5 border-cognition-blue/20"
          >
            <Zap className="w-12 h-12 text-cognition-blue mb-8" />
            <h3 className="text-2xl font-bold mb-4">Instant Recovery</h3>
            <p className="text-white/40 leading-relaxed">
              Reset your neural pathways in under 10 minutes with targeted delta wave sessions.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="md:col-span-4 glass-card p-12"
          >
            <Globe className="w-12 h-12 text-neural-purple mb-8" />
            <h3 className="text-2xl font-bold mb-4">Global Sync</h3>
            <p className="text-white/40 leading-relaxed">
              Connect with your team's collective focus rhythms for synchronized productivity.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="md:col-span-8 glass-card p-12 neural-gradient border-none"
          >
            <h3 className="text-4xl font-bold mb-6 tracking-tight">Enterprise Intelligence</h3>
            <p className="text-xl text-white/80 max-w-xl leading-relaxed">
              Unlock organizational insights. Measure the cognitive ROI of your workforce 
              and optimize team performance with data-driven neuroscience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section id="roi" className="py-32 px-8 bg-white/5 border-y border-white/10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold uppercase tracking-widest">
              Economic Impact Analysis
            </div>
            <h2 className="text-5xl font-black tracking-tighter leading-none uppercase">
              The Invisible <span className="text-red-500">Cognitive Debt</span>
            </h2>
            <p className="text-xl text-white/60 leading-relaxed">
              Untapped cognitive potential isn't just a missed opportunity—it's a measurable financial drain. 
              Modern workforces lose up to 40% of productive capacity to context switching and neural fatigue.
            </p>
            
            <div className="grid grid-cols-2 gap-8">
              <div className="p-6 glass-card border-red-500/20 bg-red-500/5">
                <p className="text-3xl font-black text-red-500 mb-1">$450B+</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Annual Global Loss</p>
              </div>
              <div className="p-6 glass-card border-orange-500/20 bg-orange-500/5">
                <p className="text-3xl font-black text-orange-500 mb-1">2.1 Hrs</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Daily Lost Focus / Employee</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card p-8 bg-black/40 relative"
          >
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-6">Interactive ROI Calculator</h3>
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span>Workforce Size</span>
                  <span className="text-cognition-blue">{workforceSize} Employees</span>
                </div>
                <input type="range" min="10" max="5000" step="10" value={workforceSize} onChange={(e) => setWorkforceSize(parseInt(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cognition-blue" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span>Avg. Annual Salary</span>
                  <span className="text-cognition-blue">{formatCurrency(avgSalary)}</span>
                </div>
                <input type="range" min="30000" max="250000" step="5000" value={avgSalary} onChange={(e) => setAvgSalary(parseInt(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cognition-blue" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span>Annual Revenue</span>
                  <span className="text-cognition-blue">{formatCurrency(annualRevenue)}</span>
                </div>
                <input type="range" min="1000000" max="500000000" step="1000000" value={annualRevenue} onChange={(e) => setAnnualRevenue(parseInt(e.target.value))} className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-cognition-blue" />
              </div>
              <div className="pt-6 border-t border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">Estimated Annual Cognitive Loss</p>
                <p className="text-6xl font-black tracking-tighter text-red-500 truncate">{formatCurrency(totalLoss)}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Productivity Comparison Chart */}
      <section className="py-32 px-8 max-w-7xl mx-auto">
        <div className="glass-card p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <BarChart3 className="w-64 h-64" />
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 relative z-10">
            <div>
              <h3 className="text-4xl font-black tracking-tighter mb-2 flex items-center gap-3 uppercase">
                Productivity <span className="text-cognition-blue">Comparison</span>
              </h3>
              <p className="text-white/40 text-sm font-medium">Simulated impact of SONAFLOW neural stimulation over 6 months.</p>
            </div>
            <div className="flex gap-8">
              <div className="flex items-center gap-3">
                <div className="w-4 h-1 bg-red-500/60 rounded-full" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Without SONAFLOW</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-1 bg-neural-purple rounded-full" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">With SONAFLOW</span>
              </div>
            </div>
          </div>

          <div className="h-[400px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="month" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} dx={-10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0B0B12', border: '1px solid #ffffff10', borderRadius: '16px', backdropFilter: 'blur(10px)', fontSize: '12px' }}
                  itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="withoutSona" 
                  stroke="#ef4444" 
                  strokeWidth={3} 
                  strokeDasharray="8 4"
                  dot={false}
                  name="Without SONAFLOW"
                />
                <Line 
                  type="monotone" 
                  dataKey="withSona" 
                  stroke="#7B5CFF" 
                  strokeWidth={5} 
                  dot={{ r: 6, fill: '#7B5CFF', strokeWidth: 0 }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                  name="With SONAFLOW"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-black tracking-tighter uppercase mb-4">Neural <span className="text-neural-purple">Access</span> Tiers</h2>
          <p className="text-white/40 font-medium">Choose your level of cognitive evolution.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { name: 'Neural Free', price: 'Free', desc: 'Essential cognitive support for individuals.', features: ['Standard Binaural Beats', 'Basic Focus Tracking', 'Neural Signature Lite'], icon: Zap, color: 'text-cognition-blue', bg: 'bg-cognition-blue/5' },
            { name: 'Neural Pro', price: '$29/mo', desc: 'Advanced neural optimization for professionals.', features: ['Adaptive AI Stimulation', 'Deep Focus Analytics', 'Custom Neural Signatures', 'Priority Lab Access'], icon: Sparkles, color: 'text-neural-purple', bg: 'bg-neural-purple/5', featured: true },
            { name: 'Neural Premium', price: '$59/mo', desc: 'The ultimate cognitive performance suite.', features: ['Full Neural Lab Suite', 'AI Personalized Coaching', 'Advanced Biometric Sync', 'Offline Neural Access'], icon: Flame, color: 'text-neural-pink', bg: 'bg-neural-pink/5' },
            { name: 'Neural Team', price: '$199/mo', desc: 'Full-scale cognitive layer for organizations.', features: ['Organizational ROI Dashboard', 'Team Rhythm Sync', 'B2B Neural Insights', 'Dedicated Neuro-Engineer'], icon: Building2, color: 'text-emerald-500', bg: 'bg-emerald-500/5' }
          ].map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                "glass-card p-8 flex flex-col relative group",
                tier.featured && "border-neural-purple/50 ring-1 ring-neural-purple/20"
              )}
            >
              {tier.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-neural-purple text-[8px] font-black uppercase tracking-widest glow-purple">
                  Most Evolved
                </div>
              )}
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", tier.bg)}>
                <tier.icon className={cn("w-6 h-6", tier.color)} />
              </div>
              <h3 className="text-2xl font-black tracking-tight mb-1 uppercase">{tier.name}</h3>
              <p className="text-3xl font-black mb-4">{tier.price}</p>
              <p className="text-sm text-white/40 mb-8 leading-relaxed">{tier.desc}</p>
              <ul className="space-y-4 mb-12 flex-1">
                {tier.features.map(feature => (
                  <li key={feature} className="flex items-center gap-3 text-xs font-medium text-white/60">
                    <div className="w-1 h-1 rounded-full bg-white/20" />
                    {feature}
                  </li>
                ))}
              </ul>
              <button onClick={() => handleLogin(tier.name)} className={cn("w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all", tier.featured ? "neural-gradient text-white glow-purple hover:scale-105" : "bg-white/5 border border-white/10 hover:bg-white/10")}>
                Initialize Access
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-32 px-8 max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black tracking-tighter uppercase mb-4">Neural <span className="text-cognition-blue">Intelligence</span> FAQ</h2>
          <p className="text-white/40 font-medium">Common inquiries about our neural synchronization technology.</p>
        </div>
        <div className="space-y-4">
          {[
            { q: "How does the neural stimulation work?", a: "We use scientifically-backed binaural frequencies and AI-driven adaptive algorithms to sync your brainwaves with specific cognitive states like Deep Focus or Creative Flow." },
            { q: "Is it safe for long-term use?", a: "Yes. Sonaflow uses non-invasive binaural stimulation within safe frequency ranges (0.5Hz - 40Hz). We recommend following our 'Neural Hygiene' guidelines for optimal long-term results." },
            { q: "Do I need special hardware?", a: "Any high-quality stereo headphones will work. For best results, we recommend noise-canceling over-ear models to minimize external auditory interference." },
            { q: "Can I use it with my own music?", a: "Absolutely. SONAFLOW can layer neural stimulation over any audio source, or you can use our curated soundscapes designed for specific neural signatures." },
            { q: "What is the Enterprise ROI?", a: "Enterprise clients typically see a 25-40% increase in deep work hours and a significant reduction in employee burnout metrics within the first 90 days." }
          ].map((faq, i) => (
            <details key={i} className="group glass-card p-6 cursor-pointer">
              <summary className="flex justify-between items-center font-bold uppercase tracking-tight text-sm list-none">
                {faq.q}
                <span className="text-neural-purple group-open:rotate-180 transition-transform">↓</span>
              </summary>
              <p className="mt-4 text-sm text-white/40 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-32 px-8 relative overflow-hidden">
        <div className="max-w-5xl mx-auto glass-card p-16 text-center relative z-10 border-neural-purple/30">
          <h2 className="text-6xl font-black tracking-tighter uppercase mb-8 leading-none">
            Ready to <span className="neural-gradient bg-clip-text text-transparent">Evolve?</span>
          </h2>
          <p className="text-xl text-white/40 mb-12 max-w-2xl mx-auto">
            Join 50,000+ high-performers who have already unlocked their cognitive edge.
          </p>
          <button
            onClick={() => handleLogin()}
            className="px-12 py-6 bg-white text-black font-black rounded-2xl text-lg hover:scale-105 transition-all glow-white"
          >
            START YOUR NEURAL JOURNEY
          </button>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-neural-purple/5 blur-[150px] -z-10" />
      </section>

      {/* Footer */}
      <footer className="py-20 px-8 border-t border-white/5 bg-black/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <Logo size="sm" />
          <p className="text-xs text-white/20 font-medium">© 2026 SONAFLOW NEURAL SYSTEMS. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-white/40">
            <button onClick={() => alert('Privacy Policy coming soon.')} className="hover:text-white transition-colors">Privacy</button>
            <button onClick={() => alert('Terms of Service coming soon.')} className="hover:text-white transition-colors">Terms</button>
            <button onClick={() => alert('Security documentation coming soon.')} className="hover:text-white transition-colors">Security</button>
          </div>
        </div>
      </footer>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialPlan={selectedPlan}
      />
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
