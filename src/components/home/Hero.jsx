import groomPortrait from "../../assets/groom-portrait.webp";
import bridePortrait from "../../assets/bride-portrait.webp";
import { getPortraitImageUrl } from "../../data/weddingSettings";
import "./Hero.css";

export default function Hero({ settings }) {
  const portraits = [
    { name: settings.groomName, role: settings.groomRole, title: "Chú rể", photo: settings.groomPhoto, fallback: groomPortrait, size: 546 },
    { name: settings.brideName, role: settings.brideRole, title: "Cô dâu", photo: settings.bridePhoto, fallback: bridePortrait, size: 525 },
  ];

  return (
    <div className="couple-portraits">
      {portraits.map(({ name, role, title, photo, fallback, size }) => (
        <figure className="couple-portraits__figure" key={title}>
          <img
            key={photo}
            className="couple-portraits__photo"
            src={getPortraitImageUrl(photo) || fallback}
            alt={`${title} ${name}`}
            width={size}
            height={size}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={event => {
              if (event.currentTarget.getAttribute("src") !== fallback) event.currentTarget.src = fallback;
            }}
          />
          <figcaption className="couple-portraits__caption">
            <h3>{name}</h3>
            {role && <p>{role}</p>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
