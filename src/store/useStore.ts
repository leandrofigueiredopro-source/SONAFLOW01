import { create } from 'zustand';
import { User, Company, AudioSession } from '../types';

interface AppState {
  user: User | null;
  company: Company | null;
  currentSession: AudioSession | null;
  isAuthReady: boolean;
  setUser: (user: User | null) => void;
  setCompany: (company: Company | null) => void;
  setCurrentSession: (session: AudioSession | null) => void;
  setAuthReady: (ready: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  company: null,
  currentSession: null,
  isAuthReady: false,
  setUser: (user) => set({ user }),
  setCompany: (company) => set({ company }),
  setCurrentSession: (session) => set({ currentSession: session }),
  setAuthReady: (ready) => set({ isAuthReady: ready }),
}));
