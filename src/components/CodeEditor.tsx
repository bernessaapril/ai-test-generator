"use client";

import { useRef, useCallback, useMemo } from "react";
import { Language, LANGUAGES } from "@/lib/constants";

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
}

export default function CodeEditor({
  code,
  onChange,
  language,
  onLanguageChange,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = useMemo(() => {
    return code.split("\n").length;
  }, [code]);

  const lineNumbers = useMemo(() => {
    return Array.from({ length: Math.max(lineCount, 15) }, (_, i) => i + 1);
  }, [lineCount]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    },
    [onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newValue = code.substring(0, start) + "  " + code.substring(end);
        onChange(newValue);

        // Restore cursor position after React re-render
        requestAnimationFrame(() => {
          textarea.selectionStart = start + 2;
          textarea.selectionEnd = start + 2;
        });
      }
    },
    [code, onChange]
  );

  const handleScroll = useCallback(() => {
    const textarea = textareaRef.current;
    const lineNumEl = textarea?.previousElementSibling;
    if (textarea && lineNumEl) {
      lineNumEl.scrollTop = textarea.scrollTop;
    }
  }, []);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.5rem",
        }}
      >
        <span className="card-title" style={{ marginBottom: 0 }}>
          📝 Source Code
        </span>
        <select
          className="language-select"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      <div className="editor-wrapper">
        <div className="line-numbers" style={{ overflow: "hidden" }}>
          {lineNumbers.map((num) => (
            <span key={num}>{num}</span>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="code-textarea"
          value={code}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          placeholder={`Paste your ${language} code here...\n\nExample:\nfunction add(a: number, b: number) {\n  return a + b;\n}`}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
      </div>
    </div>
  );
}
