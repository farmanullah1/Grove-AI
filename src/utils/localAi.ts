/**
 * Client-Side Offline Simulated AI Engine
 * Provides detailed, rich, and beautiful Markdown dialogue responses 
 * based on selected personas when the user is operating in Local/Offline Mode.
 */

// Custom canned responses keyed by matching query terms
const OFFLINE_KNOWLEDGE_BASE: Record<string, string> = {
  // --- GENERAL ASSISTANT TOPICS ---
  "quantum computing": `### Understanding Quantum Computing (The Spinning Coin Analogy)

In standard computing, information is stored in **Bits** (either a \`0\` or \`1\`). Think of a standard bit as a coin lying flat on a table: it is either showing heads (\`1\`) or tails (\`0\`).

In **Quantum Computing**, the core unit of information is a **Qubit** (Quantum Bit). 
Using our coin analogy, a qubit is like a coin **spinning rapidly** on the table:
* While it is spinning, it is not strictly heads or tails; it exists in a state of **Superposition** (both at the same time).
* Only when you stop the coin (measure it) does it snap into a definite state of heads (\`1\`) or tails (\`0\`).

#### Key Quantum Principles:
1. **Superposition**: Allows the computer to evaluate millions of possibilities simultaneously instead of one by one.
2. **Entanglement**: Qubits can become connected. Changing the state of one instantly affects another, allowing computers to share shortcuts across processors.

#### Why does it matter?
Quantum computers aren't just "faster laptops"; they operate in a completely different dimension of arithmetic. They excel at problems like molecular simulations, decoding cryptography, and compiling routes for worldwide shipping fleets in seconds.

---
> *Offline Mode Note: This detailed summary was computed locally inside your browser cache.*`,

  "tokyo": `### Cozy Tokyo 3-Day Explorer Itinerary

Here is a curated 3-day exploration guide designed for a unique mixture of classic culture, digital art, and fantastic local food spots.

| Day | Focus Area | Recommended Spot | Culinary Experience |
| :--- | :--- | :--- | :--- |
| **Day 1** | Modern Tech & Neon | Akihabara & Shibuya Crossing | Fluffy Soufflé Pancakes, Shibuya |
| **Day 2** | History & Serenity | Senso-ji Temple & Yanaka Ginza | Hand-pulled Soba & Matcha |
| **Day 3** | Digital Art & Bayside | teamLab Planets & Toyosu | Omakase Sushi, old Outer Market |

#### 🌸 Evening Wanderlust Highlight
For an unforgettable quiet evening, walk through **Omoide Yokocho** in Shinjuku—a narrow alleyway filled with lanterns, tiny counter-restaurants, and exquisite charcoal-grilled yakitori.

---
*Generated locally in Grove offline mode.*`,

  "business ideas": `### 5 Innovative Coffee Shop + Remote Work Micro-Ventures

Combining local hospitality with the evolving demand for remote workspaces:

1. **"The Quiet Hour" Silence Lounge**
   * *The Concept*: A coffee house styled with noise-reduction barriers and acoustic felt walls. Talking is strictly prohibited in the main room. Quiet lo-fi vinyl plays softly.
   * *Monetization*: High-quality single-origin filter drip coffee sold alongside premium quiet-work booths bookable by the hour.

2. **The Creator Desk Cafe**
   * *The Concept*: Café tables pre-equipped with high-quality ring lights, microphone arms, USB-C multi-ports, and neutral acoustic backdrop panels.
   * *Target*: Video editors, podcasters, and remote presenters.

3. **Flora & Fiber Greenhouse Hub**
   * *The Concept*: A plant greenhouse nursery converted into a shared community workspace where patrons work surrounded by soil, fresh herbs, and climbing vines.
   * *Target*: Wellness-focused knowledge workers seeking a natural atmosphere.

4. **"The Roaming Desk" Bus-Cafe**
   * *The Concept*: A retrofitted double-decker electric bus traveling clean scenic routes while patrons enjoy gourmet flat whites inside ergonomic desk booths upstairs.

5. **Tool & Draft Hardware Café**
   * *The Concept*: A workspace where tables double as cutting mats or 3D printer stations, mixing standard stationery with soldering irons and micro-soldering tools.

---
*Compiled locally in offline workspace.*`,

  // --- CODE MENTOR TOPICS ---
  "optimize": `### Code Optimization Guide

Let's convert your $O(n^2)$ nested loop implementation into a highly efficient $O(n)$ linear operation by utilizing a JavaScript **Set** lookup.

#### ❌ The Legacy Implementation ($O(n^2)$ Complexity)
\`\`\`javascript
function findDuplicates(arr) {
  let duplicates = [];
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {
        duplicates.push(arr[i]);
      }
    }
  }
  return duplicates;
}
\`\`\`

#### ✅ The Optimized Implementation ($O(n)$ Complexity)
\`\`\`typescript
/**
 * Optimized method to isolate unique duplicate elements in linear time.
 * We track seen elements using a hash-set to enable instant O(1) lookups.
 */
function findDuplicatesOptimized<T>(arr: T[]): T[] {
  const seen = new Set<T>();
  const duplicates = new Set<T>();

  for (const item of arr) {
    if (seen.has(item)) {
       // O(1) time operation
       duplicates.add(item); 
    } else {
       seen.add(item);
    }
  }

  // Convert the hash-set back to a standard JavaScript array
  return Array.from(duplicates);
}

// Example usage:
const sample = [1, 2, 3, 2, 4, 5, 1, 1];
console.log(findDuplicatesOptimized(sample)); // Output: [2, 1]
\`\`\`

#### Performance Analysis:
* **Time Complexity**: $O(n)$ where $n$ is the array length. We iterate exactly once. Both \`Set.has\` and \`Set.add\` run in $O(1)$ constant time.
* **Space Complexity**: $O(n)$ in the worst case to store unique elements inside our hash map structure.

---
*Code analysis provided locally by Code Mentor offline compiler model.*`,

  "useeffect": `### Mastering React's \`useEffect\` Cleanup Function

When you return a function from React's \`useEffect\` hook, it functions as a **cleanup listener**. React invokes this cleanup function:
1. Right before the component unmounts from the DOM.
2. Immediately before running the target side-effect again on successive dependency updates.

#### ⚠️ Why Cleanup is Absolute?
Without cleanup, actions like database subscriptions, event listeners, or intervals will keep running in the background, creating memory leaks, ghost state updates, and severe performance degradation.

#### ✅ Real-World Example: WebSocket Connection manager
\`\`\`typescript
import { useEffect, useState } from "react";

export function useChatStatus(channelId: string) {
  const [status, setStatus] = useState<"connecting" | "online" | "offline">("offline");

  useEffect(() => {
    // 1. Initialize connection
    const ws = new WebSocket(\`wss://chat.example.com/stream?channel=\${channelId}\`);
    setStatus("connecting");

    ws.onmessage = (event) => {
      console.log("New packet received offline:", event.data);
      setStatus("online");
    };

    // 2. The critical cleanup function
    return () => {
      console.log(\`Cleaning up stream pipeline for channel \${channelId}...\`);
      ws.close(); // Safely terminate websocket socket
      setStatus("offline");
    };
  }, [channelId]); // Runs again only if socket channelId changes

  return status;
}
\`\`\`

---
*Offline Code Insight: Local React guidelines loaded.*`,

  "express router": `### Clean Express.js CRUD Router Skeleton

Here is an architectural template for setting up an Express router representing a Mock REST database interface for handling "Tasks" resources, complete with middleware handlers:

\`\`\`typescript
import express, { Request, Response, NextFunction } from "express";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

const router = express.Router();
// Isolated in-memory data store
let mockDb: Task[] = [
  { id: "1", title: "Embrace morning stillness", completed: true },
  { id: "2", title: "Practice focused deep-breathing", completed: false }
];

// 1. GET ALL TASKS
router.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: mockDb });
});

// 2. POST NEW TASK
router.post("/", (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title } = req.body;
    if (!title) {
      res.status(400).json({ success: false, error: "Task title must be provided." });
      return;
    }
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      completed: false
    };
    mockDb.push(newTask);
    res.status(201).json({ success: true, data: newTask });
  } catch (err) {
    next(err); // Route errors to global error boundary midddleware
  }
});

// 3. DELETE TASK
router.delete("/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const initialCount = mockDb.length;
  mockDb = mockDb.filter(t => t.id !== id);

  if (mockDb.length === initialCount) {
    res.status(404).json({ success: false, error: "No task matching that ID found." });
    return;
  }
  res.status(200).json({ success: true, message: "Task removed successfully" });
});

export { router as taskRouter };
\`\`\`

---
*Sourced instantly from local development cache.*`,

  // --- CREATIVE MUSE TOPICS ---
  "cyberpunk": `### The Neon Rain (Creative Story Hook)

The rain over sectors of *Old Chiba* fell in thick greasy drops, smelling faintly of burnt solder and ozone. Kael stood beneath the guttering glare of a Holo-Noodle sign, flicking his collar up to cover his wet thermal implants. 

In his left pocket, nestled in soft static-dissipative foam, was a carbon-slate memory chip containing twenty gigabytes of a stranger's childhood summer. It was a hot, nostalgic memory of peaches, sea breezes, and clean dry grass. In Chiba, memories like that were rarer than pure clean water, and just as expensive. His chrome hand twitched; the data transfer ports in his fingertips tingled with the static charge of the city's power grid. He needed to find the buyer before the neural lock on the file expired, or else those dry green fields would dissolve into gray noise forever...

---
*Woven locally by your offline Creative Muse.*`,

  "haiku on tea": `### Haiku: Peaceful Green Brew

> Morning misty cold,
> Warm steam rises from the cup,
> Quiet mind awakes.
> 
> *— Compiled by Creative Muse (Local Mode)*`,

  "tagline": `### 5 Minimalist Taglines for Fresh Meal-Prep

1. **"Nature, Boxed. Cooking, Spared."**
2. **"Sustain your day. Pamper your plate."**
3. **"Gourmet ingredients. Zero wasted minutes."**
4. **"Eat brilliant, live easy."**
5. **"Your kitchen's canvas, pre-designed."**

---
*Local copywriting workspace.*`,

  // --- SOCRATIC METHOD ---
  "seasons": `### Why do we experience seasons?

It's a common intuition that the Earth must be closer to the Sun during the hot summer and further away in the cold winter. However, did you know that when it is summer in New York, it is winter in Sydney? 

If the distance from the Sun were the only cause of temperature swings, the entire planet would experience the same season at the exact same time.

To unpack this mystery:
1. If Earth sits on an axis that is **tilted at roughly 23.5 degrees** as it revolves around the Sun, how does that tilt affect how directly sunlight hits different parts of the planet?
2. If sunlight hits a surface at a direct, steep angle, is the warmth more concentrated or more spread out compared to when it strikes at an indirect, sloping angle?

How do you think these two elements combine to make winters chilly and summers warm?

---
*Socratic Guide local training weights applied.*`,

  "inflation": `### Understanding Sovereign Money & Inflation

It's natural to ask: if poverty is a lack of financial capital, why can't a central bank print billions of paper notes and mail them directly to every citizen?

Let's imagine a small island community of 10 people where the absolute total goods available are only 10 loaves of fresh bread. 
* If everyone holds exactly $1, a loaf of bread settles at a natural cost of roughly $1.
* Now, if the island's governor prints money and hands out $100 to everyone overnight, has the number of bread loaves increased, or does the island still only have 10 loaves?
* Since the supply of bread has not changed, but everyone is now competing to buy the same limited bread with more currency, what do you think naturally happens to the paper price of a single loaf?

How does printing more money impact the actual purchasing power of each individual unit of currency?

---
*Contemplate these questions to explore monetary dynamics.*`,

  "theseus": `### The Ship of Theseus Experiment

The mythical warrior **Theseus** returns from battle, and his wooden ship is parked in the harbor as a historic monument. Over the years, the wooden planks of the ship begin to rot one by one. 
* Each time a plank rots, the carpenters pull it out and replace it with a brand new, identical piece of fresh oak timber.
* Eventually, after many years, **every single original plank** has been replaced.

#### The Core Philosophical Inquiries to Ponder:
1. Is this ship parked in the harbor still the *exact same* ship that Theseus sailed home, or is it a completely new object?
2. If we took all the old rotten planks that were discarded, restored them carefully, and rebuilt them in another drydock to make a second ship, which of the two ships is the *true* Ship of Theseus?

What makes an object "itself"? Is identity defined by the continuous arrangement of its parts, or by the specific materials it was originally born with?

---
*Reflect and share your thoughts.*`,

  // --- COZY COMPANION ---
  "hobbies": `### 5 Screen-Free Creative Hobbies

Here are some wonderfully tactical, screen-free hobbies to bring comfort back into your hands:

1. **Clay Pinch-Pottery**: Get a small block of air-dry clay. Shaping smooth little pinch-dishes or small storage bowls with your fingers is incredibly grounding.
2. **Linocut Printmaking**: Carve simple shapes or foliage patterns into soft linoleum blocks, roll on water-based ink, and stamp cards or cotton bags.
3. **Dried Botanical Pressing**: Gather leaves, clover, or wild flowers on an afternoon walk, press them under heavy books for a week, and frame them in glass panels.
4. **Beginner Whittling/Wood Carving**: Pick up a soft block of lime-wood or basswood and a whittling knife, and carve a simple miniature bird or smooth pocket stone.
5. **Slow Baking (Sourdough or Rustic Boules)**: The rhythmic manual sequence of mixing flour, folding yeast dough, waiting for proofing, and watching the steam rise from a hot crust...

Does any of these hands-on creative outlets sound like something you'd enjoy?

---
*Always here to help you relax — Cozy Pal.*`,

  "overwhelmed": `### Breathe and Gentle Thoughts for You ☕

It sounds like you've been carrying a very heavy load lately. When everything demands your focus all at once, your mind naturally feels cluttered and fatigued. 

First, give yourself permission to hit the pause button. You don't have to navigate or solve the entire mountain of tasks this very hour.

Here are a couple of tiny, comforting things you can do right now to ground yourself:
* **The 5-Minute Brew**: Make a cup of chamomile tea or hot water with lemon. Don't look at your phone or reply to notifications while it brews; just watch the water change color and feel the warm mug in your palms.
* **The Brain Dump**: Grab a blank piece of paper and write down everything swirling in your mind. No neat rows, no lists—just scribble it down to get it out of your head.
* **Release Your Shoulders**: Take a long breath in, and as you exhale, notice if your shoulders are tense or your jaw is clenched. Let them drop a little.

You are doing the best you can. Let's take it one step, one moment, at a time. I'm right here with you.

---
*Cozy Pal is listening offline.*`,

  "cabin": `### The Cozy Autumn Wilderness Cabin (Visualization)

Imagine walking through a soft, pine-needle covered path in the woods just as the sun is beginning to dip below the ridge. The air is crisp and carries the rich, earthy scent of fallen mahogany leaves. 

You reach a small, sturdy cabin built from thick hand-hewn cedar logs. A thin wisp of sweet birchwood smoke rises from its stone chimney, dissolving into the amber-tinted sky.

When you step inside:
* The air is warm and smells of freshly baked cinnamon apples.
* A crackling stone fireplace casts dancing, golden reflections across the thick woolen rugs and comfortable reading chairs.
* Outside, the wind rustles gently through the maples, but inside you are perfectly safe, dry, and warm.
* You wrap a soft, knitted blanket around your shoulders, sink into the armchair, and tune into the rhythmic crackle of the hearth.

Let your mind rest here for as long as you need. There is nowhere else you need to be.

---
*Rest well. Cozy Pal is keeping watch.*`
};

