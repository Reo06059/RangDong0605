import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

/* =========================================================
   HOA
========================================================= */

function Flower({ x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="0"
          cy="-11"
          rx="7.5"
          ry="11.5"
          transform={`rotate(${a})`}
          fill="#fbfaf5"
          stroke="#e3e0d1"
          strokeWidth="0.6"
          opacity="0.96"
        />
      ))}

      <circle r="4.2" fill="#e7c873" />

      <circle
        r="4.2"
        fill="none"
        stroke="#d1a94f"
        strokeWidth="0.5"
      />
    </g>
  );
}

/* =========================================================
   NỤ HOA
========================================================= */

function Bud({ x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="0"
        rx="5"
        ry="8"
        fill="#f3efe4"
        stroke="#d8d4c2"
        strokeWidth="0.5"
      />

      <path
        d="M0,-8 Q3,-3 0,2 Q-3,-3 0,-8 Z"
        fill="#e9e4d3"
        opacity="0.7"
      />
    </g>
  );
}

/* =========================================================
   LÁ
========================================================= */

function Leaf({
  x,
  y,
  scale = 1,
  rotate = 0,
  dark = false,
}) {
  const fill = dark ? "#2f5c1c" : "#4f7a2e";

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0,0 C6,-10 20,-12 26,0 C20,12 6,10 0,0 Z"
        fill={fill}
        opacity="0.92"
      />

      <path
        d="M1,0 C9,-1 18,-0.5 25,0"
        stroke="#1f3d12"
        strokeWidth="0.6"
        fill="none"
        opacity="0.5"
      />
    </g>
  );
}

/* =========================================================
   CÀNH HOA GÓC TRÊN TRÁI
========================================================= */

function TopLeftBranch() {
  return (
    <svg
      viewBox="0 0 260 260"
      className="
        pointer-events-none
        absolute
        -left-8
        -top-8
        z-0
        h-[110px]
        w-[110px]
        sm:h-[140px]
        sm:w-[140px]
        md:h-[170px]
        md:w-[170px]
      "
    >
      <path
        d="M10,10 C40,45 55,85 70,140 C80,178 95,205 130,225"
        fill="none"
        stroke="#5b4326"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M30,25 C15,55 25,80 55,95"
        fill="none"
        stroke="#5b4326"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.6"
      />

      <Leaf x={22} y={20} rotate={210} scale={1.5} dark />
      <Leaf x={55} y={70} rotate={250} scale={1.7} />
      <Leaf x={20} y={70} rotate={160} scale={1.3} dark />
      <Leaf x={75} y={130} rotate={230} scale={1.6} />
      <Leaf x={95} y={175} rotate={195} scale={1.3} dark />
      <Leaf x={45} y={45} rotate={80} scale={1.1} />
      <Leaf x={110} y={205} rotate={260} scale={1.2} />

      <Flower x={38} y={38} scale={1.15} rotate={-10} />
      <Flower x={70} y={95} scale={1} rotate={20} />
      <Flower x={100} y={165} scale={0.85} rotate={5} />

      <Bud x={92} y={130} scale={0.9} rotate={40} />
      <Bud x={18} y={55} scale={0.8} rotate={-30} />
    </svg>
  );
}

/* =========================================================
   CÀNH HOA GÓC DƯỚI PHẢI
========================================================= */

