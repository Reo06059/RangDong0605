import { useEffect } from "react";

const idleDelay = 5000;
const scrollPixelsPerMillisecond = 0.052;

export default function InvitationPlayback() {
  useEffect(() => {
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
    const scrollIsBlocked = () => document.hidden || guestIsTyping() || document.querySelector("dialog[open]");

    function beginScroll() {
      if (reachedEnd() || scrollIsBlocked()) return;

      position = observedTop = scroller.scrollTop;
      previousTime = undefined;
      frameId = window.requestAnimationFrame(advance);
    }

    function waitForIdle() {
      stop();
      if (!reachedEnd() && !heldPointers.size && !touchCount && !scrollIsBlocked()) {
        timerId = window.setTimeout(beginScroll, idleDelay);
      }
    }

    function observeScroll() {
      if (scroller.scrollTop === observedTop) return;

      observedTop = scroller.scrollTop;
      waitForIdle();
    }

    function advance(time) {
      if (scrollIsBlocked()) return;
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

      if (position >= bottom()) return;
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

    function onDialogClose(event) {
      if (event.target instanceof HTMLDialogElement) waitForIdle();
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
      ["close", onDialogClose],
      ["invitation-dialog-change", waitForIdle],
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
  }, []);

  return null;
}
