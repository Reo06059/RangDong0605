import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import MusicPlayers from "./MusicPlayers";
import "./InvitationPlayback.css";

const scrollKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);
const invitationControls = ".invitation-page a, .invitation-page button";
const initialScrollDelay = 2200;
const scrollPixelsPerMillisecond = 0.052;

const scrollLabels = {
  running: "Tạm dừng cuộn",
  paused: "Cuộn tự động",
  ended: "Cuộn lại từ đầu",
};

export default function InvitationPlayback() {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState(() => reduceMotion || window.location.hash ? "paused" : "running");
  const firstDelay = useRef(initialScrollDelay);

  useEffect(() => {
    if (mode !== "running") return;

    const scroller = document.scrollingElement;
    let frameId;
    let previousTime;
    let position;

    function advance(time) {
      position ??= scroller.scrollTop;
      const elapsed = Math.min(time - (previousTime ?? time), 50);
      previousTime = time;

      // Scrollbar or browser navigation can move the viewport without a wheel or touch event.
      if (Math.abs(scroller.scrollTop - position) > 3) {
        setMode("paused");
        return;
      }

      const bottom = scroller.scrollHeight - scroller.clientHeight;
      position = Math.min(bottom, position + elapsed * scrollPixelsPerMillisecond);
      window.scrollTo({ top: position, behavior: "instant" });

      if (position >= bottom) {
        setMode("ended");
        return;
      }
      frameId = window.requestAnimationFrame(advance);
    }

    const timerId = window.setTimeout(() => {
      firstDelay.current = 0;
      frameId = window.requestAnimationFrame(advance);
    }, firstDelay.current);

    function pause() {
      firstDelay.current = 0;
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(frameId);
      setMode("paused");
    }

    function pauseForInvitationControl(event) {
      if (event.target instanceof Element && event.target.closest(invitationControls)) {
        pause();
      }
    }

    function pauseForScrollKey(event) {
      if (!scrollKeys.has(event.key) || event.defaultPrevented) return;
      if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [contenteditable]")) return;
      pause();
    }

    window.addEventListener("wheel", pause, { passive: true });
    window.addEventListener("touchmove", pause, { passive: true });
    window.addEventListener("keydown", pauseForScrollKey);
    document.addEventListener("click", pauseForInvitationControl, true);
    document.addEventListener("focusin", pauseForInvitationControl);

    return () => {
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("wheel", pause);
      window.removeEventListener("touchmove", pause);
      window.removeEventListener("keydown", pauseForScrollKey);
      document.removeEventListener("click", pauseForInvitationControl, true);
      document.removeEventListener("focusin", pauseForInvitationControl);
    };
  }, [mode]);

  function toggleScroll() {
    firstDelay.current = 0;
    if (mode === "running") {
      setMode("paused");
      return;
    }

    const scroller = document.scrollingElement;
    if (scroller.scrollTop >= scroller.scrollHeight - scroller.clientHeight - 1) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    setMode("running");
  }

  return (
    <div className="invitation-playback" role="group" aria-label="Cuộn trang và nhạc nền">
      <button className="invitation-playback__button" type="button" onClick={toggleScroll}>
        <span aria-hidden="true">{mode === "running" ? "‖" : "↓"}</span>
        {scrollLabels[mode]}
      </button>
      <MusicPlayers />
    </div>
  );
}
