export interface PillData {
  name: string;
  confidence: number;
  description: string;
  genericName?: string;
  imprint?: string;
}

export interface ClinicalDetails {
  drugName: string;
  indication: string;
  adultDosing: string;
  pediatricDosing: string;
  adjustments: string; // Renal/Hepatic
  warnings: string;
  contraindications: string;
}

export type AppView = 'home' | 'camera' | 'manual' | 'chat' | 'dashboard';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ManualSearchParams {
  shape: string;
  color: string;
  imprint: string;
}