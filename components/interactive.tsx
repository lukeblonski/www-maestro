"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Check } from "lucide-react";
import { content as c } from "@/lib/content";

/**
 * Chapter index: the current chapter is the last one whose top edge has passed a line
 * 35% down the window (the first one before that). Recomputed once per frame on scroll
 * and resize, and once on mount, so a page opened from a link with an anchor marks the
 * right chapter straight away.
 */
export function ChapterIndex({
  items,
  label,
}: {
  items: { id: string; label: string }[];
  label: string;
}) {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const chapters = items.map((item) => document.getElementById(item.id));
    let frame = 0;
    function markChapter() {
      frame = 0;
      const probe = window.innerHeight * 0.35;
      let next = 0;
      chapters.forEach((chapter, i) => {
        if (chapter && chapter.getBoundingClientRect().top <= probe) next = i;
      });
      setCurrent(next);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(markChapter);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    markChapter();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <nav className="index" aria-label={label}>
      {items.map((item, i) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={i === current ? "on" : undefined}
          aria-current={i === current ? "true" : undefined}
        >
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
}

export function FAQ() {
  return (
    <div className="faq-list">
      {c.faq.items.map((item) => (
        <details key={item.question}>
          <summary>{item.question}</summary>
          <p>
            {item.answer}
            {item.emphasis ? (
              <>
                {" "}
                <strong>{item.emphasis}</strong>
              </>
            ) : null}
          </p>
        </details>
      ))}
    </div>
  );
}

/**
 * "Install maestro" with two options in a disclosure panel (no menu roles). The panel is in
 * the HTML from the start, hidden until the button is clicked; a second click or Escape
 * closes it. "Copy setup prompt" puts the prompt on the clipboard and shows a check mark with
 * "Prompt copied" for 2 s; "Start in Claude.ai" opens Claude.ai with the prompt in a new tab.
 */
export function InstallButton({ align = "start" }: { align?: "start" | "end" }) {
  const t = c.install;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const panelId = `${id}-options`;
  const noteId = `${id}-note`;
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(t.prompt);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className={align === "end" ? "install install-end" : "install"}>
      <button
        ref={button}
        type="button"
        className="btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((was) => !was)}
      >
        {t.button}
      </button>
      <div id={panelId} className="install-panel" hidden={!open}>
        <div className="install-item">
          <button type="button" className="install-option" aria-describedby={noteId} onClick={copy}>
            {t.copy}
          </button>
          <p id={noteId} className="install-note">
            {t.copyNote}
          </p>
          <p className="install-copied" role="status" aria-live="polite">
            {copied ? (
              <>
                <Check aria-hidden="true" />
                {t.copied}
              </>
            ) : null}
          </p>
        </div>
        <div className="install-item">
          <a className="install-option" href={t.claudeUrl} target="_blank" rel="noopener noreferrer">
            {t.claude}
          </a>
        </div>
      </div>
    </div>
  );
}
