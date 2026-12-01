import { useEffect, useState } from "react";

import MusicPlayers from "./MusicPlayers";
import "./InvitationPlayback.css";

const idleDelay = 5000;
const scrollPixelsPerMillisecond = 0.052;

export default function InvitationPlayback() {
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    if (!scrollEnabled) return;

    const scroller = document.scrollingElement;
    const heldPointers = new Set();
    let touchCount = 0;
    let mousePosition;
    let observedTop = scroller.scrollTop;
    let position;
    let previousTime;
    let timerId;
    let frameId;

    const bottom = () => scroller.scrollHeight - scroller.clientHeight;
    const reachedEnd = () => scroller.scrollTop >= bottom() - 1;

    function stop() {
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(frameId);
    }

    const guestIsTyping = () => document.activeElement?.matches("#loi-chuc input, #loi-chuc textarea");

    function beginScroll() {
      const ended = reachedEnd();
      setAtEnd(ended);
      if (ended || document.hidden || guestIsTyping()) return;

      position = observedTop = scroller.scrollTop;
      previousTime = undefined;
      frameId = window.requestAnimationFrame(advance);
    }

    function waitForIdle() {
      stop();
      const ended = reachedEnd();
      setAtEnd(ended);

      if (!ended && !heldPointers.size && !touchCount && !document.hidden) {
        timerId = window.setTimeout(beginScroll, idleDelay);
      }
    }

    function observeScroll() {
      if (scroller.scrollTop === observedTop) return;

      observedTop = scroller.scrollTop;
      waitForIdle();
    }

    function advance(time) {
      if (scroller.scrollTop !== observedTop) {
        observeScroll();
        return;
      }

      const elapsed = Math.min(time - (previousTime ?? time), 50);
      previousTime = time;
      position = Math.min(bottom(), position + elapsed * scrollPixelsPerMillisecond);
      window.scrollTo({ top: position, behavior: "instant" });
      // Instant writes also emit scroll events. Match their actual rounded position.
      observedTop = scroller.scrollTop;

      if (position >= bottom()) {
        setAtEnd(true);
        return;
      }
      frameId = window.requestAnimationFrame(advance);
    }

    function onActivity(event) {
      if (event.isTrusted) waitForIdle();
    }

    function onGuestbookFocus(event) {
      if (event.target instanceof Element && event.target.matches("#loi-chuc input, #loi-chuc textarea")) {
        waitForIdle();
      }
    }

    function onPointerMove(event) {
      if (!event.isTrusted || event.pointerType === "touch") return;
      if (event.buttons === 0) heldPointers.delete(event.pointerId);
      if (mousePosition?.x === event.clientX && mousePosition.y === event.clientY) return;

      mousePosition = { x: event.clientX, y: event.clientY };
      waitForIdle();
    }

    function onPointerDown(event) {
      if (!event.isTrusted || event.pointerType === "touch") return;
      heldPointers.add(event.pointerId);
      waitForIdle();
    }

    function onPointerRelease(event) {
      if (!event.isTrusted || event.pointerType === "touch") return;
      heldPointers.delete(event.pointerId);
      waitForIdle();
    }

    function onTouch(event) {
      if (!event.isTrusted) return;
      touchCount = event.touches.length;
      waitForIdle();
    }

    function onVisibilityChange() {
      heldPointers.clear();
      touchCount = 0;
      waitForIdle();
    }

    const listeners = [
      ["scroll", observeScroll],
      ["pointermove", onPointerMove],
      ["pointerdown", onPointerDown],
      ["pointerup", onPointerRelease],
      ["pointercancel", onPointerRelease],
      ["touchstart", onTouch],
      ["touchmove", onTouch],
      ["touchend", onTouch],
      ["touchcancel", onTouch],
      ["wheel", onActivity],
      ["keydown", onActivity],
      ["click", onActivity],
      ["focusin", onGuestbookFocus],
      ["focusout", onGuestbookFocus],
    ];

    for (const [type, listener] of listeners) {
      window.addEventListener(type, listener, { capture: true, passive: true });
    }
    window.addEventListener("blur", onVisibilityChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    beginScroll();

    return () => {
      stop();
      for (const [type, listener] of listeners) {
        window.removeEventListener(type, listener, true);
      }
      window.removeEventListener("blur", onVisibilityChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [scrollEnabled]);

  const canReplay = scrollEnabled && atEnd;

  function toggleScroll() {
    if (canReplay) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    setScrollEnabled(enabled => !enabled);
  }

  return (
    <div className="invitation-playback" role="group" aria-label="Cuộn trang và nhạc nền">
      <button
        className="invitation-playback__button"
        type="button"
        aria-pressed={canReplay ? undefined : scrollEnabled}
        onClick={toggleScroll}
      >
        <span aria-hidden="true">{canReplay ? "↑" : "↓"}</span>
        {canReplay ? "Cuộn lại từ đầu" : "Cuộn tự động"}
      </button>
      <MusicPlayers />
    </div>
  );
}
