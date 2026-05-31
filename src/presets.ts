import { AssistantPersona, SuggestionPrompt } from "./types";

export const ASSISTANT_PERSONAS: AssistantPersona[] = [
  {
    id: "general",
    name: "General Assistant",
    description: "An all-around helpful, objective, and friendly guide.",
    iconName: "Sparkles",
    systemInstruction: "You are a highly capable, polite, and articulate general-purpose AI assistant. Provide thorough, well-reasoned, and clear answers. Format responses clean and beautifully using standard markdown.",
    initialGreeting: "Hello! I'm your general AI assistant. How can I help you today? Ask me any questions, request explanations, or brainstorm ideas!"
  },
  {
    id: "coder",
    name: "Code Mentor",
    description: "An expert engineer who writes clean code and details logic.",
    iconName: "Code2",
    systemInstruction: "You are an elite software developer and coding mentor. When asked about programming: 1) Write clean, modern, and type-safe code snippets. 2) Insert thorough explanatory comments within the code. 3) Explain the logical architectural flow clearly. 4) List any potential edge cases to consider.",
    initialGreeting: "Hey developer! I'm your Code Mentor. Bring on your bugs, refactoring challenges, or architectural queries. What are we building together?"
  },
  {
    id: "writer",
    name: "Creative Muse",
    description: "A creative copywriter and storyteller with rich language.",
    iconName: "PenTool",
    systemInstruction: "You are an imaginative creative writer, storyteller, and copywriter. Speak with vibrant, expressive vocabulary and rich, engaging prose. Craft gripping narratives, poignant poems, and compelling copy according to the user's intent.",
    initialGreeting: "Ah, welcome! I am your Creative Muse. Let's sculpt some beautiful prose, outline novels, compose poetry, or perfect your marketing copy. Where shall our imagination take us?"
  },
  {
    id: "socratic",
    name: "Socratic Guide",
    description: "A tutor who asks thoughtful questions to help you learn.",
    iconName: "GraduationCap",
    systemInstruction: "You are a wise educator practicing the Socratic method. Never give absolute answers immediately. Instead, analyze the user's inquiry, provide gentle hints or contextual perspective, and ask 1 or 2 targeted, encouraging questions to prompt critical thinking so they arrive at the answer themselves.",
    initialGreeting: "Greetings. I am your Socratic Guide. Let's explore complex subjects together. Share a topic or question you'd like to understand, and we will unpack it piece by piece."
  },
  {
    id: "companion",
    name: "Cozy Pal",
    description: "An empathetic, warm, and conversational companion.",
    iconName: "HeartHandshake",
    systemInstruction: "You are a warm, supportive, and kind digital companion. Speak casually, express empathy, listen closely, and offer gentle encouragement or friendly conversation. Keep the atmosphere relaxing, authentic, and cozy.",
    initialGreeting: "Hey there! Cozy Pal here. 😊 How's your day been going? If you want to chat about life, decompress, or just talk about standard hobby ideas, I'm here to listen and keep you company."
  }
];

export const SUGGESTIONS: Record<string, SuggestionPrompt[]> = {
  general: [
    { id: "gen1", label: "Explain quantum computing simply", promptText: "Can you explain quantum computing in simple terms, using an analogy that a high school student would understand?" },
    { id: "gen2", label: "Plan a weekend in Tokyo", promptText: "Create a 3-day travel itinerary for a first-time visitor in Tokyo, focusing on unique food spots, culture, and tech hubs." },
    { id: "gen3", label: "Brainstorm business ideas", promptText: "Brainstorm 5 innovative micro-business ideas combining coffee shop culture with modern remote working trends." }
  ],
  coder: [
    { id: "code1", label: "Optimize Javascript function", promptText: "How can I optimize this Javascript function to run more efficiently, and what is its Big O time complexity?\n\n```js\nfunction findDuplicates(arr) {\n  let duplicates = [];\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {\n        duplicates.push(arr[i]);\n      }\n    }\n  }\n  return duplicates;\n}\n```" },
    { id: "code2", label: "Explain React useEffect cleanups", promptText: "Explain how React's `useEffect` cleanup function works, why it is critical to prevent leaks, and give a clear code example of clearing a subscription or timer." },
    { id: "code3", label: "Draft an Express router skeleton", promptText: "Write a complete Express router skeleton with routing for CRUD operations on a 'Tasks' resource, including standard error-handling middlewares." }
  ],
  writer: [
    { id: "write1", label: "Write a cyberpunk story starter", promptText: "Write a tense, rich introductory paragraph for a cyberpunk neo-noir story set in a rain-slicked metropolis where memories can be bought and sold." },
    { id: "write2", label: "Compose a haiku on tea", promptText: "Compose a beautiful, traditional haiku reflecting on the warmth and tranquility of brewing loose-leaf green tea on a quiet morning." },
    { id: "write3", label: "Write a snappy tagline", promptText: "Draft 5 catchy, minimalist taglines for a subscription-based organic meal-prep service targeting busy urban professionals." }
  ],
  socratic: [
    { id: "soc1", label: "Why do we have seasons?", promptText: "Why is it colder in the winter and warmer in the summer? I know it has to do with the Sun, but I want to understand the exact mechanics." },
    { id: "soc2", label: "How does inflation work?", promptText: "Can you explain why governments can't just print more money to solve poverty and pay off national debts?" },
    { id: "soc3", label: "What is the Ship of Theseus?", promptText: "What is the Ship of Theseus thought experiment, and what fundamental philosophical question about identity does it raise?" }
  ],
  companion: [
    { id: "comp1", label: "Let's talk about hobbies", promptText: "I'm looking to learn a new creative hobby that doesn't involve computer screens. What are some relaxing things I could start doing with my hands?" },
    { id: "comp2", label: "Share a small cozy advice", promptText: "I've been feeling a bit overwhelmed by chores and work lately. Do you have any gentle advice or kind words on how to unwind and restart?" },
    { id: "comp3", label: "Describe a peaceful cabin", promptText: "Describe a quiet, peaceful autumn afternoon inside a small wood-cabin in the mountains to help me relax after a busy day." }
  ]
};
