import { useState } from 'react';
import { useStore } from '../store/useStore';
import { User, Shield, CreditCard, Bell, Settings, LogOut, ChevronRight, Save, Lock, Mail, User as UserIcon, CreditCard as CardIcon, BellRing, Smartphone, Globe, Trash2, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'account' | 'security' | 'billing' | 'notifications';

export default function Profile() {
  const { user } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>('account');
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1500);
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: Settings },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'account':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                  <input 
                    type="text" 
                    defaultValue={user.name}
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-white/40">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                  <input 
                    type="email" 
                    defaultValue={user.email}
                    disabled
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors opacity-60 cursor-not-allowed"
                  />
                </div>
              </div>
              {user.phoneNumber && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40">Phone Number</label>
                  <div className="relative">
                    <Smartphone className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                    <input 
                      type="text" 
                      defaultValue={user.phoneNumber}
                      disabled
                      className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors opacity-60 cursor-not-allowed"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/40">Bio / Cognitive Profile</label>
              <textarea 
                rows={4}
                placeholder="Tell us about your cognitive goals..."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors resize-none"
              />
            </div>
            <div className="flex justify-end">
              <button 
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-3 bg-neural-purple text-white rounded-xl font-bold text-sm hover:scale-105 transition-all glow-purple"
              >
                {isSaving ? <span className="animate-pulse">Saving...</span> : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </div>
          </motion.div>
        );
      case 'security':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Lock className="w-5 h-5 text-neural-purple" /> Change Password
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-white/40">Current Password</label>
                  <input type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40">New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40">Confirm New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-neural-purple transition-colors" />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-neural-purple/20 flex items-center justify-center text-neural-purple">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold">Two-Factor Authentication</h4>
                  <p className="text-xs text-white/40">Add an extra layer of security to your account</p>
                </div>
              </div>
              <button 
                onClick={() => alert("Two-Factor Authentication: Please scan the QR code in your authenticator app.")}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors active:scale-95"
              >
                Enable
              </button>
            </div>
          </motion.div>
        );
      case 'billing':
        const planDetails = {
          'Neural Free': { price: '0', desc: 'Basic neural stimulation for focus.' },
          'Neural Pro': { price: '19.99', desc: 'Unlock all neural signatures and advanced analytics.' },
          'Neural Premium': { price: '49.99', desc: 'Full cognitive suite with AI-driven soundscapes.' },
          'Neural Team': { price: '199.99', desc: 'Enterprise-grade neural optimization for teams.' },
        }[user.subscriptionStatus] || { price: '0', desc: 'Basic neural stimulation.' };

        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="p-8 rounded-3xl neural-gradient relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">{user.subscriptionStatus}</h3>
                <p className="text-white/80 mb-6">{planDetails.desc}</p>
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold">${planDetails.price}<span className="text-sm font-normal opacity-60">/mo</span></span>
                  <button 
                    onClick={() => alert("Redirecting to Stripe Customer Portal...")}
                    className="px-6 py-3 bg-white text-black rounded-xl font-bold text-sm hover:scale-105 transition-all active:scale-95"
                  >
                    Manage Plan
                  </button>
                </div>
              </div>
              <div className="relative z-10 p-6 bg-black/20 backdrop-blur-xl rounded-2xl border border-white/10 w-full max-w-xs">
                <div className="flex justify-between items-start mb-8">
                  <CardIcon className="w-8 h-8 text-white/60" />
                  <span className="text-xs font-bold opacity-40 uppercase tracking-widest">Neural Card</span>
                </div>
                <p className="text-lg font-mono mb-4">•••• •••• •••• 4242</p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] opacity-40 uppercase mb-1">Card Holder</p>
                    <p className="text-sm font-medium">{user.name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] opacity-40 uppercase mb-1">Expires</p>
                    <p className="text-sm font-medium">12/26</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-widest text-white/40">Payment Methods</h4>
              <div className="space-y-2">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-white/40" />
                    </div>
                    <div>
                      <p className="font-medium">Visa ending in 4242</p>
                      <p className="text-xs text-white/40">Default payment method</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => alert("Edit Payment Method: Feature coming soon.")}
                    className="text-xs font-bold text-neural-purple hover:underline active:scale-95"
                  >
                    Edit
                  </button>
                </div>
                <button 
                  onClick={() => alert("Add Payment Method: Feature coming soon.")}
                  className="w-full p-4 rounded-xl border border-dashed border-white/20 text-white/40 hover:border-white/40 hover:text-white transition-all text-sm font-bold flex items-center justify-center gap-2 active:scale-95"
                >
                  + Add Payment Method
                </button>
              </div>
            </div>
          </motion.div>
        );
      case 'notifications':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {[
              { title: 'Session Reminders', desc: 'Get notified when it\'s time for your focus session', icon: BellRing },
              { title: 'Cognitive Insights', desc: 'Weekly reports on your cognitive performance', icon: Sparkles },
              { title: 'New Signatures', desc: 'Be the first to know about new neural soundscapes', icon: Globe },
              { title: 'Account Security', desc: 'Alerts about login attempts and security changes', icon: Shield },
            ].map((item, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between group hover:border-white/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-neural-purple transition-colors">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold">{item.title}</h4>
                    <p className="text-xs text-white/40">{item.desc}</p>
                  </div>
                </div>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked={i % 2 === 0} />
                  <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neural-purple"></div>
                </div>
              </div>
            ))}
          </motion.div>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
        <div className="w-32 h-32 rounded-[40px] neural-gradient flex items-center justify-center text-5xl font-bold shadow-2xl glow-purple relative group">
          {user.name[0]}
          <button 
            onClick={() => alert("Profile Picture Upload: Please select an image from your device.")}
            className="absolute inset-0 bg-black/40 rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center active:scale-95"
          >
            <Smartphone className="w-8 h-8 text-white" />
          </button>
        </div>
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
            <h1 className="text-5xl font-bold tracking-tighter">{user.name}</h1>
            <span className="px-3 py-1 rounded-full bg-neural-purple/20 text-neural-purple text-[10px] font-bold border border-neural-purple/30 w-fit mx-auto md:mx-0">
              {user.subscriptionStatus.toUpperCase()}
            </span>
          </div>
          <p className="text-white/60 text-lg">{user.email}</p>
        </div>
        <button 
          onClick={() => signOut(auth)}
          className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-all font-bold text-sm flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Settings Tabs */}
      <div className="flex flex-col lg:flex-row gap-12">
        <aside className="lg:w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group",
                activeTab === tab.id 
                  ? "bg-white/10 text-white shadow-xl border border-white/10" 
                  : "text-white/40 hover:bg-white/5 hover:text-white"
              )}
            >
              <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-neural-purple" : "group-hover:text-neural-purple")} />
              <span className="font-bold text-sm">{tab.label}</span>
            </button>
          ))}
          
          <div className="pt-8 mt-8 border-t border-white/10">
            <button 
              onClick={() => {
                if(confirm("Are you sure you want to delete your account? This action is irreversible.")) {
                  alert("Account deletion request submitted.");
                }
              }}
              className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-500/60 hover:bg-red-500/10 hover:text-red-500 transition-all group active:scale-95"
            >
              <Trash2 className="w-5 h-5" />
              <span className="font-bold text-sm">Delete Account</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 glass-card p-8 lg:p-12">
          <AnimatePresence mode="wait">
            {renderTabContent()}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
