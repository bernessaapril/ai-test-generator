# 🧪 AI Test Generator

**AI-powered test generation engine leveraging Xiaomi MiMo's reasoning capabilities.**

Generates unit tests, integration tests, edge case tests, and performance benchmarks through specialized AI agents with chain-of-thought reasoning.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        AI Test Generator                        │
│                    Next.js 14 + TypeScript                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────────┐    ┌───────────────────────┐  │
│  │   Code    │───▶│  Language     │───▶│   Agent Selector      │  │
│  │  Editor   │    │  Selector    │    │  ☐ Unit  ☐ Integration│  │
│  └──────────┘    └──────────────┘    │  ☐ Edge  ☐ Perf       │  │
│                                       └───────┬───────────────┘  │
│                                               │                  │
│                                               ▼                  │
│                          ┌──────────────────────────────┐       │
│                          │     /api/generate (route)     │       │
│                          └──────────┬───────────────────┘       │
│                                     │                            │
│                    ┌────────────────┼────────────────┐           │
│                    ▼                ▼                ▼           │
│         ┌─────────────┐  ┌──────────────┐  ┌──────────────┐     │
│         │ Unit Test    │  │ Integration  │  │ Edge Case    │     │
│         │ Agent        │  │ Agent        │  │ Agent        │     │
│         └──────┬──────┘  └──────┬───────┘  └──────┬───────┘     │
│                │                │                  │             │
│                ▼                ▼                  ▼             │
│         ┌──────────────────────────────────────────────────┐    │
│         │              Xiaomi MiMo (MoE-A3B)               │    │
│         │         OpenAI-Compatible API Endpoint            │    │
│         │           Chain-of-Thought Reasoning              │    │
│         └──────────────────────┬───────────────────────────┘    │
│                                │                                │
│                                ▼                                │
│         ┌──────────────────────────────────────────────────┐    │
│         │              Test Output Panel                    │    │
│         │    ┌──────────────────────────────────────┐      │    │
│         │    │  Generated tests with syntax hints    │      │    │
│         │    │  [Copy to Clipboard] button           │      │    │
│         │    └──────────────────────────────────────┘      │    │
│         └──────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## ✨ Features

- **Multi-Agent Architecture** — Four specialized AI agents for different test categories
- **Chain-of-Thought Reasoning** — MiMo's advanced reasoning for high-quality test generation
- **6 Language Support** — Python, JavaScript, TypeScript, Java, Go, Rust
- **Dark Theme UI** — Professional developer-friendly interface
- **One-Click Copy** — Generated tests copy to clipboard instantly
- **Streaming Responses** — Real-time test generation output

## 🤖 Agents

| Agent | Purpose |
|-------|---------|
| **Unit Test Agent** | Individual function/method testing with mocks and assertions |
| **Integration Test Agent** | Component interaction, API contracts, database flows |
| **Edge Case Agent** | Boundary values, null/undefined, overflow, concurrency, security |
| **Performance Test Agent** | Benchmarks, load tests, memory profiling, complexity analysis |

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **AI Model**: Xiaomi MiMo (MoE-A3B-Thinking) via OpenAI-compatible API
- **Styling**: Hand-crafted CSS (dark theme)
- **Runtime**: Node.js 18+

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A MiMo API key (from your MiMo provider)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-test-generator.git
cd ai-test-generator

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your MIMO_API_KEY and MIMO_API_BASE_URL

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## 📡 API Documentation

### `POST /api/generate`

Generate tests for provided source code.

**Request Body:**

```json
{
  "code": "function add(a: number, b: number) { return a + b; }",
  "language": "typescript",
  "agents": ["unit", "integration", "edge-case", "performance"]
}
```

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `code` | `string` | Yes | Source code to generate tests for |
| `language` | `string` | Yes | One of: `python`, `javascript`, `typescript`, `java`, `go`, `rust` |
| `agents` | `string[]` | Yes | Array of agent types to invoke |

**Response (streaming):**

Server-Sent Events stream. Each event:

```
data: {"agent":"unit","content":"import { describe, it..."}
data: {"agent":"edge-case","content":"// Testing boundary values..."}
data: [DONE]
```

**Error Response:**

```json
{
  "error": "Invalid request",
  "details": "At least one agent must be selected"
}
```

## 📸 Screenshots

<!-- Add screenshots here -->
```
┌─────────────────────────────────────────────────┐
│  🧪 AI Test Generator                           │
│                                                  │
│  ┌─────────────────────────────────────────────┐│
│  │  Paste your code here...                    ││
│  │                                             ││
│  └─────────────────────────────────────────────┘│
│                                                  │
│  Language: [TypeScript ▾]                        │
│                                                  │
│  ☑ Unit Tests  ☑ Integration Tests              │
│  ☑ Edge Cases  ☑ Performance Benchmarks         │
│                                                  │
│  [⚡ Generate Tests]                             │
│                                                  │
│  ┌─────────────────────────────────────────────┐│
│  │  Generated Output                    [Copy] ││
│  │  ─────────────────────────────────────────  ││
│  │  // Unit tests generated by MiMo...        ││
│  └─────────────────────────────────────────────┘│
└─────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
ai-test-generator/
├── src/
│   ├── app/
│   │   ├── api/generate/
│   │   │   └── route.ts          # API endpoint
│   │   ├── globals.css            # Dark theme styles
│   │   ├── layout.tsx             # Root layout
│   │   └── page.tsx               # Main page
│   ├── components/
│   │   ├── AgentSelector.tsx      # Test type checkboxes
│   │   ├── CodeEditor.tsx         # Code input with line numbers
│   │   └── TestOutput.tsx         # Output display with copy
│   └── lib/
│       ├── mimo.ts                # MiMo API client
│       └── prompts.ts             # Agent system prompts
├── .env.example                   # Environment template
├── .gitignore
├── next.config.js
├── package.json
├── tsconfig.json
└── vercel.json
```

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [Xiaomi MiMo](https://github.com/XiaomiMiMo) for the reasoning model
- [Next.js](https://nextjs.org) for the application framework
