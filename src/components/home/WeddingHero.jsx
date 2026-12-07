import { motion } from "framer-motion";

import weddingLake from "../../assets/wedding-lake.webp";
import { invitationCurtainTiming } from "../common/invitationTransition";
import "./WeddingHero.css";

const revealDelay = invitationCurtainTiming.delay;
const ease = [0.22, 1, 0.36, 1];

const photo = {
  covered: { scale: 1.08 },
  revealed: {
    scale: 1,
    transition: { delay: revealDelay, duration: 1.65, ease },
  },
};

const title = {
  covered: { opacity: 0, y: 36 },
  revealed: {
    opacity: 1,
    y: 0,
    transition: { delay: revealDelay + 0.12, duration: 0.85, ease },
  },
};

const scrollLink = {
  covered: { opacity: 0, y: 12 },
  revealed: {
    opacity: 1,
    y: 0,
    transition: { delay: revealDelay + 0.48, duration: 0.55, ease },
  },
};

export default function WeddingHero({ settings, animateReveal }) {
  return (
    <motion.section
      className="wedding-hero"
      aria-labelledby="wedding-hero-title"
      initial={animateReveal ? "covered" : false}
      animate="revealed"
    >
      <motion.img
        className="wedding-hero__photo"
        src={weddingLake}
        alt=""
        fetchPriority="high"
        width={1800}
        height={1200}
        variants={photo}
      />
      <motion.div className="wedding-hero__copy" variants={title}>
        <p className="wedding-hero__label">Lễ thành hôn</p>
        <h1 id="wedding-hero-title" className="wedding-hero__title">
          <span>{settings.groomName}</span>
          <span className="wedding-hero__second">
            <span className="wedding-hero__ampersand">&amp;</span> {settings.brideName}
          </span>
        </h1>
      </motion.div>
      <motion.a
        className="wedding-hero__scroll"
        href="#noi-dung-thiep"
        variants={scrollLink}
      >
        Xem lời mời <span aria-hidden="true">↓</span>
      </motion.a>
    </motion.section>
  );
}
