import { useId, useRef, useState } from "react";
import { useInView } from "framer-motion";

import weddingGifts from "../../data/weddingGifts";
import { getAlbumImageUrl } from "../../data/weddingSettings";
import "./WeddingGifts.css";

function GiftEnvelope({ side, label, qrImage, isSample }) {
  const cardId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="gift-envelope" data-side={side} data-open={isOpen}>
      <div className="gift-envelope__stage">
        <div className="gift-envelope__art">
          <span className="gift-envelope__back" aria-hidden="true" />
          <div className="gift-envelope__card" id={cardId} aria-hidden={!isOpen}>
            {!imageFailed ? (
              <>
                <img
                  className="gift-envelope__qr"
                  src={qrImage}
                  alt={`Mã QR ${isSample ? "minh họa " : ""}${label.toLowerCase()}`}
                  width={259}
                  height={259}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                />
                <p>{isSample ? "Mã minh họa" : `Mã QR ${label.toLowerCase()}`}</p>
              </>
            ) : (
              <p>Ảnh mã QR chưa tải được.</p>
            )}
          </div>
          <div className="gift-envelope__front" aria-hidden="true">
            <span className="gift-envelope__pocket" />
            <span className="gift-envelope__flap" />
            <span className="gift-envelope__seal">♥</span>
          </div>
        </div>
      </div>
      <button
        className="gift-envelope__toggle"
        type="button"
        aria-controls={cardId}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(open => !open)}
      >
        <span className="gift-envelope__label">{label}</span>
        <span className="gift-envelope__action">
          {isOpen ? "Đóng bao lì xì" : "Mở bao lì xì"}
        </span>
      </button>
    </div>
  );
}

export default function WeddingGifts({ settings }) {
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });

  return (
    <section
      ref={sectionRef}
      id="mung-cuoi"
      tabIndex={-1}
      className="wedding-gifts invitation-anchor"
      aria-labelledby="wedding-gifts-title"
      data-in-view={inView}
    >
      <h2 id="wedding-gifts-title">Hộp mừng cưới</h2>
      <p className="wedding-gifts__intro">
        Chọn bao lì xì của nhà trai hoặc nhà gái.
      </p>
      <div className="wedding-gifts__envelopes">
        {weddingGifts.map(gift => {
          const image = getAlbumImageUrl(settings?.[`${gift.side}Qr`]);
          return (
            <GiftEnvelope
              key={`${gift.side}-${image}`}
              {...gift}
              qrImage={image || gift.qrImage}
              isSample={!image}
            />
          );
        })}
      </div>
    </section>
  );
}
