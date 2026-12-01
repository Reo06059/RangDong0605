import groomPortrait from "../../assets/groom-portrait.webp";
import bridePortrait from "../../assets/bride-portrait.webp";
import "./Hero.css";

const portraits = [
  { name: "Minh Quân", role: "Trưởng Nam", alt: "Chú rể Minh Quân", src: groomPortrait, size: 546 },
  { name: "Thu Hà", role: "Út Nữ", alt: "Cô dâu Thu Hà", src: bridePortrait, size: 525 },
];

export default function Hero() {
  return (
    <div className="couple-portraits">
      {portraits.map(({ name, role, alt, src, size }) => (
        <figure className="couple-portraits__figure" key={name}>
          <img
            className="couple-portraits__photo"
            src={src}
            alt={alt}
            width={size}
            height={size}
            loading="lazy"
            decoding="async"
          />
          <figcaption className="couple-portraits__caption">
            <h3>{name}</h3>
            <p>{role}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
