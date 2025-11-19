export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export enum AppMode {
  DEEP_THINK = 'DEEP_THINK',
  AGENTIC_CODING = 'AGENTIC_CODING',
  VISION = 'VISION',
  GENERATIVE_UI = 'GENERATIVE_UI',
}

export enum NavView {
  AI_CORE = 'AI_CORE',
  VOLT_MASTER = 'VOLT_MASTER'
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: number;
  isLoading?: boolean;
  modeUsed?: AppMode;
  image?: string; // Base64 string
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  currentMode: AppMode;
  error: string | null;
}