function BottomRightBranch() {
  return (
    <svg
      viewBox="0 0 260 260"
      className="
        pointer-events-none
        absolute
        -bottom-8
        -right-8
        z-0
        h-[110px]
        w-[110px]
        sm:h-[140px]
        sm:w-[140px]
        md:h-[170px]
        md:w-[170px]
      "
    >
      <g transform="rotate(180 130 130)">
        <path
          d="M10,10 C40,45 55,85 70,140 C80,178 95,205 130,225"
          fill="none"
          stroke="#5b4326"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M30,25 C15,55 25,80 55,95"
          fill="none"
          stroke="#5b4326"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.6"
        />

        <Leaf x={22} y={20} rotate={210} scale={1.5} dark />
        <Leaf x={55} y={70} rotate={250} scale={1.7} />
        <Leaf x={20} y={70} rotate={160} scale={1.3} dark />
        <Leaf x={75} y={130} rotate={230} scale={1.6} />
        <Leaf x={95} y={175} rotate={195} scale={1.3} dark />
        <Leaf x={45} y={45} rotate={80} scale={1.1} />
        <Leaf x={110} y={205} rotate={260} scale={1.2} />

        <Flower x={38} y={38} scale={1.15} rotate={-10} />
        <Flower x={70} y={95} scale={1} rotate={20} />
        <Flower x={100} y={165} scale={0.85} rotate={5} />

        <Bud x={92} y={130} scale={0.9} rotate={40} />
        <Bud x={18} y={55} scale={0.8} rotate={-30} />
      </g>
    </svg>
  );
}

/* =========================================================
   PARTICLE LÁ
========================================================= */

function LeafParticle({ dark = false }) {
  return (
    <svg
      viewBox="0 0 30 16"
      className="h-full w-full"
      preserveAspectRatio="none"
    >
      <path
        d="M0,8 C6,-2 22,-4 30,8 C22,18 6,16 0,8 Z"
        fill={dark ? "#2f5c1c" : "#5b8a37"}
      />

      <path
        d="M2,8 C10,7 18,7.5 27,8"
        stroke="#31591e"
        strokeWidth="0.7"
        fill="none"
        opacity="0.35"
      />
    </svg>
  );
}

/* =========================================================
   MƯA LÁ - CHỈ Ở INVITATION OPENING
========================================================= */

function FallingLeaves() {
  const leaves = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 9 + Math.random() * 11,
      duration: 7 + Math.random() * 6,
      delay: Math.random() * 6,
      drift: -90 + Math.random() * 180,
      rotate: Math.random() * 360,
      opacity: 0.2 + Math.random() * 0.35,
      dark: Math.random() > 0.5,
    }));
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {leaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          className="absolute -top-8"
          style={{
            left: `${leaf.left}%`,
            width: `${leaf.size}px`,
            height: `${leaf.size * 0.55}px`,
          }}
          initial={{
            x: 0,
            y: -40,
            rotate: leaf.rotate,
            opacity: 0,
          }}
          animate={{
            x: [
              0,
              leaf.drift,
              -leaf.drift * 0.7,
              leaf.drift * 0.5,
              0,
            ],
            y: "110svh",
            rotate: leaf.rotate + 720,
            opacity: leaf.opacity,
          }}
          transition={{
            duration: leaf.duration,
            delay: leaf.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <LeafParticle dark={leaf.dark} />
        </motion.div>
      ))}
    </div>
  );
}

/* =========================================================
   HOA / LÁ BUNG RA KHI MỞ THIỆP
========================================================= */

