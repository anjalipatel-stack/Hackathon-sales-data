
export enum UserRole {
  SALESPERSON = 'Salesperson',
  MANAGER = 'Manager',
  UNKNOWN = 'Unknown'
}

export enum MessageType {
  POLICY = 'Policy Answer',
  DATA = 'Data Insight',
  SYSTEM = 'System',
  GENERAL = 'General'
}

export enum ConfidenceLevel {
  COMPLETE = 'Based on complete information',
  PARTIAL = 'Based on partial information',
  CLARIFICATION = 'Requires clarification'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type?: MessageType;
  explanation?: string;
  reference?: string;
  confidence?: ConfidenceLevel;
  chartData?: any[];
}

export interface SalesPolicy {
  section: string;
  title: string;
  content: string;
}

export interface SalesMetric {
  name: string;
  region: string;
  achievement: number; // percentage
  revenue: number; // in INR Crores
  target: number; // in INR Crores
}
