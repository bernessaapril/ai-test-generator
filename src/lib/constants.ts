export const AGENTS = {
  unit: {
    label: "Unit Tests",
    description: "Individual function/method testing with mocks and assertions",
    icon: "🔬",
  },
  integration: {
    label: "Integration Tests",
    description: "Component interaction, API contracts, database flows",
    icon: "🔗",
  },
  "edge-case": {
    label: "Edge Cases",
    description: "Boundary values, null inputs, overflow, concurrency, security",
    icon: "⚡",
  },
  performance: {
    label: "Performance",
    description: "Benchmarks, load tests, memory profiling, complexity analysis",
    icon: "🏎️",
  },
} as const;

export type AgentType = keyof typeof AGENTS;

export const LANGUAGES = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "java", label: "Java" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
] as const;

export type Language = (typeof LANGUAGES)[number]["value"];
