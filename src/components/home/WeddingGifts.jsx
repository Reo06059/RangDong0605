import { useRef, useState } from "react";
import { useInView } from "framer-motion";

import weddingGifts from "../../data/weddingGifts";
import "./WeddingGifts.css";

function GiftEnvelope({ side, label, qrImage }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <details className="gift-envelope" data-side={side}>
      <summary className="gift-envelope__summary">
        <span className="gift-envelope__art" aria-hidden="true">
          <span className="gift-envelope__paper" />
          <span className="gift-envelope__pocket" />
          <span className="gift-envelope__flap" />
          <span className="gift-envelope__seal">♥</span>
        </span>
        <span className="gift-envelope__label">{label}</span>
        <span className="gift-envelope__action gift-envelope__action--closed">
          Mở bao lì xì
        </span>
        <span className="gift-envelope__action gift-envelope__action--open">
          Đóng bao lì xì
        </span>
      </summary>
      <div className="gift-envelope__card">
        {qrImage && !imageFailed ? (
          <>
            <img
              className="gift-envelope__qr"
              src={qrImage}
              alt={`Mã QR chuyển khoản mừng cưới ${label.toLowerCase()}`}
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
            <p>Mở ứng dụng ngân hàng để quét mã.</p>
          </>
        ) : (
          <p>{imageFailed ? "Mã QR chưa tải được." : "Mã QR chưa được cập nhật."}</p>
        )}
      </div>
    </details>
  );
}

export default function WeddingGifts() {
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
        {weddingGifts.map(gift => <GiftEnvelope key={gift.side} {...gift} />)}
      </div>
    </section>
  );
}