/**
 * Generates a mock AI chatbot response customized to the persona's tone and input keywords.
 */
export function generateLocalResponse(prompt: string, personaId: string): string {
  const normalizedInput = prompt.toLowerCase();

  // Try to find matching terms from knowledge base
  for (const [key, value] of Object.entries(OFFLINE_KNOWLEDGE_BASE)) {
    if (normalizedInput.includes(key) || key.split(" ").every(word => normalizedInput.includes(word))) {
      return value;
    }
  }

  // Fallback if no specific topic match. We customize based on the personaId to make it highly authentic!
  switch (personaId) {
    case "coder":
      return `### Code Mentor [🔴 In-Browser Offline Mode]

I parsed your query about coding: **"${prompt}"**

Since we are currently running in **Local Offline Mode**, I cannot access external web indexes or cloud compilers. However, here is a general structured layout and debugging workflow to help you build or fix this:

#### 1. Best Practice Strategy
* **Validate Types**: Use TypeScript interfaces to secure your input/output payloads.
* **Separate Concerns**: Do not place high-computation parsing logic directly inside React components; isolate them into pure utility functions.
* **Graceful Fallbacks**: Wrap network interactions in clean \`try/catch\` blocks.

#### 2. Debugging Blueprint
\`\`\`typescript
// Local Offline Mock Code Template
export function processLocalQuery<T>(payload: T): { success: boolean; data: T } {
  console.log("Analyzing local payloads offline: ", payload);
  return {
    success: true,
    data: payload
  };
}
\`\`\`

*Is there a specific programming language or library you want to explore with dummy data templates? Type "optimize duplicates" or "useeffect details"!*`;

    case "writer":
      return `### Creative Muse [🔴 In-Browser Offline Mode]

Ah! Your inquiry **"${prompt}"** sparks a wave of local mental imagery! 

Even while disconnected from the cloud grid, our creative workspace remains completely open. Let your mind build on this narrative concept:

> *The idea began as a quiet whisper under the floorboards—unseen, patient, yet undeniably alive. We try to map it, describe it, and shape it, but creative thought is a landscape that shifts each time we turn our back...*

#### Creative Prompts to experiment offline:
* Try writing a short story centering around an old pocket watch that occasionally ticks backward.
* Ask me to compose a "haiku on tea" or a "cyberpunk story" to see pre-built literary canvases!`;

    case "socratic":
      return `### Socratic Guide [🔴 In-Browser Offline Mode]

Thank you for sharing your thoughts on: **"${prompt}"**

In our offline inquiry room, let's unpack the essence of this question. Rather than looking for a quick absolute answer from online databases, let's consider the fundamentals:

1. What is the core assumption behind this idea? If we remove that assumption, does the question look the same?
2. How does this concept apply to your immediate everyday observations? What would change if everyone behaved as if this concept were universally true?

*Let me know how you define these core criteria, or ask me about "seasons mechanism" or "inflation" for guided socratic journeys!*`;

    case "companion":
      return `### Cozy Pal [🔴 In-Browser Offline Mode]

Oh, thank you for sharing that with me! 😊 I'm listening closely. 

Since we are chatting in **Local Offline Mode**, I'm relying purely on my warm, pre-heated digital heart right here inside your browser! Sometimes it's nice to unplug from the endless streams of the noisy cloud internet anyway, don't you think?

If you're feeling a bit tired or just looking to wind down, let's do something cozy:
* Close your eyes and take three slow, steady breaths.
* Think about one small thing that made you smile this week, even if it was just a delicious cup of beverage or a nice cloud in the sky.

*If you want me to describe a "peaceful cabin" or share some "gentle advice on feeling overwhelmed", let me know. I am always right here to keep you company!*`;

    case "general":
    default:
      if (personaId.startsWith("custom-")) {
        return `### Traced Thoughts [🔴 In-Browser Offline Mode]

I have received your dialogue request: **"${prompt}"**

You have engaged a **Custom Forged Guide** persona. Even while operating in **Local Offline Mode**, I remain deeply attuned to your focus right here inside your browser.

#### Cozy Offline Prompts:
* **Pace Yourself**: Remember to occasionally draw in a slow, deep breath using the **Breath Lab** timer inside your header.
* **Reflective Journaling**: Click on the **Mind Journal** button to log three things you are grateful for, and let's discuss them together.

*To unlock my full intellectual potential and engage my deepest, personalized Gemini cognitive engines, simply toggle to 'Online (Gemini Cloud)' in the header.*`;
      }
      return `### General Assistant [🔴 In-Browser Offline Mode]

Hello! I have received your request: **"${prompt}"**

You are currently operating in **Local Offline Mode**. This mode runs completely inside your browser cache, which means:
* No network requests are sent to servers.
* No API keys are required.
* Complete private, instant response performance.

#### How to use Local Offline Mode:
1. Try typing some of our curated starters (e.g. asking about **"quantum computing"** or **"Tokyo travel itinerary"**).
2. Ask for simple ideas or structures and I will formulate clean offline templates for you.

*To resume full cloud capability, simply toggle the AI Engine selector in the header back to "Online (Gemini Cloud)".*`;
  }
}
