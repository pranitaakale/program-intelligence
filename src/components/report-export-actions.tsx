"use client";

import { useState } from "react";

type Props = {
  text: string;
  fileName: string;
  copyLabel?: string;
};

export default function ReportExportActions({ text, fileName, copyLabel = "Copy summary" }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileName}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="report-export-actions">
      <button type="button" onClick={copy}>{copied ? "Copied" : copyLabel}</button>
      <button type="button" className="secondary" onClick={download}>Export .txt</button>
      <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </div>
  );
}
