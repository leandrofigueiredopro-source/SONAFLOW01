import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

interface NeuralSignature {
  frequency: number;
  waveType: string;
  intensity: number;
  description: string;
  bpm?: number;
  stressLevel?: number;
}

interface NeuralAudioContextType {
  activeSignature: NeuralSignature | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  progress: number;
  duration: number;
  setActiveSignature: (sig: NeuralSignature) => void;
  setIsPlaying: (playing: boolean) => void;
  setVolume: (vol: number) => void;
  setIsMuted: (muted: boolean) => void;
  handleSeek: (val: number) => void;
}

const NeuralAudioContext = createContext<NeuralAudioContextType | undefined>(undefined);

export const waveAudioMap: Record<string, string> = {
  'Alpha': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'Beta': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'Gamma': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  'Delta': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  'Theta': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
};

export function NeuralAudioProvider({ children }: { children: React.ReactNode }) {
  const [activeSignature, setActiveSignatureState] = useState<NeuralSignature | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(3600);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener('timeupdate', () => {
        if (audioRef.current) {
          setProgress(audioRef.current.currentTime);
          setDuration(audioRef.current.duration || 3600);
        }
      });
      audioRef.current.addEventListener('ended', () => setIsPlaying(false));
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current && activeSignature) {
      const src = waveAudioMap[activeSignature.waveType];
      if (audioRef.current.src !== src) {
        audioRef.current.src = src;
        audioRef.current.load();
      }
      
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, activeSignature]);

  const setActiveSignature = (sig: NeuralSignature) => {
    setActiveSignatureState(sig);
    setIsPlaying(true);
    setProgress(0);
  };

  const handleSeek = (val: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setProgress(val);
    }
  };

  return (
    <NeuralAudioContext.Provider value={{
      activeSignature,
      isPlaying,
      volume,
      isMuted,
      progress,
      duration,
      setActiveSignature,
      setIsPlaying,
      setVolume,
      setIsMuted,
      handleSeek
    }}>
      {children}
    </NeuralAudioContext.Provider>
  );
}

export function useNeuralAudio() {
  const context = useContext(NeuralAudioContext);
  if (context === undefined) {
    throw new Error('useNeuralAudio must be used within a NeuralAudioProvider');
  }
  return context;
}
