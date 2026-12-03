"use client";
import { useEffect, useId, useRef, useState } from "react";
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

/** Copy and check icons of the "Copy setup prompt" row, the Claude mark and the button arrow, from the mockup. */
function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ClaudeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * "Install maestro" with two options in a disclosure panel (no menu roles), laid out as in the
 * mockup v3 (context/changes/przycisk-instalacji-makieta/makieta/). The panel is in the HTML from
 * the start, hidden until the button is clicked; a second click, a click anywhere outside it
 * (also on another "Install maestro") or Escape closes it. "Copy setup prompt" puts the prompt on
 * the clipboard and turns the whole row into a check mark with "Prompt copied" for 2 s;
 * "Start in Claude.ai" opens Claude.ai with the prompt in a new tab.
 */
export function InstallButton({ place }: { place: "top" | "hero" | "close" }) {
  const t = c.install;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const panelId = `${id}-options`;
  const copyId = `${id}-copy`;
  const noteId = `${id}-note`;
  const claudeId = `${id}-claude`;
  const claudeNoteId = `${id}-claude-note`;
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    function onClick(e: MouseEvent) {
      if (e.target instanceof Node && root.current?.contains(e.target)) return;
      setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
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
    <div ref={root} className={`inst inst-${place}`}>
      <button
        ref={button}
        type="button"
        className="btn inst-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((was) => !was)}
      >
        {t.button}
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      <div id={panelId} className="inst-menu" hidden={!open}>
        {/* Each row: the button or link holds only the icon and the option's title (its text is
            exactly the title, which the live check `przycisk-instalacji` reads from the HTML);
            the note and ↗ sit beside it in the row, and the button or link covers the whole row. */}
        <div className="inst-item">
          <button
            type="button"
            className="inst-hit inst-copy"
            aria-labelledby={copyId}
            aria-describedby={noteId}
            onClick={copy}
          >
            <span className="inst-face" hidden={copied}>
              <span className="inst-ico">
                <CopyIcon />
              </span>
              <b id={copyId} className="inst-t">
                {t.copy}
              </b>
            </span>
            <span className="inst-status" role="status" aria-live="polite">
              {copied ? (
                <>
                  <span className="inst-ico inst-ico-ok">
                    <CheckIcon />
                  </span>
                  <span className="inst-txt">
                    <b className="inst-t">{t.copied}</b>
                  </span>
                </>
              ) : null}
            </span>
          </button>
          <p id={noteId} className="inst-note" hidden={copied}>
            {t.copyNote}
          </p>
        </div>
        <p className="inst-sep">{t.browser}</p>
        <div className="inst-item inst-item-link">
          <a
            className="inst-hit"
            href={t.claudeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-labelledby={claudeId}
            aria-describedby={claudeNoteId}
          >
            <span className="inst-ico">
              <ClaudeIcon />
            </span>
            <b id={claudeId} className="inst-t">
              {t.claude}
            </b>
          </a>
          <p id={claudeNoteId} className="inst-note">
            {t.claudeNote}
          </p>
          <span className="inst-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </div>
  );
}
