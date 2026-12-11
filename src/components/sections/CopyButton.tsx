"use client";

import { useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      // Clipboard access can be missing or refused; the address stays selectable.
      setMessage("Couldn’t copy. Select the address instead.");
    }
  };

  return (
    <span className="flex flex-wrap items-center gap-3">
      <button type="button" className="button" onClick={copy}>
        {label}
      </button>
      <span role="status" className="text-sm text-muted">
        {message}
      </span>
    </span>
  );
}
