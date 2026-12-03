import { motion, useReducedMotion } from "framer-motion";
import HeartRain from "./HeartRain";
import { formatWeddingDate } from "../../data/weddingSettings";
import { invitationCurtainTiming } from "./invitationTransition";
import "./InvitationOpening.css";

const ease = [0.24, 0.7, 0.24, 1];

const foreground = {
  open: {
    opacity: 0,
    y: -40,
    transition: { duration: 0.4, delay: 0.58, ease },
  },
};

const flap = {
  open: {
    rotateX: 172,
    transition: { duration: 0.55, ease },
  },
};

const letter = {
  open: {
    y: "-46%",
    transition: { duration: 0.48, delay: 0.26, ease },
  },
};

const seal = {
  open: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: 0.2, ease },
  },
};

const hearts = {
  open: {
    opacity: 0,
    transition: { duration: 0.55, delay: 0.42, ease },
  },
};

const curtain = {
  open: (direction) => ({
    x: `${102 * direction}%`,
    scaleX: 0.94,
    transition: { ...invitationCurtainTiming, ease },
  }),
};

function sealInitial(name) {
  return Array.from(name)[0].toLocaleUpperCase("vi-VN");
}

export default function InvitationOpening({ settings, isOpening, onStart, onComplete }) {
  const reduceMotion = useReducedMotion();
  const { groomName, brideName, ceremonyDate } = settings;

  function openInvitation() {
    if (isOpening) return;
    if (reduceMotion) {
      onComplete();
      return;
    }
    onStart();
  }

  return (
    <motion.main
      className="invitation-opening"
      initial={false}
      animate={isOpening ? "open" : "closed"}
      aria-labelledby="invitation-cover-title"
    >
      <motion.div
        aria-hidden="true"
        className="invitation-opening__curtain invitation-opening__curtain--left"
        custom={-1}
        variants={curtain}
      />
      <motion.div
        aria-hidden="true"
        className="invitation-opening__curtain invitation-opening__curtain--right"
        custom={1}
        variants={curtain}
        onAnimationComplete={(phase) => {
          if (phase === "open") onComplete();
        }}
      />

      <motion.div className="invitation-opening__hearts" variants={hearts}>
        <HeartRain count={22} />
      </motion.div>

      <motion.div
        className="invitation-opening__foreground"
        variants={foreground}
      >
        <p className="invitation-opening__label">Thiệp cưới</p>
        <h1 id="invitation-cover-title" className="invitation-opening__title">
          <span>{groomName}</span> <em>&amp;</em> <span>{brideName}</span>
        </h1>
        <time className="invitation-opening__date" dateTime={ceremonyDate}>
          {formatWeddingDate(ceremonyDate)}
        </time>

        <motion.button
          className="invitation-envelope"
          type="button"
          onClick={openInvitation}
          aria-disabled={isOpening}
          whileHover={reduceMotion || isOpening ? undefined : { y: -3 }}
          whileTap={reduceMotion || isOpening ? undefined : { scale: 0.99 }}
        >
          <span className="invitation-envelope__paper" aria-hidden="true">
            <motion.span
              className="invitation-envelope__letter"
              variants={letter}
            />
            <span className="invitation-envelope__pocket" />
            <motion.span className="invitation-envelope__flap" variants={flap} />
            <motion.span className="invitation-envelope__seal" variants={seal}>
              {sealInitial(groomName)}<span>&amp;</span>{sealInitial(brideName)}
            </motion.span>
          </span>
          <span className="invitation-envelope__action">
            Mở thiệp <span aria-hidden="true">↓</span>
          </span>
        </motion.button>
      </motion.div>
    </motion.main>
  );
}
