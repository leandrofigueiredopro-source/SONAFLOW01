import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  User as UserIcon, 
  Sparkles, 
  Loader2,
  BrainCircuit,
  Music,
  Waves,
  Zap,
  Activity,
  Play,
  Pause,
  History,
  Trash2,
  Plus
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { cn } from '../lib/utils';
import { useNeuralAudio } from '../contexts/NeuralAudioContext';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  deleteDoc,
  doc,
  getDocs
} from 'firebase/firestore';
import { db, auth } from '../firebase';

interface Message {
  id?: string;
  role: 'user' | 'model';
  text: string;
  neuralSignature?: {
    frequency: number;
    waveType: string;
    intensity: number;
    description: string;
  };
  timestamp?: number;
}

export default function CognitiveChat() {
  const { setActiveSignature, isPlaying, setIsPlaying, activeSignature } = useNeuralAudio();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [hasPersonalKey, setHasPersonalKey] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      const aiStudio = (window as any).aistudio;
      if (aiStudio?.hasSelectedApiKey) {
        const hasKey = await aiStudio.hasSelectedApiKey();
        setHasPersonalKey(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeySelector = async () => {
    const aiStudio = (window as any).aistudio;
    if (aiStudio?.openSelectKey) {
      await aiStudio.openSelectKey();
      setHasPersonalKey(true);
    }
  };

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'chats'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      
      if (msgs.length === 0) {
        setMessages([
          { 
            role: 'model', 
            text: "Welcome to the Neural Synthesis Lab. I am your Neuroscience Assistant. Tell me about your current emotional state, your goals for this session, or what you're working on, and I will synthesize a 100% personalized neural soundscape for you." 
          }
        ]);
      } else {
        setMessages(msgs);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !auth.currentUser) return;

    const userMessage: Message = { 
      role: 'user', 
      text: input,
      timestamp: Date.now()
    };

    setIsLoading(true);
    setInput('');

    try {
      // Save user message
      await addDoc(collection(db, 'chats'), {
        ...userMessage,
        userId: auth.currentUser.uid
      });

      // Fetch calendar context
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const calendarQuery = query(
        collection(db, 'calendarEvents'),
        where('userId', '==', auth.currentUser.uid)
      );
      const calendarSnapshot = await getDocs(calendarQuery);
      const todayEvents = calendarSnapshot.docs
        .map(doc => doc.data())
        .filter(e => {
          const d = e.date.toDate();
          return d >= today && d < tomorrow;
        });

      const calendarContext = todayEvents.length > 0 
        ? `The user has the following events scheduled for today: ${todayEvents.map(e => `${e.title} at ${e.time} (Intensity: ${e.intensity}%, Stress: ${e.stressLevel}%)`).join(', ')}.`
        : "The user has no events scheduled for today.";

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages, userMessage].map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        config: {
          responseMimeType: "application/json",
          systemInstruction: `You are a specialized Neuroscience Sound Synthesis Assistant. 
          Based on the user's emotions, desires, activities, and cognitive state, you must:
          1. Provide a detailed psychological and neurological explanation of why a specific soundscape will help them.
          2. Generate a "Neural Signature" in JSON format.
          
          CONTEXT: ${calendarContext}
          
          The JSON must follow this structure:
          {
            "explanation": "Detailed text explanation...",
            "signature": {
              "frequency": number (e.g. 10.5 for Alpha),
              "waveType": "Alpha" | "Beta" | "Gamma" | "Delta" | "Theta",
              "intensity": number (0-100),
              "description": "Short technical description of the soundscape"
            }
          }`
        }
      });

      const data = JSON.parse(response.text || "{}");
      const modelMessage: Message = { 
        role: 'model', 
        text: data.explanation || "I've synthesized a new neural pattern for you.",
        neuralSignature: data.signature,
        timestamp: Date.now()
      };
      
      // Save model message
      await addDoc(collection(db, 'chats'), {
        ...modelMessage,
        userId: auth.currentUser.uid
      });

      if (data.signature) {
        setActiveSignature(data.signature);
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      let errorText = "Neural synthesis interrupted. Please try again.";
      
      if (error?.message?.includes('RESOURCE_EXHAUSTED') || error?.status === 'RESOURCE_EXHAUSTED') {
        errorText = "The global neural network is currently at capacity. To continue with uninterrupted peak performance, please connect your personal Gemini API key.";
      }

      const errorMessage: Message = { 
        role: 'model', 
        text: errorText,
        timestamp: Date.now()
      };
      await addDoc(collection(db, 'chats'), {
        ...errorMessage,
        userId: auth.currentUser.uid
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!auth.currentUser) return;
    if (!confirm('Are you sure you want to clear your chat history?')) return;

    const q = query(
      collection(db, 'chats'),
      where('userId', '==', auth.currentUser.uid)
    );
    
    const snapshot = await getDocs(q);
    const deletePromises = snapshot.docs.map(d => deleteDoc(doc(db, 'chats', d.id)));
    await Promise.all(deletePromises);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-5xl mx-auto glass-card overflow-hidden relative">
      {/* Header */}
      <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 neural-gradient rounded-xl flex items-center justify-center glow-purple">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold">Neural Synthesis Lab</h2>
            <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Neuroscience Specialized AI
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={cn(
              "p-2 rounded-lg transition-colors",
              showHistory ? "bg-neural-purple text-white" : "hover:bg-white/5 text-white/60"
            )}
          >
            <History className="w-5 h-5" />
          </button>
          <button 
            onClick={clearHistory}
            className="p-2 hover:bg-red-500/10 text-white/40 hover:text-red-400 rounded-lg transition-colors"
            title="Clear History"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar pb-32">
          {messages.map((m, i) => (
            <motion.div
              key={m.id || i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4 max-w-[85%]",
                m.role === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                m.role === 'user' ? "bg-cognition-blue/20 text-cognition-blue" : "bg-neural-purple/20 text-neural-purple"
              )}>
                {m.role === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className="space-y-3">
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed",
                  m.role === 'user' ? "bg-cognition-blue text-black font-medium" : "bg-white/5 border border-white/10 text-white/80"
                )}>
                  {m.text}
                </div>
                
                {m.neuralSignature && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-2xl bg-neural-purple/10 border border-neural-purple/20 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Waves className="w-4 h-4 text-neural-purple" />
                        <span className="text-xs font-bold uppercase tracking-widest text-neural-purple">Neural Signature Generated</span>
                      </div>
                      <button 
                        onClick={() => setActiveSignature(m.neuralSignature!)}
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-widest transition-colors",
                          activeSignature?.waveType === m.neuralSignature.waveType 
                            ? "text-neural-purple" 
                            : "text-white/40 hover:text-white"
                        )}
                      >
                        {activeSignature?.waveType === m.neuralSignature.waveType ? 'Active' : 'Apply Pattern'}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <p className="text-[10px] text-white/40 uppercase font-bold">Frequency</p>
                        <p className="text-sm font-bold">{m.neuralSignature.frequency} Hz</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-white/40 uppercase font-bold">Wave Type</p>
                        <p className="text-sm font-bold">{m.neuralSignature.waveType}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-white/40 uppercase font-bold">Intensity</p>
                        <p className="text-sm font-bold">{m.neuralSignature.intensity}%</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 h-4">
                      {Array.from({ length: 15 }).map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: isPlaying && activeSignature?.waveType === m.neuralSignature?.waveType ? [4, 16, 4] : 4 }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }}
                          className={cn(
                            "flex-1 rounded-full",
                            activeSignature?.waveType === m.neuralSignature?.waveType ? "bg-neural-purple/60" : "bg-white/10"
                          )}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-neural-purple/20 text-neural-purple flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center gap-3">
                <Loader2 className="w-4 h-4 animate-spin text-neural-purple" />
                <span className="text-xs text-white/40 font-medium italic">Synthesizing neural patterns...</span>
              </div>
            </div>
          )}
          {messages.some(m => m.text.includes('RESOURCE_EXHAUSTED') || m.text.includes('global neural network is currently at capacity')) && !hasPersonalKey && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex justify-center py-4"
            >
              <button 
                onClick={handleOpenKeySelector}
                className="flex items-center gap-2 px-6 py-3 bg-neural-purple text-white rounded-xl font-bold text-xs uppercase tracking-widest glow-purple hover:scale-105 transition-all"
              >
                <Zap className="w-4 h-4" />
                Connect Personal API Key
              </button>
            </motion.div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="w-72 border-l border-white/10 p-6 space-y-8 hidden lg:block bg-white/[0.02]">
          <div className="space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40">Neural States</h3>
            <div className="space-y-3">
              {[
                { name: 'Gamma', range: '30-100 Hz', desc: 'Peak Concentration', color: 'bg-purple-500' },
                { name: 'Beta', range: '13-30 Hz', desc: 'Alert Focus', color: 'bg-blue-500' },
                { name: 'Alpha', range: '8-13 Hz', desc: 'Relaxed Flow', color: 'bg-emerald-500' },
                { name: 'Theta', range: '4-8 Hz', desc: 'Deep Creativity', color: 'bg-orange-500' },
                { name: 'Delta', range: '0.5-4 Hz', desc: 'Deep Recovery', color: 'bg-red-500' },
              ].map((state) => (
                <div key={state.name} className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{state.name}</span>
                    <div className={cn("w-1.5 h-1.5 rounded-full", state.color)} />
                  </div>
                  <p className="text-[10px] text-white/40">{state.range} • {state.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cognition-blue/5 border border-cognition-blue/20 space-y-3">
            <Zap className="w-5 h-5 text-cognition-blue" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">Synthesis Tip</p>
            <p className="text-[10px] text-white/40 leading-relaxed italic">
              "Try describing your environment. Background noise can be neutralized by specific anti-phase neural signatures."
            </p>
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="p-6 border-t border-white/10 bg-white/5">
        <div className="relative flex items-center gap-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Describe your mood, task, or desired state..."
            className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-neural-purple outline-none transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 neural-gradient rounded-xl flex items-center justify-center glow-purple hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>
        <div className="mt-4 flex items-center gap-4 text-[10px] text-white/20 font-bold uppercase tracking-widest">
          <div className="flex items-center gap-1.5">
            <Music className="w-3 h-3" /> Personalized Audio
          </div>
          <div className="flex items-center gap-1.5">
            <Activity className="w-3 h-3" /> Emotional Mapping
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" /> Neural Synthesis
          </div>
        </div>
      </div>
    </div>
  );
}
