import { motion } from 'motion/react';
import { BrainCircuit } from 'lucide-react';
import { cn } from '../lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  onClick?: () => void;
}

export default function Logo({ className, size = 'md', showText = true, onClick }: LogoProps) {
  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-10 h-10'
  };

  const containerSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-xl',
    lg: 'text-4xl'
  };

  const subTextSizes = {
    sm: 'text-[6px]',
    md: 'text-[8px]',
    lg: 'text-[12px]'
  };

  return (
    <div 
      onClick={onClick}
      className={cn("flex items-center gap-3 group cursor-pointer", className)}
    >
      <div className="relative">
        {/* Main Logo Container */}
        <motion.div 
          animate={{ 
            scale: [1, 1.05, 1],
            rotate: [0, 2, -2, 0]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={cn(
            "neural-gradient rounded-xl flex items-center justify-center glow-purple relative z-10",
            containerSizes[size]
          )}
        >
          <BrainCircuit className={cn("text-white", iconSizes[size])} />
        </motion.div>

        {/* Fluid Animation Rings */}
        <motion.div 
          animate={{ 
            scale: [1, 1.4, 1],
            opacity: [0.3, 0.1, 0.3],
            rotate: 360
          }}
          transition={{ 
            duration: 8, 
            repeat: Infinity,
            ease: "linear"
          }}
          className={cn(
            "absolute inset-0 border border-neural-purple/30 rounded-xl -z-10",
            size === 'lg' ? 'blur-md' : 'blur-sm'
          )}
        />
        
        <motion.div 
          animate={{ 
            scale: [1, 1.8, 1],
            opacity: [0.2, 0, 0.2],
            rotate: -360
          }}
          transition={{ 
            duration: 12, 
            repeat: Infinity,
            ease: "linear"
          }}
          className={cn(
            "absolute inset-0 border border-cognition-blue/20 rounded-xl -z-20",
            size === 'lg' ? 'blur-xl' : 'blur-lg'
          )}
        />

        {/* Core Glow */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.2, 0.5]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className={cn(
            "absolute inset-0 bg-neural-purple rounded-xl -z-30",
            size === 'lg' ? 'blur-2xl' : 'blur-xl'
          )}
        />
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={cn("font-black tracking-tighter uppercase leading-none", textSizes[size])}>
            SONA<span className="text-neural-purple">FLOW</span>
          </span>
          <span className={cn(
            "font-bold tracking-[0.3em] text-white/40 uppercase leading-none mt-1 group-hover:text-neural-purple transition-colors",
            subTextSizes[size]
          )}>
            Neural Systems
          </span>
        </div>
      )}
    </div>
  );
}
