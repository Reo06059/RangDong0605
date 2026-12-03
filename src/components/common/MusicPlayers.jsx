import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { FiMusic } from "react-icons/fi";

import instrumental from "../../assets/wedding-instrumental.mp3";
import YoutubeMusic from "./YoutubeMusic";
import "./InvitationPlayback.css";

export default function MusicPlayers({ ref, ready, videoId, cover }) {
  const audioRef = useRef(null);
  const youtubeRef = useRef(null);
  const requestId = useRef(0);
  const userPaused = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("");

  const onPlayback = useCallback(playing => {
    setIsPlaying(playing);
    if (playing) setStatus("");
  }, []);

  const mayAutoplay = useCallback(() => !userPaused.current, []);
  const onPreference = useCallback(wantsMusic => {
    userPaused.current = !wantsMusic;
  }, []);

  const playLocal = useCallback(explicit => {
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;

    const currentRequest = ++requestId.current;
    if (audio.error) audio.load();
    void audio.play().catch(error => {
      if (requestId.current !== currentRequest) return;
      setIsPlaying(false);
      if (explicit || error.name !== "NotAllowedError") {
        setStatus("Không phát được nhạc nền.");
      }
    });
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!ready || videoId || !audio) return;

    if (mayAutoplay()) playLocal();
    return () => {
      requestId.current += 1;
      audio.pause();
    };
  }, [mayAutoplay, playLocal, ready, videoId]);

  function start(explicit) {
    if (videoId) {
      const available = youtubeRef.current?.play(explicit);
      if (!available && explicit) setStatus("Nhấn nút phát trong video YouTube.");
    } else {
      playLocal(explicit);
    }
  }

  useImperativeHandle(ref, () => ({
    startFromOpening() {
      if (ready && !isPlaying && mayAutoplay()) start(false);
    },
  }));

  function toggleMusic() {
    setStatus("");
    const hasActiveMusic = videoId ? youtubeRef.current?.isActive() : !audioRef.current?.paused;

    if (hasActiveMusic) {
      userPaused.current = true;
      if (videoId) {
        youtubeRef.current?.pause();
      } else {
        requestId.current += 1;
        audioRef.current.pause();
      }
      onPlayback(false);
      return;
    }

    userPaused.current = false;
    start(true);
  }

  return (
    <div className="invitation-playback" data-cover={cover}>
      {ready && (videoId ? (
        <YoutubeMusic
          ref={youtubeRef}
          videoId={videoId}
          mayAutoplay={mayAutoplay}
          onPlayback={onPlayback}
          onPreference={onPreference}
          onStatus={setStatus}
        />
      ) : (
        <audio
          ref={audioRef}
          src={instrumental}
          preload="none"
          loop
          hidden
          onPlay={event => onPlayback(!event.currentTarget.paused)}
          onPause={event => onPlayback(!event.currentTarget.paused)}
          onError={() => {
            setIsPlaying(false);
            setStatus("Không phát được nhạc nền.");
          }}
        />
      ))}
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
