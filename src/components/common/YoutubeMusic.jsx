import { useEffect, useImperativeHandle, useRef } from "react";

const playState = 1;
const pauseState = 2;
const bufferingState = 3;
let iframeApiRequest;

function loadIframeApi() {
  if (typeof window.YT?.Player === "function") return Promise.resolve(window.YT);

  iframeApiRequest ??= new Promise((resolve, reject) => {
    const originalCallback = window.onYouTubeIframeAPIReady;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    const timeout = window.setTimeout(fail, 10000);

    function cleanup() {
      window.clearTimeout(timeout);
      script.removeEventListener("error", fail);
      if (window.onYouTubeIframeAPIReady === ready) {
        window.onYouTubeIframeAPIReady = originalCallback;
      }
    }

    function fail() {
      cleanup();
      script.remove();
      iframeApiRequest = undefined;
      reject(new Error("YouTube IFrame API unavailable"));
    }

    function ready() {
      cleanup();
      resolve(window.YT);
      originalCallback?.();
    }

    window.onYouTubeIframeAPIReady = ready;
    script.addEventListener("error", fail);
    document.head.append(script);
  });

  return iframeApiRequest;
}

function visibleIframe(frame) {
  if (document.hidden || document.querySelector("dialog[open]")) return false;

  const { top, right, bottom, left, width, height } = frame.getBoundingClientRect();
  const visibleWidth = Math.max(0, Math.min(right, window.innerWidth) - Math.max(left, 0));
  const visibleHeight = Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, 0));
  return visibleWidth * visibleHeight > width * height / 2;
}

export default function YoutubeMusic({ ref, videoId, mayAutoplay, onPlayback, onPreference, onStatus }) {
  const container = useRef(null);
  const actions = useRef(null);

  useImperativeHandle(ref, () => ({
    isActive: () => actions.current?.isActive(),
    play: (explicit) => actions.current?.play(explicit),
    pause: () => actions.current?.pause(),
  }), []);

  useEffect(() => {
    const frame = document.createElement("iframe");
    const parameters = new URLSearchParams({
      enablejsapi: "1",
      origin: window.location.origin,
      playsinline: "1",
      loop: "1",
      playlist: videoId,
    });
    frame.src = `https://www.youtube.com/embed/${videoId}?${parameters}`;
    frame.title = "Nhạc nền YouTube";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    container.current.replaceChildren(frame);

    let player;
    let ready = false;
    let removed = false;
    let explicitlyStarted = false;
    let waitingForDisplay = false;
    let hasPlayed = false;
    let pauseReason;

    function isActive() {
      const state = ready ? player.getPlayerState() : undefined;
      return state === playState || state === bufferingState;
    }

    function play(explicit = false) {
      if (!ready || !visibleIframe(frame)) return false;
      waitingForDisplay = false;
      explicitlyStarted = explicit;
      pauseReason = undefined;
      player.playVideo();
      return true;
    }

    function pause() {
      waitingForDisplay = false;
      if (!ready) return;
      pauseReason = "user";
      player.pauseVideo();
    }

    function checkDisplay() {
      if (!visibleIframe(frame)) {
        if (isActive() && !pauseReason) {
          waitingForDisplay = mayAutoplay();
          pauseReason = "display";
          player.pauseVideo();
        }
      } else if (waitingForDisplay && mayAutoplay() && pauseReason !== "display") {
        play();
      }
    }

    actions.current = { isActive, play, pause };
    const dialogs = new MutationObserver(checkDisplay);
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    document.addEventListener("visibilitychange", checkDisplay);
    window.addEventListener("resize", checkDisplay);

    void loadIframeApi().then(api => {
      if (removed) return;

      player = new api.Player(frame, {
        events: {
          onReady(event) {
            if (removed) return;
            player = event.target;
            ready = true;
            if (mayAutoplay()) waitingForDisplay = !play();
          },
          onStateChange(event) {
            if (removed) return;

            if (event.data === playState && !pauseReason) {
              hasPlayed = true;
              if (visibleIframe(frame)) onPreference(true);
              checkDisplay();
            } else if (event.data === pauseState) {
              if (pauseReason === "user" || (!pauseReason && hasPlayed)) onPreference(false);
              pauseReason = undefined;
              checkDisplay();
            }

            onPlayback(event.data === playState && !pauseReason);
          },
          onAutoplayBlocked() {
            if (removed) return;
            onPlayback(false);
            if (explicitlyStarted) onStatus("Nhấn nút phát trong video YouTube.");
          },
          onError() {
            if (removed) return;
            onPlayback(false);
            onStatus("Video YouTube này không phát được trên thiệp.");
          },
        },
      });
    }).catch(() => {
      // The official iframe still offers its native controls without the API.
    });

    return () => {
      removed = true;
      actions.current = null;
      dialogs.disconnect();
      document.removeEventListener("visibilitychange", checkDisplay);
      window.removeEventListener("resize", checkDisplay);
      player?.destroy();
      frame.remove();
    };
  }, [mayAutoplay, onPlayback, onPreference, onStatus, videoId]);

  return <div className="invitation-playback__youtube" ref={container} />;
}
