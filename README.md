# MindBridge 🌿
### Mental Health First Responder AI — Powered by Gemma 4

> *Built for the [Gemma 4 Challenge on DEV.to](https://dev.to/challenges/gemma4)*

MindBridge is an empathetic, private mental health first responder app that uses **Gemma 4's 31B dense model** to listen, assess, and connect people experiencing mental health challenges with the right resources — instantly and free.

---

## 🎯 The Problem

Mental health crises don't wait for business hours. Over 970 million people worldwide live with a mental health disorder, yet access to professional help remains out of reach for billions due to cost, stigma, waitlists, and geography. In the critical moments when someone is struggling, they often have nowhere to turn.

## 💡 The Solution

MindBridge acts as a **mental health first responder** — not a replacement for therapy, but a compassionate bridge. It:

- **Listens** without judgment using Gemma 4's advanced language understanding
- **Assesses** severity with a structured triage system (low → moderate → high → crisis)
- **Analyzes multimodal input** — users can share journal entries, artwork, or any image alongside text
- **Connects** people to appropriate resources (hotlines, apps, exercises, online therapy)
- **Continues the conversation** with an empathetic chat interface

## 🤖 Why Gemma 4 31B?

The **Gemma 4 31B dense model** was the deliberate choice for this project for several reasons:

1. **Multimodal capability**: Users can upload images — a journal page, art, or anything expressive — and Gemma 4 analyzes the visual content alongside text, providing richer understanding that text-only models miss.

2. **128K context window**: Enables long, ongoing conversations without losing context — crucial for mental health support where continuity matters deeply.

3. **Advanced reasoning**: Mental health assessment requires nuanced understanding of emotional language, reading between the lines, and complex pattern recognition. Gemma 4's reasoning capabilities handle this well.

4. **Privacy-first deployment**: Via OpenRouter's free tier, this can run without a paid subscription, making it accessible to anyone.

5. **Responsible AI**: Gemma 4's safety training aligns with the sensitive nature of mental health conversations.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A free [OpenRouter API key](https://openrouter.ai) (Gemma 4 31B is on the free tier)

### Installation

```bash
git clone https://github.com/yourusername/mindbridge-gemma4
cd gemma4-mental-health
npm install
```

### Environment Setup

```bash
cp .env.example .env.local
# Edit .env.local with your values
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Architecture

```
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main app with step-based flow
│   │   ├── layout.tsx            # Root layout + fonts
│   │   ├── globals.css           # Design system + CSS variables
│   │   └── api/
│   │       ├── assess/route.ts   # Initial assessment endpoint
│   │       └── chat/route.ts     # Ongoing conversation endpoint
│   ├── components/
│   │   ├── AssessmentPanel.tsx   # Results display
│   │   ├── ChatInterface.tsx     # Real-time chat
│   │   ├── ImageUploader.tsx     # Drag-and-drop image input
│   │   ├── ResourceCard.tsx      # Mental health resource cards
│   │   └── TriageBadge.tsx       # Severity indicator
│   └── lib/
│       ├── gemma.ts              # Gemma 4 API integration
│       └── types.ts              # TypeScript types
```

### Data Flow

1. User describes their mental state (text + optional image)
2. **Gemma 4 31B** performs structured assessment → returns JSON with triage level, symptoms, coping strategies, resources
3. Results displayed with appropriate urgency (crisis → immediate hotlines displayed)
4. User continues conversation with empathetic Gemma 4-powered chat
5. All data processed in memory — nothing stored

---

## 🛡️ Safety Design

- **Crisis detection**: Any mention of self-harm/suicidal ideation triggers immediate display of crisis resources (988, Crisis Text Line)
- **Professional boundaries**: System prompts explicitly position MindBridge as a bridge, not a therapist
- **No data storage**: API keys stored only in browser memory; conversation data never persisted
- **Trauma-informed language**: System prompts use trauma-informed communication principles

---

## 📊 Triage Levels

| Level | Description | Example |
|-------|-------------|---------|
| 🟢 Low | Mild stress, general wellness | Work stress, mild anxiety |
| 🔵 Moderate | Anxiety, depression symptoms | Sleep problems, social withdrawal |
| 🟠 High | Severe symptoms, major crisis | Panic attacks, trauma symptoms |
| 🔴 Crisis | Immediate danger | Suicidal ideation, self-harm |

---

## 🌍 Impact

Mental health issues affect **1 in 4 people** at some point in their lives. MindBridge democratizes access to:
- Immediate, judgment-free support
- Structured symptom awareness
- Curated, verified resources
- Ongoing emotional support

Built with Gemma 4 because open models enable private, on-device deployments — critical for a domain where data sensitivity is paramount.

---

## ⚠️ Disclaimer

MindBridge is an AI-powered support tool, **not a medical service**. It is not a substitute for professional mental health care. If you are in crisis:

- **US**: Call or text **988** (Suicide & Crisis Lifeline)
- **US**: Text HOME to **741741** (Crisis Text Line)  
- **International**: [findahelpline.com](https://findahelpline.com)
- **Emergency**: Call **911** or your local emergency number

---

## 📝 License

MIT License — Open source, because mental health support should be accessible to everyone.

---

*Made with 💚 for the Gemma 4 Challenge · Powered by Google's Gemma 4 31B via OpenRouter*
