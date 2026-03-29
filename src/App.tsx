/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import { useStore } from './store/useStore';
import { User } from './types';
import { 
  LayoutDashboard, 
  Headphones, 
  Calendar, 
  BarChart3, 
  Building2, 
  User as UserIcon,
  LogOut,
  BrainCircuit,
  Zap,
  Moon,
  Flame,
  BookOpen,
  ChevronRight,
  Menu,
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Bot,
  Sparkles,
  Mic,
  Bell,
  BellRing,
  FlaskConical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import CalendarPage from './pages/CalendarPage';
import CognitiveChat from './pages/CognitiveChat';
import NeuralLibrary from './pages/NeuralLibrary';
import NeuralLab from './pages/NeuralLab';
import AssessmentModal from './components/AssessmentModal';
import GlobalBackground from './components/GlobalBackground';
import Logo from './components/Logo';

import { useNeuralAudio, waveAudioMap } from './contexts/NeuralAudioContext';

export default function App() {
  const { user, setUser, setAuthReady, isAuthReady } = useStore();
  const { 
    activeSignature, 
    isPlaying, 
    setIsPlaying, 
    volume, 
    setVolume, 
    isMuted, 
    setIsMuted, 
    progress, 
    duration, 
    handleSeek 
  } = useNeuralAudio();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAssessmentOpen, setIsAssessmentOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Session Complete', desc: 'Your 45min Deep Focus session is ready for review.', time: '2m ago', read: false },
    { id: 2, title: 'New Insight', desc: 'AI detected a 15% focus peak during your morning work.', time: '1h ago', read: false },
    { id: 3, title: 'System Update', desc: 'Neural Network v2.5 is now active with improved delta waves.', time: '5h ago', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          // Existing user: load their profile
          setUser(userDoc.data() as User);
        } else {
          // New user: create their profile with selected plan
          const selectedPlan = (window as any).selectedPlan || 'Neural Free';
          const newUser: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            role: 'user',
            subscriptionStatus: selectedPlan as any,
            phoneNumber: firebaseUser.phoneNumber || undefined,
            createdAt: Date.now(),
          };
          
          await setDoc(userDocRef, newUser);
          setUser(newUser);
          
          // Initialize default stats for new user if needed
          // (Stats are usually stored in separate collections like 'analytics' or 'assessments')
          console.log('New user created with plan:', selectedPlan);
        }
        
        // Clear selected plan from window after use
        delete (window as any).selectedPlan;
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [setUser, setAuthReady]);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-12 h-12 border-4 border-neural-purple border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <GlobalBackground />
        <LandingPage />
      </>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onOpenAssessment={() => setIsAssessmentOpen(true)} />;
      case 'library': return <NeuralLibrary />;
      case 'chat': return <CognitiveChat />;
      case 'calendar': return <CalendarPage />;
      case 'analytics': return <Analytics />;
      case 'lab': return <NeuralLab />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'library', label: 'Neural Library', icon: BookOpen },
    { id: 'chat', label: 'Cognitive Chat', icon: Bot },
    { id: 'lab', label: 'Neural Lab', icon: FlaskConical },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, isPro: true },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-transparent text-white flex overflow-hidden">
      <GlobalBackground showMouseGlow={false} />
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="glass-card border-y-0 border-l-0 rounded-none flex flex-col z-50"
      >
        <div className="p-6">
          <Logo 
            size="md" 
            showText={isSidebarOpen} 
            onClick={() => setActiveTab('dashboard')} 
          />
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group",
                activeTab === item.id 
                  ? "bg-neural-purple text-white glow-purple" 
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <div className="flex items-center gap-4">
                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-white" : "group-hover:text-cognition-blue")} />
                {isSidebarOpen && <span>{item.label}</span>}
              </div>
              {isSidebarOpen && item.isPro && (
                <Sparkles className="w-3 h-3 text-neural-purple" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 backdrop-blur-md sticky top-0 z-40">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6 text-white/60" />
          </button>

          <div className="flex items-center gap-6">
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors relative"
              >
                <BellRing className={cn("w-6 h-6 text-white/60", unreadCount > 0 && "text-neural-purple")} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-neural-purple text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-background">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-4 w-80 glass-card p-4 shadow-2xl z-50"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold">Notifications</h4>
                      <button 
                        onClick={markAllAsRead}
                        className="text-[10px] font-bold text-neural-purple hover:underline"
                      >
                        Mark all as read
                      </button>
                    </div>
                    <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                      {notifications.map((notification) => (
                        <div 
                          key={notification.id}
                          onClick={() => {
                            setNotifications(notifications.map(n => n.id === notification.id ? { ...n, read: true } : n));
                          }}
                          className={cn(
                            "p-3 rounded-xl border transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]",
                            notification.read ? "bg-white/5 border-white/5 opacity-60" : "bg-neural-purple/5 border-neural-purple/20"
                          )}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <h5 className="text-xs font-bold">{notification.title}</h5>
                            <span className="text-[8px] text-white/40">{notification.time}</span>
                          </div>
                          <p className="text-[10px] text-white/60 leading-relaxed">{notification.desc}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={() => setActiveTab('analytics')}
              className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10 hover:bg-white/10 transition-colors active:scale-95"
            >
              <Zap className="w-4 h-4 text-cognition-blue" />
              <span className="text-sm font-medium">Focus Score: 84</span>
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className="w-10 h-10 rounded-full bg-neural-purple/20 border border-neural-purple/50 flex items-center justify-center hover:scale-105 transition-transform"
            >
              <span className="text-sm font-bold text-neural-purple">{user.name[0]}</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>

        <AssessmentModal 
          isOpen={isAssessmentOpen} 
          onClose={() => setIsAssessmentOpen(false)} 
        />

        {/* Mini Player */}
        <AnimatePresence>
          {activeSignature && (
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="h-24 glass-card border-x-0 border-b-0 rounded-none flex items-center px-8 gap-8 z-50"
            >
              <div className="flex items-center gap-4 min-w-[240px]">
                <div className="w-12 h-12 bg-neural-purple/20 rounded-lg flex items-center justify-center relative overflow-hidden">
                  <Headphones className="w-6 h-6 text-neural-purple relative z-10" />
                  {isPlaying && (
                    <motion.div 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.5, 0.2] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 bg-neural-purple/30"
                    />
                  )}
                </div>
                <div>
                  <h4 className="font-medium text-sm">{activeSignature.waveType} Stimulation</h4>
                  <p className="text-xs text-white/40 italic">{activeSignature.frequency}Hz • Active</p>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-2 max-w-2xl mx-auto">
                <div className="flex items-center justify-center gap-6">
                  <button 
                    onClick={() => handleSeek(Math.max(0, progress - 15))}
                    className="text-white/40 hover:text-white transition-colors"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-10 h-10 neural-gradient rounded-full flex items-center justify-center glow-purple hover:scale-105 transition-transform"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
                  </button>
                  <button 
                    onClick={() => handleSeek(Math.min(duration, progress + 15))}
                    className="text-white/40 hover:text-white transition-colors"
                  >
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-white/40 font-mono w-10 text-right">{formatTime(progress)}</span>
                  <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden relative group cursor-pointer">
                    <input 
                      type="range"
                      min="0"
                      max={duration}
                      value={progress}
                      onChange={(e) => handleSeek(parseInt(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <motion.div 
                      className="h-full neural-gradient"
                      style={{ width: `${(progress / duration) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-white/40 font-mono w-10">{formatTime(duration)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 min-w-[140px] justify-end">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  {isMuted || volume === 0 ? <X className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden relative group cursor-pointer">
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(parseInt(e.target.value));
                      setIsMuted(false);
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div 
                    className="h-full bg-cognition-blue" 
                    style={{ width: `${isMuted ? 0 : volume}%` }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

