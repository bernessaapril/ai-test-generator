"use client";

import { AGENTS, type AgentType } from "@/lib/constants";

interface AgentSelectorProps {
  selected: AgentType[];
  onChange: (agents: AgentType[]) => void;
}

export default function AgentSelector({ selected, onChange }: AgentSelectorProps) {
  const toggle = (agent: AgentType) => {
    if (selected.includes(agent)) {
      onChange(selected.filter((a) => a !== agent));
    } else {
      onChange([...selected, agent]);
    }
  };

  const selectAll = () => {
    const allAgents = Object.keys(AGENTS) as AgentType[];
    if (selected.length === allAgents.length) {
      onChange([]);
    } else {
      onChange(allAgents);
    }
  };

  const allSelected = selected.length === Object.keys(AGENTS).length;

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.75rem",
        }}
      >
        <span className="card-title" style={{ marginBottom: 0 }}>
          🤖 Test Agents
        </span>
        <button
          type="button"
          onClick={selectAll}
          style={{
            background: "none",
            border: "none",
            color: "var(--accent)",
            fontSize: "0.75rem",
            cursor: "pointer",
            padding: "0.25rem 0.5rem",
            fontFamily: "var(--font-sans)",
          }}
        >
          {allSelected ? "Deselect All" : "Select All"}
        </button>
      </div>

      <div className="agent-grid">
        {(Object.entries(AGENTS) as [AgentType, (typeof AGENTS)[AgentType]][]).map(
          ([key, agent]) => (
            <label
              key={key}
              className={`agent-card ${selected.includes(key) ? "selected" : ""}`}
            >
              <input
                type="checkbox"
                checked={selected.includes(key)}
                onChange={() => toggle(key)}
              />
              <div className="agent-info">
                <h4>
                  {agent.icon} {agent.label}
                </h4>
                <p>{agent.description}</p>
              </div>
            </label>
          )
        )}
      </div>
    </div>
  );
}
