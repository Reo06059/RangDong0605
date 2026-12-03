import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { FiMusic } from "react-icons/fi";

import instrumental from "../../assets/wedding-instrumental.mp3";
import "./InvitationPlayback.css";

const driveStartLimit = 12000;

export default function MusicPlayers({ ref, ready, driveUrl, cover }) {
  const audioRef = useRef(null);
  const request = useRef(null);
  const userPaused = useRef(false);
  const [failedDrive, setFailedDrive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("");
  const useDrive = Boolean(driveUrl) && !failedDrive;
  const source = useDrive ? driveUrl : instrumental;

  const clearAttempt = useCallback(() => {
    window.clearTimeout(request.current?.timeout);
    request.current = null;
  }, []);

  const onSourceError = useCallback(audio => {
    if (audioRef.current !== audio) return;

    clearAttempt();
    setIsPlaying(false);
    if (useDrive) {
      audio.pause();
      setFailedDrive(true);
      if (!userPaused.current) {
        setStatus("Tệp nhạc trên Drive chưa phát được. Nhấn nốt nhạc để nghe bản mặc định.");
      }
    } else {
      setStatus("Không phát được nhạc nền.");
    }
  }, [clearAttempt, useDrive]);

  const playAudio = useCallback(explicit => {
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;

    clearAttempt();
    const currentRequest = {};
    request.current = currentRequest;
    if (audio.error) audio.load();

    if (useDrive) {
      currentRequest.timeout = window.setTimeout(() => {
        if (request.current === currentRequest) onSourceError(audio);
      }, driveStartLimit);
    }

    void audio.play().then(() => {
      if (request.current === currentRequest) clearAttempt();
    }, error => {
      if (request.current !== currentRequest) return;

      clearAttempt();
      if (error.name === "NotAllowedError") {
        setIsPlaying(false);
        if (explicit) setStatus("Trình duyệt chưa cho phép phát nhạc nền.");
      } else if (error.name !== "AbortError") {
        onSourceError(audio);
      }
    });
  }, [clearAttempt, onSourceError, useDrive]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!ready || !audio) return;

    if (!userPaused.current) playAudio(false);
    return () => {
      clearAttempt();
      audio.pause();
    };
  }, [clearAttempt, playAudio, ready, source]);

  useImperativeHandle(ref, () => ({
    startFromOpening() {
      if (ready && !userPaused.current) playAudio(false);
    },
  }), [playAudio, ready]);

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;

    setStatus("");
    if (!audio.paused) {
      userPaused.current = true;
      clearAttempt();
      audio.pause();
      setIsPlaying(false);
      return;
    }

    userPaused.current = false;
    playAudio(true);
  }

  function syncPlayback(event) {
    if (event.currentTarget === audioRef.current) setIsPlaying(!event.currentTarget.paused);
  }

  return (
    <div className="invitation-playback" data-cover={cover}>
      {ready && (
        <audio
          key={source}
          ref={audioRef}
          src={source}
          preload="none"
          loop
          hidden
          onPlay={syncPlayback}
          onPause={syncPlayback}
          onPlaying={event => {
            if (event.currentTarget === audioRef.current) setStatus("");
          }}
          onError={event => onSourceError(event.currentTarget)}
        />
      )}
      <button
        className="invitation-playback__button"
        type="button"
        aria-label="Nhạc nền"
        aria-pressed={isPlaying}
        disabled={!ready}
        onClick={toggleMusic}
      >
        <FiMusic aria-hidden="true" />
      </button>
      {status && (
        <span className="invitation-playback__status" role="status">
          {status}
        </span>
      )}
    </div>
  );
}
