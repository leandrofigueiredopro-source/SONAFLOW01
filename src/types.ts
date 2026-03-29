export type SessionType = 'Deep Focus' | 'Flow State' | 'Creative Mode' | 'Cognitive Recovery' | 'Learning Mode';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'company_admin';
  companyId?: string;
  subscriptionStatus: 'Neural Free' | 'Neural Pro' | 'Neural Premium' | 'Neural Team';
  phoneNumber?: string;
  createdAt: number;
}

export interface Company {
  id: string;
  name: string;
  revenue: number;
  employeeCount: number;
  totalHoursPerYear: number;
  averageSalary: number;
  adminId: string;
  createdAt: number;
}

export interface AudioSession {
  id: string;
  title: string;
  type: SessionType;
  duration: number; // in seconds
  audioUrl: string;
  description: string;
  neuroBenefits: string[];
  binauralFreq: number;
}

export interface ProductivityReport {
  id: string;
  companyId: string;
  estimatedLostHours: number;
  estimatedFinancialLoss: number;
  productivityGainWithSona: number;
  financialGainWithSona: number;
  timestamp: number;
}

export interface CognitiveAssessment {
  id: string;
  userId: string;
  stressLevel: number; // 1-10
  concentrationLevel: number; // 1-10
  sleepQuality: number; // 1-10
  workload: number; // 1-10
  burnoutRisk: number; // 1-10
  mentalFatigue: number; // 1-10
  timestamp: number;
}

export interface AnalyticsData {
  id: string;
  userId: string;
  sessionId: string;
  durationWatched: number;
  focusScore: number;
  timestamp: number;
}
