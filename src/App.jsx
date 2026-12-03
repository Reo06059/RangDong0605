import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { Routes, Route } from "react-router-dom";

import weddingLake from "./assets/wedding-lake.webp";
import Home from "./pages/Home";
import MainLayout from "./layouts/MainLayout";
import InvitationOpening from "./components/common/InvitationOpening";
import MusicPlayers from "./components/common/MusicPlayers";
import { defaultWeddingSettings, getYoutubeVideoId } from "./data/weddingSettings";

const WeddingAdmin = lazy(() => import("./pages/WeddingAdmin"));

function Invitation() {
  const [phase, setPhase] = useState("cover");
  const [settings, setSettings] = useState(defaultWeddingSettings);
  const [settingsReady, setSettingsReady] = useState(false);
  const [mapQuery, setMapQuery] = useState("");
  const contentRef = useRef(null);
  const musicRef = useRef(null);

  preload(weddingLake, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    async function loadWedding() {
      try {
        const response = await fetch("/api/wedding", { signal: controller.signal });
        if (!response.ok) return;
        const { settings: savedSettings, mapQuery: resolvedQuery } = await response.json();
        if (controller.signal.aborted || !savedSettings) return;
        setSettings(savedSettings);
        setMapQuery(resolvedQuery ?? "");
      } catch {
        // The original invitation is available while its settings are unavailable.
      } finally {
        window.clearTimeout(timeout);
        if (active) setSettingsReady(true);
      }
    }

    void loadWedding();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    document.title = `Thiệp cưới ${settings.groomName} & ${settings.brideName}`;
  }, [settings.groomName, settings.brideName]);

  useEffect(() => {
    if (phase === "open") {
      contentRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  return (
    <>
      <MusicPlayers
        ref={musicRef}
        ready={settingsReady}
        videoId={getYoutubeVideoId(settings.musicYoutube)}
        cover={phase !== "open"}
      />
      {phase !== "cover" && (
        <div ref={contentRef} tabIndex={-1} inert={phase !== "open"}>
          <MainLayout showPlayback={phase === "open"}>
            <Home settings={settings} mapQuery={mapQuery} animateReveal={phase === "opening"} />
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
