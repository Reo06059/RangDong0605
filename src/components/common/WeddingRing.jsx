import { useRef, useState } from "react";

const keyboardRotation = {
  ArrowLeft: [-15, 0],
  ArrowRight: [15, 0],
  ArrowUp: [0, -12],
  ArrowDown: [0, 12],
};

const ringLayers = Array.from({ length: 13 }, (_, index) => index - 6);

export default function WeddingRing() {
  const [rotation, setRotation] = useState({ turn: -24, tilt: 28 });
  const [isDragging, setIsDragging] = useState(false);
  const pointer = useRef(null);
  const didDrag = useRef(false);

  function rotate(horizontal, vertical = 0) {
    setRotation(({ turn, tilt }) => ({
      turn: (turn + horizontal) % 360,
      tilt: Math.min(75, Math.max(-75, tilt + vertical)),
    }));
  }

  function handlePointerDown(event) {
    if (!event.isPrimary || event.button !== 0) return;

    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    didDrag.current = false;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    const activePointer = pointer.current;
    if (activePointer?.id !== event.pointerId) return;

    const horizontal = event.clientX - activePointer.x;
    const vertical = event.clientY - activePointer.y;
    if (!didDrag.current && Math.hypot(horizontal, vertical) < 5) return;

    didDrag.current = true;
    activePointer.x = event.clientX;
    activePointer.y = event.clientY;
    rotate(horizontal * 0.65, vertical * -0.45);
  }

  function handlePointerEnd(event) {
    if (pointer.current?.id !== event.pointerId) return;

    pointer.current = null;
    setIsDragging(false);
  }

  function handleClick(event) {
    if (event.detail === 0 || !didDrag.current) rotate(25);
    didDrag.current = false;
  }

  function handleKeyDown(event) {
    const step = keyboardRotation[event.key];
    if (!step) return;

    event.preventDefault();
    rotate(...step);
  }

  return (
    <div className="wedding-ring">
      <button
        type="button"
        className="wedding-ring__control"
        aria-label="Xoay nhẫn cưới"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        data-dragging={isDragging}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onLostPointerCapture={handlePointerEnd}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <span
          aria-hidden="true"
          className="wedding-ring__band"
          style={{
            "--turn": `${rotation.turn}deg`,
            "--tilt": `${rotation.tilt}deg`,
          }}
        >
          {ringLayers.map((layer) => (
            <span
              key={layer}
              className="wedding-ring__layer"
              style={{
                "--depth": `${layer * 1.15}px`,
                "--bevel": `${Math.abs(layer) * 0.65}%`,
              }}
            />
          ))}
        </span>
      </button>
      <p className="wedding-ring__hint">Kéo để xoay nhẫn</p>
    </div>
  );
}
