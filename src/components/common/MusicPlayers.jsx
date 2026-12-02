import { useEffect, useRef, useState } from "react";
import { FiMusic } from "react-icons/fi";

import instrumental from "../../assets/wedding-instrumental.mp3";

export default function MusicPlayers() {
  const audioRef = useRef(null);
  const requestId = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      requestId.current += 1;
      audio.pause();
    };
  }, []);

  async function toggleMusic() {
    const audio = audioRef.current;
    const currentRequest = ++requestId.current;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    setHasError(false);
    if (audio.error) audio.load();

    try {
      await audio.play();
    } catch {
      if (requestId.current === currentRequest) {
        setIsPlaying(false);
        setHasError(true);
      }
    }
  }

  function syncPlayback(event) {
    setIsPlaying(!event.currentTarget.paused);
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={instrumental}
        preload="none"
        loop
        hidden
        onPlay={syncPlayback}
        onPause={syncPlayback}
        onError={() => {
          setIsPlaying(false);
          setHasError(true);
        }}
      />
      <button
        className="invitation-playback__button"
        type="button"
        aria-label="Nhạc nền"
        aria-pressed={isPlaying}
        onClick={toggleMusic}
      >
        <FiMusic aria-hidden="true" />
      </button>
      {hasError && (
        <span className="invitation-playback__status" role="status">
          Không phát được nhạc nền.
        </span>
      )}
    </>
  );
}
