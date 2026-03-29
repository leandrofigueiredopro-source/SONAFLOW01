import { useState, useEffect } from 'react';
import { motion, useSpring, useMotionValue } from 'motion/react';

interface GlobalBackgroundProps {
  showMouseGlow?: boolean;
}

export default function GlobalBackground({ showMouseGlow = true }: GlobalBackgroundProps) {
  // Spring configuration for more dynamic/smooth movement
  const springConfig = { damping: 30, stiffness: 200 };
  const mouseX = useSpring(0, springConfig);
  const mouseY = useSpring(0, springConfig);
  
  // Faster spring for a "tail" or more reactive inner glow
  const fastSpringConfig = { damping: 20, stiffness: 300 };
  const fastMouseX = useSpring(0, fastSpringConfig);
  const fastMouseY = useSpring(0, fastSpringConfig);

  useEffect(() => {
    if (!showMouseGlow) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      fastMouseX.set(e.clientX);
      fastMouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, fastMouseX, fastMouseY, showMouseGlow]);

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-[#050508]">
      {showMouseGlow && (
        <>
          {/* Main Dynamic Glow */}
          <motion.div 
            className="absolute w-[800px] h-[800px] rounded-full bg-neural-purple/10 blur-[120px]"
            style={{
              x: mouseX,
              y: mouseY,
              translateX: '-50%',
              translateY: '-50%',
            }}
          />

          {/* Faster, more reactive inner glow for "dynamic" feel */}
          <motion.div 
            className="absolute w-[400px] h-[400px] rounded-full bg-cognition-blue/10 blur-[80px]"
            style={{
              x: fastMouseX,
              y: fastMouseY,
              translateX: '-50%',
              translateY: '-50%',
            }}
          />
        </>
      )}

      {/* Animated Background Blobs */}
      <div className="absolute inset-0 z-[-2]">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.4, 0.2],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-neural-purple/15 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.3, 0.1],
            rotate: [0, -90, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-cognition-blue/15 blur-[120px] rounded-full"
        />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>
    </div>
  );
}
