"use client";

import { useState, useCallback } from "react";
import CodeEditor from "@/components/CodeEditor";
import AgentSelector from "@/components/AgentSelector";
import TestOutput from "@/components/TestOutput";
import { type AgentType, type Language } from "@/lib/constants";

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<Language>("typescript");
  const [selectedAgents, setSelectedAgents] = useState<AgentType[]>([
    "unit",
    "edge-case",
  ]);
  const [results, setResults] = useState<Record<AgentType, string>>({
    unit: "",
    integration: "",
    "edge-case": "",
    performance: "",
  });
  const [loading, setLoading] = useState(false);
  const [currentAgent, setCurrentAgent] = useState<AgentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!code.trim()) {
      setError("Please enter some code to generate tests for.");
      return;
    }

    if (selectedAgents.length === 0) {
      setError("Please select at least one test agent.");
      return;
    }

    setError(null);
    setLoading(true);
    setResults({ unit: "", integration: "", "edge-case": "", performance: "" });

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          language,
          agents: selectedAgents,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(
          errData?.error || `Server error: ${response.status}`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data: ")) continue;

          try {
            const data = JSON.parse(trimmed.slice(6));

            if (data.type === "agent_start") {
              setCurrentAgent(data.agent);
            } else if (data.type === "content") {
              setResults((prev) => ({
                ...prev,
                [data.agent]: (prev[data.agent] || "") + data.content,
              }));
            } else if (data.type === "agent_end") {
              setCurrentAgent(null);
            } else if (data.type === "error") {
              setError(data.error);
            } else if (data.type === "done") {
              // Stream complete
            }
          } catch {
            // Skip malformed events
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
    } finally {
      setLoading(false);
      setCurrentAgent(null);
    }
  }, [code, language, selectedAgents]);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🧪 AI Test Generator</h1>
        <p>
          Powered by Xiaomi MiMo — Generate comprehensive tests with specialized
          AI agents
        </p>
      </header>

      <div className="main-grid">
        <div className="card">
          <CodeEditor
            code={code}
            onChange={setCode}
            language={language}
            onLanguageChange={setLanguage}
          />
        </div>

        <div className="card">
          <AgentSelector
            selected={selectedAgents}
            onChange={setSelectedAgents}
          />

          <button
            className="btn-generate"
            onClick={handleGenerate}
            disabled={loading || !code.trim() || selectedAgents.length === 0}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Generating...
              </>
            ) : (
              "⚡ Generate Tests"
            )}
          </button>

          {error && <div className="error-box">{error}</div>}

          {loading && (
            <div className="status-bar">
              <span className="status-dot loading" />
              {currentAgent
                ? `Generating ${currentAgent} tests...`
                : "Processing..."}
            </div>
          )}
        </div>

        <TestOutput
          results={results}
          activeAgents={selectedAgents}
          loading={loading}
          currentAgent={currentAgent}
          language={language}
        />
      </div>
    </div>
  );
}
