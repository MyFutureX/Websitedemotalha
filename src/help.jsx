import React, { useEffect, useId, useRef, useState } from 'react';

export function HelpHeading({ as: Heading = 'h2', title, id, children }) {
  const tooltipId = useId();
  const anchor = useRef(null);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = !dismissed && (pinned || hovered || focused);

  function dismiss() {
    setPinned(false);
    setDismissed(true);
  }

  useEffect(() => {
    if (!open) return;
    function escape(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        dismiss();
      }
    }
    function outside(event) {
      if (!anchor.current?.contains(event.target)) dismiss();
    }
    window.addEventListener('keydown', escape, true);
    document.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('keydown', escape, true);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);

  return <div className="help-heading">
    <Heading id={id}>{title}</Heading>
    <span ref={anchor} className="section-help" data-open={open}
      onPointerEnter={event => {
        if (event.pointerType !== 'touch') { setHovered(true); setDismissed(false); }
      }}
      onPointerLeave={() => setHovered(false)}>
      <button type="button" className="help-trigger" aria-label={`Help: ${title}`}
        aria-describedby={tooltipId}
        onFocus={event => { setFocused(event.currentTarget.matches(':focus-visible')); setDismissed(false); }}
        onBlur={() => { setFocused(false); setPinned(false); }}
        onClick={() => {
          if (pinned) dismiss();
          else { setPinned(true); setDismissed(false); }
        }}>
        <span aria-hidden="true">i</span>
      </button>
      <span id={tooltipId} role="tooltip" className="help-content">{children}</span>
    </span>
  </div>;
}
