import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { Routes, Route } from "react-router-dom";

import weddingLake from "./assets/wedding-lake.webp";
import Home from "./pages/Home";
import MainLayout from "./layouts/MainLayout";
import InvitationOpening from "./components/common/InvitationOpening";

function App() {
  const [phase, setPhase] = useState("cover");
  const contentRef = useRef(null);

  preload(weddingLake, { as: "image", fetchPriority: "high" });

  useEffect(() => {
    if (phase === "open") {
      contentRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  return (
    <>
      {phase !== "cover" && (
        <div ref={contentRef} tabIndex={-1} inert={phase !== "open"}>
          <Routes>
            <Route element={<MainLayout showPlayback={phase === "open"} />}>
              <Route path="/" element={<Home animateReveal={phase === "opening"} />} />
            </Route>
          </Routes>
        </div>
      )}
      {phase !== "open" && (
        <InvitationOpening
          isOpening={phase === "opening"}
          onStart={() => setPhase("opening")}
          onComplete={() => setPhase("open")}
        />
      )}
    </>
  );
}

export default App;
