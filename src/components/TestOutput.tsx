"use client";

import { useState, useMemo } from "react";
import { AGENTS, type AgentType } from "@/lib/constants";

interface TestOutputProps {
  results: Record<AgentType, string>;
  activeAgents: AgentType[];
  loading: boolean;
  currentAgent: AgentType | null;
  language: string;
}

export default function TestOutput({
  results,
  activeAgents,
  loading,
  currentAgent,
  language,
}: TestOutputProps) {
  const [activeTab, setActiveTab] = useState<AgentType | null>(null);
  const [copiedTab, setCopiedTab] = useState<AgentType | null>(null);

  // Auto-select first active tab
  const effectiveTab = useMemo(() => {
    if (activeTab && activeAgents.includes(activeTab)) return activeTab;
    if (currentAgent && activeAgents.includes(currentAgent)) return currentAgent;
    return activeAgents[0] || null;
  }, [activeTab, currentAgent, activeAgents]);

  const currentContent = effectiveTab ? results[effectiveTab] || "" : "";
  const hasResults = activeAgents.some((a) => results[a]?.length > 0);

  const handleCopy = async () => {
    if (!effectiveTab || !currentContent) return;
    try {
      await navigator.clipboard.writeText(currentContent);
      setCopiedTab(effectiveTab);
      setTimeout(() => setCopiedTab(null), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = currentContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedTab(effectiveTab);
      setTimeout(() => setCopiedTab(null), 2000);
    }
  };

  if (!loading && !hasResults) {
    return (
      <div className="card output-section">
        <div className="card-title">📊 Generated Tests</div>
        <div className="output-container">
          <div className="output-placeholder">
            Generated tests will appear here...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card output-section">
      <div className="card-title">📊 Generated Tests</div>

      {activeAgents.length > 0 && (
        <div className="output-tabs">
          {activeAgents.map((agent) => (
            <button
              key={agent}
              className={`output-tab ${effectiveTab === agent ? "active" : ""}`}
              onClick={() => setActiveTab(agent)}
            >
              {AGENTS[agent].icon} {AGENTS[agent].label}
              {loading && currentAgent === agent && " ⏳"}
              {!loading && results[agent]?.length > 0 && " ✓"}
            </button>
          ))}
        </div>
      )}

      <div className="output-container">
        {effectiveTab && (
          <div className="output-header">
            <span className="output-lang">{language}</span>
            <button
              className={`btn-copy ${copiedTab === effectiveTab ? "copied" : ""}`}
              onClick={handleCopy}
              disabled={!currentContent}
            >
              {copiedTab === effectiveTab ? "✓ Copied!" : "📋 Copy"}
            </button>
          </div>
        )}

        {loading && !currentContent && (
          <div className="output-placeholder">
            <span className="spinner" />
            Generating {effectiveTab ? AGENTS[effectiveTab].label : "tests"}...
          </div>
        )}

        {currentContent ? (
          <pre className="output-code">{currentContent}</pre>
        ) : loading ? null : (
          <div className="output-placeholder">
            Waiting for results...
          </div>
        )}
      </div>
    </div>
  );
}
