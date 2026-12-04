import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { Routes, Route } from "react-router-dom";

import weddingLake from "./assets/wedding-lake.webp";
import Home from "./pages/Home";
import MainLayout from "./layouts/MainLayout";
import InvitationLoading from "./components/common/InvitationLoading";
import InvitationOpening from "./components/common/InvitationOpening";
import MusicPlayers from "./components/common/MusicPlayers";
import { defaultWeddingSettings } from "./data/weddingSettings";

const WeddingAdmin = lazy(() => import("./pages/WeddingAdmin"));

function Invitation() {
  const [phase, setPhase] = useState("cover");
  const [wedding, setWedding] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const settings = wedding?.settings;
  const contentRef = useRef(null);
  const musicRef = useRef(null);

  preload(weddingLake, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    async function loadWedding() {
      try {
        const response = await fetch("/api/wedding", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Wedding settings unavailable");
        const { settings: savedSettings, mapQuery } = await response.json();
        if (controller.signal.aborted || (savedSettings !== null && (
          typeof savedSettings?.groomName !== "string" || typeof savedSettings?.brideName !== "string"
        ))) throw new Error("Wedding settings incomplete");

        if (active) setWedding({ settings: savedSettings ?? defaultWeddingSettings, mapQuery });
      } catch {
        if (active) setWedding({ failed: true });
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void loadWedding();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  useEffect(() => {
    if (settings) document.title = `Thiệp cưới ${settings.groomName} & ${settings.brideName}`;
  }, [settings]);

  useEffect(() => {
    if (phase === "open") {
      contentRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  if (!settings) {
    return (
      <InvitationLoading
        failed={wedding?.failed}
        onRetry={() => {
          setWedding(null);
          setAttempt(value => value + 1);
        }}
      />
    );
  }

  return (
    <>
      <MusicPlayers
        ref={musicRef}
        driveUrl={settings.musicDrive ? "/api/music/drive" : ""}
        cover={phase !== "open"}
      />
      {phase !== "cover" && (
        <div ref={contentRef} tabIndex={-1} inert={phase !== "open"}>
          <MainLayout showPlayback={phase === "open"}>
            <Home settings={settings} mapQuery={wedding.mapQuery} animateReveal={phase === "opening"} />
          </MainLayout>
        </div>
      )}
      {phase !== "open" && (
        <InvitationOpening
          settings={settings}
          isOpening={phase === "opening"}
          onStart={() => {
            musicRef.current?.startFromOpening();
            setPhase("opening");
          }}
          onComplete={() => {
            if (phase === "cover") musicRef.current?.startFromOpening();
            setPhase("open");
          }}
        />
      )}
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Invitation />} />
      <Route path="/quan-tri" element={(
        <Suspense fallback={<p role="status">Đang tải trang quản trị…</p>}>
          <WeddingAdmin />
        </Suspense>
      )} />
    </Routes>
  );
}

export default App;