function BloomOpening({ onComplete }) {
  const [phase, setPhase] = useState("burst");
  const [finished, setFinished] = useState(false);

  const burstLeaves = useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle =
        (Math.PI * 2 * i) / 24 +
        (Math.random() - 0.5) * 0.3;

      const distance =
        170 + Math.random() * 240;

      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        size: 11 + Math.random() * 14,
        delay: Math.random() * 0.15,
        duration: 1 + Math.random() * 0.35,
        rotate: (Math.random() - 0.5) * 700,
        dark: Math.random() > 0.45,
      };
    });
  }, []);

  const screenLeaves = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 12 + Math.random() * 22,
      rotate: Math.random() * 360,
      delay: Math.random() * 0.45,
      scale: 0.6 + Math.random() * 1.1,
      dark: Math.random() > 0.5,
    }));
  }, []);

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setPhase("cover");
    }, 900);

    const timer2 = setTimeout(() => {
      setPhase("reveal");
    }, 1350);

    const timer3 = setTimeout(() => {
      if (!finished) {
        setFinished(true);
        onComplete();
      }
    }, 2250);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete, finished]);

  return (
    <motion.div
      className="
        fixed
        inset-0
        z-[99999]
        overflow-hidden
        bg-[#102b05]
      "
    >
      {/* =================================================
          ÁNH SÁNG TỪ TRUNG TÂM
      ================================================= */}

      <motion.div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          z-0
          h-16
          w-16
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-[#f3e6bd]
        "
        initial={{
          scale: 0,
          opacity: 0.8,
        }}
        animate={{
          scale: [0, 8, 18],
          opacity: [0.8, 0.25, 0],
        }}
        transition={{
          duration: 1.1,
          ease: "easeOut",
        }}
        style={{
          filter: "blur(24px)",
        }}
      />

      {/* =================================================
          HOA BUNG
      ================================================= */}

      {phase === "burst" && (
        <>
          {/* HOA TRÁI */}
          <motion.div
            className="
              absolute
              left-[-95px]
              top-[23%]
              origin-center
              scale-[0.58]
              sm:left-[-55px]
              sm:scale-[0.78]
              md:left-[1%]
              md:scale-100
            "
            initial={{
              x: 100,
              opacity: 0,
              scale: 0.2,
              rotate: -35,
            }}
            animate={{
              x: 0,
              opacity: 1,
              scale: [0.2, 0.8, 1],
              rotate: 0,
            }}
            transition={{
              duration: 0.85,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <svg
              width="330"
              height="330"
              viewBox="0 0 260 260"
            >
              <Leaf
                x={45}
                y={45}
                scale={2}
                rotate={210}
                dark
              />

              <Leaf
                x={75}
                y={95}
                scale={2.2}
                rotate={250}
              />

              <Leaf
                x={35}
                y={120}
                scale={1.8}
                rotate={160}
                dark
              />

              <Leaf
                x={90}
                y={155}
                scale={1.8}
                rotate={225}
              />

              <Flower
                x={90}
                y={85}
                scale={1.9}
                rotate={-10}
              />

              <Flower
                x={145}
                y={140}
                scale={1.5}
                rotate={15}
              />

              <Bud
                x={125}
                y={185}
                scale={1.2}
                rotate={20}
              />
            </svg>
          </motion.div>

          {/* HOA PHẢI */}
          <motion.div
            className="
              absolute
              bottom-[-55px]
              right-[-95px]
              origin-center
              scale-[0.58]
              sm:bottom-[-30px]
              sm:right-[-55px]
              sm:scale-[0.78]
              md:bottom-[4%]
              md:right-[1%]
              md:scale-100
            "
            initial={{
              x: -100,
              opacity: 0,
              scale: 0.2,
              rotate: 35,
            }}
            animate={{
              x: 0,
              opacity: 1,
              scale: [0.2, 0.8, 1],
              rotate: 0,
            }}
            transition={{
              duration: 0.9,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <svg
              width="330"
              height="330"
              viewBox="0 0 260 260"
            >
              <Leaf
                x={170}
                y={55}
                scale={2}
                rotate={30}
              />

              <Leaf
                x={150}
                y={95}
                scale={2.2}
                rotate={-20}
                dark
              />

              <Leaf
                x={180}
                y={140}
                scale={1.7}
                rotate={60}
              />

              <Leaf
                x={125}
                y={155}
                scale={1.7}
                rotate={-25}
              />

              <Flower
                x={150}
                y={90}
                scale={1.9}
                rotate={8}
              />

              <Flower
                x={100}
                y={145}
                scale={1.4}
                rotate={-10}
              />

              <Bud
                x={125}
                y={185}
                scale={1}
              />
            </svg>
          </motion.div>

          {/* LÁ BAY RA TỪ TÂM */}
          {burstLeaves.map((leaf) => (
            <motion.div
              key={leaf.id}
              className="
                absolute
                left-1/2
                top-1/2
              "
              style={{
                width: `${leaf.size}px`,
                height: `${leaf.size * 0.55}px`,
              }}
              initial={{
                x: "-50%",
                y: "-50%",
                opacity: 0,
                scale: 0.2,
                rotate: 0,
              }}
              animate={{
                x: `calc(-50% + ${leaf.x}px)`,
                y: `calc(-50% + ${leaf.y}px)`,
                opacity: [0, 1, 1, 0],
                scale: [0.2, 1, 1.15, 0.5],
                rotate: leaf.rotate,
              }}
              transition={{
                duration: leaf.duration,
                delay: leaf.delay,
                ease: "easeOut",
                times: [0, 0.2, 0.72, 1],
              }}
            >
              <LeafParticle dark={leaf.dark} />
            </motion.div>
          ))}
        </>
      )}

      {/* =================================================
          LÁ PHỦ TOÀN MÀN HÌNH
      ================================================= */}

      {phase === "cover" && (
        <motion.div
          className="
            absolute
            inset-0
            overflow-hidden
            bg-[#102b05]
          "
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.35,
          }}
        >
          {screenLeaves.map((leaf) => (
            <motion.div
              key={leaf.id}
              className="absolute"
              style={{
                left: `${leaf.left}%`,
                top: `${leaf.top}%`,
                width: `${leaf.size}px`,
                height: `${leaf.size * 0.55}px`,
              }}
              initial={{
                scale: 0,
                opacity: 0,
                rotate: leaf.rotate,
              }}
              animate={{
                scale: leaf.scale,
                opacity: 0.85,
                rotate: leaf.rotate + 240,
              }}
              transition={{
                duration: 0.55,
                delay: leaf.delay,
                ease: "easeOut",
              }}
            >
              <LeafParticle dark={leaf.dark} />
            </motion.div>
          ))}

          {/* Một lớp mờ xanh để chuyển cảnh mềm */}
          <motion.div
            className="absolute inset-0 bg-[#102b05]"
            initial={{
              opacity: 0.15,
            }}
            animate={{
              opacity: 0.55,
            }}
            transition={{
              duration: 0.6,
            }}
          />
        </motion.div>
      )}

      {/* =================================================
          REVEAL
      ================================================= */}

      {phase === "reveal" && (
        <motion.div
          className="
            absolute
            inset-0
            bg-[#102b05]
          "
          initial={{
            opacity: 1,
          }}
          animate={{
            opacity: 0,
          }}
          transition={{
            duration: 0.8,
            ease: "easeInOut",
          }}
        />
      )}
    </motion.div>
  );
}

/* =========================================================
   INVITATION OPENING
========================================================= */
function InvitationOpening({ onOpen }) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
  };

  return (
    <AnimatePresence mode="wait">
      {!isOpening ? (
        <motion.div
          key="invitation"
          className="
            fixed
            inset-0
            z-[9999]
            flex
            items-center
            justify-center
            overflow-hidden
            bg-[#102b05]
          "
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
        >
          {/* MƯA LÁ RƠI */}
          <FallingLeaves />

          {/* ÁNH SÁNG NỀN */}
          <motion.div
            className="
              pointer-events-none
              absolute
              left-1/2
              top-1/2
              z-0
              h-[280px]
              w-[280px]
              -translate-x-1/2
              -translate-y-1/2
              rounded-full
              bg-[#f3e6bd]/10
              sm:h-[360px]
              sm:w-[360px]
              md:h-[420px]
              md:w-[420px]
            "
            animate={{
              scale: [1, 1.08, 1],
              opacity: [0.2, 0.35, 0.2],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{ filter: "blur(50px)" }}
          />

          {/* =================================================
              CARD — cao theo nội dung thật (không còn aspect-ratio
              cố định), có trần an toàn max-h-[92svh]; kích thước
              tổng thể đã thu nhỏ lại
          ================================================= */}

          <motion.div
            key="card"
            className="
              relative
              z-20
              w-[calc(100%-32px)]
              max-w-[480px]
              max-h-[92svh]
              overflow-hidden
              rounded-xl
              bg-[#f5f1e9]
              shadow-[0_20px_70px_rgba(0,0,0,0.45)]
            "
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 1.08, opacity: 0, filter: "blur(7px)" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <TopLeftBranch />
            <BottomRightBranch />

            <div
              className="
                relative
                z-20
                flex
                flex-col
                items-center
                justify-center
                px-6
                py-7
                text-center
                sm:px-8
                sm:py-8
              "
            >
              {/* TRÁI TIM */}
              <motion.div
                className="
                mt-3
                  flex
                  h-[46px]
                  w-[46px]
                  items-center
                  justify-center
                  rounded-full
                  bg-[#174d08]
                  text-xl
                  text-white
                  sm:h-[54px]
                  sm:w-[54px]
                  sm:text-2xl
                "
                animate={{
                  scale: [1, 1.08, 1],
                  boxShadow: [
                    "0 8px 25px rgba(23,77,8,.35)",
                    "0 8px 40px rgba(23,77,8,.55)",
                    "0 8px 25px rgba(23,77,8,.35)",
                  ],
                }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              >
                ♥
              </motion.div>

              {/* TÊN CHÚ RỂ */}
              <h1
                className="
                  mt-3
                  font-serif
                  text-2xl
                  font-medium
                  leading-none
                  tracking-wide
                  !text-[#31591e]
                  sm:mt-2
                  sm:text-3xl
                  md:text-4xl
                "
              >
                Minh Quân
              </h1>

              {/* & */}
              <p className=" font-serif text-lg !text-[#31591e] sm:text-xl">
                &
              </p>

              {/* TÊN CÔ DÂU */}
              <h1
                className="
                  font-serif
                  text-2xl
                  font-medium
                  leading-none
                  tracking-wide
                  !text-[#31591e]
                  sm:text-3xl
                  md:text-4xl
                "
              >
                Thu Hà
              </h1>

              {/* TRANG TRÍ */}
              <div className="my-3 flex items-center gap-2 sm:my-4 sm:gap-3">
                <span className="h-px w-6 bg-[#b6bd9f] sm:w-10" />
                <span className="font-serif text-base text-[#829365] sm:text-lg">
                  ❧
                </span>
                <span className="h-px w-6 bg-[#b6bd9f] sm:w-10" />
              </div>

              {/* NGÀY */}
              <p className="font-serif text-base text-[#71825d] sm:text-lg">
                24 tháng 5, 2026
              </p>

              {/* LỜI MỜI */}
              <p className="mt-2 font-serif text-sm text-[#71825d] sm:mt-3 sm:text-base">
                Thân Mời
              </p>

              {/* BUTTON */}
              <motion.button
                type="button"
                onClick={handleOpen}
                className="
                  relative
                  my-3
                  overflow-hidden
                  rounded-full
                  border
                  border-[#d6c99f]
                  bg-[#285f0e]
                  px-6
                  py-2
                  font-serif
                  text-sm
                  text-white
                  shadow-[0_8px_20px_rgba(40,95,14,0.35)]
                  sm:mt-5
                  sm:px-8
                  sm:py-2.5
                  sm:text-base
                "
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="
                    pointer-events-none
                    absolute
                    left-[-30%]
                    top-0
                    h-full
                    w-[30%]
                    skew-x-[-25deg]
                    bg-gradient-to-r
                    from-transparent
                    via-white/40
                    to-transparent
                  "
                  animate={{ x: ["-120%", "450%"] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "linear",
                    repeatDelay: 0.3,
                  }}
                />
                <span className="relative z-10 whitespace-nowrap ">
                  ❧ &nbsp; Mở thiệp &nbsp; ❧
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <BloomOpening key="opening-animation" onComplete={onOpen} />
      )}
    </AnimatePresence>
  );
}

export default InvitationOpening;