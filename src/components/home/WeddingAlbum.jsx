import { useRef, useState } from "react";
import { getAlbumImageUrl } from "../../data/weddingSettings";

function AlbumPhoto({ src, alt, className, lazy }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <span className="px-3 text-sm">Ảnh chưa tải được</span>;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={lazy ? "lazy" : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

const controls = "absolute grid size-11 cursor-pointer place-items-center rounded-full bg-black/45 text-3xl text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white";

export default function WeddingAlbum({ photos = [] }) {
  const dialog = useRef(null);
  const [activeIndex, setActiveIndex] = useState(null);
  const images = photos.map(getAlbumImageUrl).filter(Boolean);

  if (images.length === 0) return null;

  const thumbnails = images.slice(0, 4);
  const remaining = images.length - thumbnails.length;
  const hasMultiple = images.length > 1;
  const current = Math.min(activeIndex ?? 0, images.length - 1);

  function showPhoto(index) {
    setActiveIndex(index);
    dialog.current.showModal();
    window.dispatchEvent(new Event("invitation-dialog-change"));
  }

  function movePhoto(step) {
    setActiveIndex((current + step + images.length) % images.length);
  }

  function onLightboxKeyDown(event) {
    if (!hasMultiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    movePhoto(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <section className="relative" aria-labelledby="album-heading">
      <div className="mx-auto max-w-[720px] text-center">
        <h2 id="album-heading" className="font-serif text-3xl text-[#31591e]">Album ảnh</h2>
        <div className="mx-auto mt-4 h-px w-10 bg-[#b08d57]" />

        <div className={hasMultiple ? "mt-8 grid grid-cols-2 gap-3" : "mx-auto mt-8 max-w-[350px]"}>
          {thumbnails.map((src, index) => {
            const showRemaining = remaining > 0 && index === thumbnails.length - 1;
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => showPhoto(index)}
                aria-label={showRemaining ? `Xem ảnh ${index + 1} và ${remaining} ảnh tiếp theo` : `Xem ảnh ${index + 1}`}
                className="relative grid aspect-[3/4] w-full cursor-pointer place-items-center overflow-hidden rounded-lg border border-white bg-[#ded4c3] shadow-sm focus-visible:outline-2 focus-visible:outline-[#31591e]"
              >
                <AlbumPhoto src={src} alt="" className="h-full w-full object-cover" lazy />
                {showRemaining && (
                  <span className="absolute inset-0 grid place-items-center bg-black/45 font-serif text-3xl text-white" aria-hidden="true">
                    +{remaining}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dialog}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-black/90 p-0 text-white backdrop:bg-transparent"
        aria-labelledby="album-heading"
        onKeyDown={onLightboxKeyDown}
        onClose={() => {
          setActiveIndex(null);
          window.dispatchEvent(new Event("invitation-dialog-change"));
        }}
      >
        <div
          className="relative flex h-full items-center justify-center px-10 py-16"
          onClick={event => {
            if (event.target === event.currentTarget) dialog.current.close();
          }}
        >
          <button type="button" className={`${controls} end-4 top-4`} aria-label="Đóng album" onClick={() => dialog.current.close()}>×</button>
          {hasMultiple && (
            <button type="button" className={`${controls} start-2`} aria-label="Ảnh trước" onClick={() => movePhoto(-1)}>‹</button>
          )}
          {activeIndex !== null && (
            <AlbumPhoto
              key={images[current]}
              src={images[current]}
              alt={`Ảnh cưới ${current + 1}`}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          )}
          {hasMultiple && (
            <>
              <button type="button" className={`${controls} end-2`} aria-label="Ảnh sau" onClick={() => movePhoto(1)}>›</button>
              <p className="absolute bottom-5 text-sm tracking-widest text-white/85" aria-live="polite">{current + 1} / {images.length}</p>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
