import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BrainCircuit, Zap, Moon, Flame, AlertCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from '../lib/utils';
import { db, auth } from '../firebase';
import { addDoc, collection } from 'firebase/firestore';

interface AssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AssessmentModal({ isOpen, onClose }: AssessmentModalProps) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    stressLevel: 5,
    concentrationLevel: 5,
    sleepQuality: 5,
    workload: 5,
    burnoutRisk: 5,
    mentalFatigue: 5,
  });

  const questions = [
    { id: 'stressLevel', label: 'Current Stress Level', icon: Moon, desc: 'How stressed have you felt over the last 7 days?' },
    { id: 'concentrationLevel', label: 'Concentration Level', icon: BrainCircuit, desc: 'How would you rate your ability to stay focused?' },
    { id: 'sleepQuality', label: 'Sleep Quality', icon: Moon, desc: 'How restful has your sleep been recently?' },
    { id: 'workload', label: 'Workload Intensity', icon: Flame, desc: 'How heavy is your current workload?' },
    { id: 'burnoutRisk', label: 'Burnout Risk', icon: AlertCircle, desc: 'Do you feel signs of emotional or physical exhaustion?' },
    { id: 'mentalFatigue', label: 'Mental Fatigue', icon: Zap, desc: 'How tired does your brain feel at the end of the day?' },
  ];

  const handleSliderChange = (id: string, value: number) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async () => {
    if (!auth.currentUser) return;
    
    try {
      await addDoc(collection(db, 'assessments'), {
        userId: auth.currentUser.uid,
        ...answers,
        timestamp: Date.now(),
      });
      onClose();
    } catch (error) {
      console.error("Error saving assessment:", error);
    }
  };

  if (!isOpen) return null;

  const currentQuestion = questions[step - 1];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="glass-card w-full max-w-2xl overflow-hidden relative z-10"
      >
        <div className="p-8 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 neural-gradient rounded-xl flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Cognitive Assessment</h2>
              <p className="text-xs text-white/40">Step {step} of {questions.length}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-5 h-5 text-white/40" />
          </button>
        </div>

        <div className="p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-neural-purple/10 flex items-center justify-center mb-4">
                  <currentQuestion.icon className="w-8 h-8 text-neural-purple" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">{currentQuestion.label}</h3>
                <p className="text-white/60 max-w-md">{currentQuestion.desc}</p>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between text-xs font-bold text-white/40 uppercase tracking-widest">
                  <span>Low</span>
                  <span>Moderate</span>
                  <span>High</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  step="1"
                  value={answers[currentQuestion.id as keyof typeof answers]}
                  onChange={(e) => handleSliderChange(currentQuestion.id, Number(e.target.value))}
                  className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer accent-neural-purple"
                />
                <div className="text-center">
                  <span className="text-5xl font-bold text-neural-purple">{answers[currentQuestion.id as keyof typeof answers]}</span>
                  <span className="text-xl text-white/20 font-bold">/10</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="p-8 bg-white/5 border-t border-white/10 flex items-center justify-between">
          <button 
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className="px-6 py-3 text-sm font-bold text-white/40 hover:text-white disabled:opacity-0 transition-all flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          
          {step < questions.length ? (
            <button 
              onClick={() => setStep(step + 1)}
              className="px-8 py-3 bg-neural-purple text-white font-bold rounded-xl flex items-center gap-2 glow-purple hover:scale-105 transition-transform"
            >
              Next Question <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              className="px-8 py-3 neural-gradient text-white font-bold rounded-xl flex items-center gap-2 glow-purple hover:scale-105 transition-transform"
            >
              Complete Assessment <Zap className="w-4 h-4 fill-white" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
