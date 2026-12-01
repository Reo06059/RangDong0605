function BloomOpening({ onComplete }) {
  const [phase, setPhase] = useState("bloom");

  useEffect(() => {
    // Hoa bung xong -> chuyển sang màn lá
    const timer1 = setTimeout(() => {
      setPhase("leaves");
    }, 900);

    // Kết thúc -> vào Home
    const timer2 = setTimeout(() => {
      onComplete();
    }, 2200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onComplete]);

  const leaves = useMemo(() => {
    return Array.from({ length: 35 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 14 + Math.random() * 22,
      rotate: Math.random() * 360,
      delay: Math.random() * 0.5,
      scale: 0.7 + Math.random() * 1.2,
    }));
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[99999] overflow-hidden bg-[#102b05]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
    >
      {/* =========================
          PHASE 1: HOA / LÁ BUNG RA
      ========================== */}
      {phase === "bloom" && (
        <div className="absolute inset-0">
          {/* Ánh sáng trung tâm */}
          <motion.div
            className="
              absolute left-1/2 top-1/2
              h-24 w-24
              -translate-x-1/2 -translate-y-1/2
              rounded-full
              bg-[#f3e6bd]
            "
            initial={{
              scale: 0,
              opacity: 0.8,
            }}
            animate={{
              scale: 18,
              opacity: 0,
            }}
            transition={{
              duration: 1,
              ease: "easeOut",
            }}
            style={{
              filter: "blur(25px)",
            }}
          />

          {/* Hoa lớn bên trái */}
          <motion.div
            className="absolute left-[12%] top-[35%]"
            initial={{
              scale: 0.2,
              opacity: 0,
              x: 100,
              y: 40,
              rotate: -30,
            }}
            animate={{
              scale: [0.2, 0.8, 1.15],
              opacity: [0, 1, 1],
              x: [100, 30, 0],
              y: [40, 10, 0],
              rotate: [-30, -10, 0],
            }}
            transition={{
              duration: 0.9,
              ease: "easeOut",
            }}
          >
            <svg
              width="280"
              height="280"
              viewBox="0 0 260 260"
            >
              <Leaf
                x={55}
                y={75}
                scale={2}
                rotate={210}
                dark
              />
              <Leaf
                x={80}
                y={120}
                scale={2.2}
                rotate={250}
              />
              <Leaf
                x={50}
                y={150}
                scale={1.8}
                rotate={160}
                dark
              />

              <Flower
                x={90}
                y={95}
                scale={1.8}
                rotate={-10}
              />

              <Flower
                x={150}
                y={145}
                scale={1.4}
                rotate={20}
              />

              <Bud
                x={125}
                y={175}
                scale={1.2}
                rotate={20}
              />
            </svg>
          </motion.div>

          {/* Hoa lớn bên phải */}
          <motion.div
            className="absolute right-[10%] bottom-[20%]"
            initial={{
              scale: 0.2,
              opacity: 0,
              x: -100,
              y: 60,
              rotate: 30,
            }}
            animate={{
              scale: [0.2, 0.8, 1.1],
              opacity: [0, 1, 1],
              x: [-100, -30, 0],
              y: [60, 20, 0],
              rotate: [30, 10, 0],
            }}
            transition={{
              duration: 1,
              delay: 0.1,
              ease: "easeOut",
            }}
          >
            <svg
              width="260"
              height="260"
              viewBox="0 0 260 260"
            >
              <Leaf
                x={160}
                y={80}
                scale={1.8}
                rotate={20}
              />

              <Leaf
                x={140}
                y={130}
                scale={2}
                rotate={-20}
                dark
              />

              <Leaf
                x={175}
                y={155}
                scale={1.7}
                rotate={60}
              />

              <Flower
                x={150}
                y={100}
                scale={1.7}
              />

              <Flower
                x={105}
                y={145}
                scale={1.3}
              />

              <Bud
                x={125}
                y={185}
                scale={1}
              />
            </svg>
          </motion.div>

          {/* Lá nhỏ bung khỏi giữa */}
          {Array.from({ length: 18 }).map((_, i) => {
            const angle =
              (Math.PI * 2 * i) / 18;

            const distance =
              180 + Math.random() * 180;

            return (
              <motion.div
                key={i}
                className="absolute left-1/2 top-1/2"
                initial={{
                  x: "-50%",
                  y: "-50%",
                  opacity: 0,
                  scale: 0.3,
                  rotate: 0,
                }}
                animate={{
                  x:
                    `calc(-50% + ${
                      Math.cos(angle) * distance
                    }px)`,
                  y:
                    `calc(-50% + ${
                      Math.sin(angle) * distance
                    }px)`,
                  opacity: [0, 1, 1, 0],
                  scale: [0.3, 1, 1.1, 0.5],
                  rotate:
                    Math.random() * 500,
                }}
                transition={{
                  duration:
                    1.2 + Math.random() * 0.3,
                  delay:
                    Math.random() * 0.2,
                  ease: "easeOut",
                }}
              >
                <div className="h-5 w-10">
                  <LeafParticle
                    dark={Math.random() > 0.5}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* =========================
          PHASE 2: LÁ PHỦ MÀN HÌNH
      ========================== */}
      {phase === "leaves" && (
        <motion.div
          className="absolute inset-0 overflow-hidden bg-[#102b05]"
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
          {leaves.map((leaf) => (
            <motion.div
              key={leaf.id}
              className="absolute"
              style={{
                left: `${leaf.x}%`,
                top: `${leaf.y}%`,
                width: leaf.size,
                height: leaf.size * 0.55,
              }}
              initial={{
                scale: 0,
                opacity: 0,
                rotate: leaf.rotate,
              }}
              animate={{
                scale: leaf.scale,
                opacity: 0.75,
                rotate: leaf.rotate + 180,
              }}
              transition={{
                duration: 0.5,
                delay: leaf.delay,
                ease: "easeOut",
              }}
            >
              <LeafParticle dark={leaf.id % 2 === 0} />
            </motion.div>
          ))}

          {/* Lớp xanh phủ */}
          <motion.div
            className="absolute inset-0 bg-[#102b05]"
            initial={{
              opacity: 1,
            }}
            animate={{
              opacity: 0,
            }}
            transition={{
              duration: 0.9,
              delay: 0.6,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      )}
    </motion.div>
  );
}