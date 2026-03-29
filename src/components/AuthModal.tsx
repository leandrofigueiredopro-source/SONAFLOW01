import { useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  ConfirmationResult,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { auth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Phone, Lock, ArrowRight, Sparkles, Zap, Flame, Building2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: string;
}

export default function AuthModal({ isOpen, onClose, initialPlan = 'Neural Free' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedPlan(initialPlan);
      setError('');
      setLoading(false);
      setConfirmationResult(null);
    }
  }, [isOpen, initialPlan]);

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        (window as any).selectedPlan = selectedPlan;
      }
      
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!confirmationResult) {
        setupRecaptcha();
        const verifier = (window as any).recaptchaVerifier;
        const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
        setConfirmationResult(result);
      } else {
        if (mode === 'signup') {
          (window as any).selectedPlan = selectedPlan;
        }
        await confirmationResult.confirm(verificationCode);
        onClose();
      }
    } catch (err: any) {
      setError(err.message);
      if (err.code === 'auth/invalid-phone-number') {
        setError('Invalid phone number. Use international format (e.g., +1234567890)');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        (window as any).selectedPlan = selectedPlan;
      }
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const plans = [
    { name: 'Neural Free', icon: Zap, color: 'text-cognition-blue' },
    { name: 'Neural Pro', icon: Sparkles, color: 'text-neural-purple' },
    { name: 'Neural Premium', icon: Flame, color: 'text-neural-pink' },
    { name: 'Neural Team', icon: Building2, color: 'text-emerald-500' },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="glass-card w-full max-w-md p-8 relative overflow-hidden"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-black tracking-tighter uppercase mb-2">
              {mode === 'login' ? 'Welcome Back' : 'Join the Flow'}
            </h2>
            <p className="text-white/40 text-sm">
              {mode === 'login' ? 'Enter your credentials to continue' : 'Select a plan and create your account'}
            </p>
          </div>

          <div className="flex gap-2 mb-8 p-1 bg-white/5 rounded-xl">
            <button
              onClick={() => setMode('login')}
              className={cn(
                "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                mode === 'login' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              Login
            </button>
            <button
              onClick={() => setMode('signup')}
              className={cn(
                "flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all",
                mode === 'signup' ? "bg-white text-black" : "text-white/40 hover:text-white"
              )}
            >
              Sign Up
            </button>
          </div>

          {mode === 'signup' && (
            <div className="mb-8">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3 block">
                Select Your Neural Tier
              </label>
              <div className="grid grid-cols-2 gap-2">
                {plans.map((plan) => (
                  <button
                    key={plan.name}
                    onClick={() => setSelectedPlan(plan.name)}
                    className={cn(
                      "p-3 rounded-xl border transition-all text-left flex items-center gap-2",
                      selectedPlan === plan.name 
                        ? "bg-neural-purple/20 border-neural-purple text-white" 
                        : "bg-white/5 border-white/10 text-white/40 hover:border-white/20"
                    )}
                  >
                    <plan.icon className={cn("w-4 h-4", plan.color)} />
                    <span className="text-[10px] font-bold">{plan.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => { setMethod('email'); setConfirmationResult(null); }}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all",
                method === 'email' ? "border-neural-purple bg-neural-purple/10 text-white" : "border-white/10 text-white/40 hover:text-white"
              )}
            >
              <Mail className="w-4 h-4" />
              <span className="text-xs font-bold">Email</span>
            </button>
            <button
              onClick={() => { setMethod('phone'); setConfirmationResult(null); }}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border transition-all",
                method === 'phone' ? "border-neural-purple bg-neural-purple/10 text-white" : "border-white/10 text-white/40 hover:text-white"
              )}
            >
              <Phone className="w-4 h-4" />
              <span className="text-xs font-bold">Phone</span>
            </button>
          </div>

          <form onSubmit={method === 'email' ? handleEmailAuth : handlePhoneAuth} className="space-y-4">
            {method === 'email' ? (
              <>
                <div className="space-y-2">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-neural-purple outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-neural-purple outline-none transition-all"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                {!confirmationResult ? (
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <input
                      type="tel"
                      placeholder="+1234567890"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-neural-purple outline-none transition-all"
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <input
                      type="text"
                      placeholder="Verification Code"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-neural-purple outline-none transition-all"
                    />
                  </div>
                )}
                <div id="recaptcha-container"></div>
              </>
            )}

            {error && (
              <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white text-black rounded-xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Processing...' : (
                <>
                  {mode === 'login' ? 'Login' : 'Create Account'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold">
                <span className="bg-[#0B0B12] px-4 text-white/20">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading}
              className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google
            </button>
          </form>

          <p className="mt-6 text-center text-[10px] text-white/20 font-bold uppercase tracking-widest">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
