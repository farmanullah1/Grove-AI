export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: Date;
  isError?: boolean;
}

export interface AssistantPersona {
  id: string;
  name: string;
  description: string;
  iconName: string; // Custom lucide icon reference
  systemInstruction: string;
  initialGreeting: string;
}

export interface SuggestionPrompt {
  id: string;
  label: string;
  promptText: string;
}
