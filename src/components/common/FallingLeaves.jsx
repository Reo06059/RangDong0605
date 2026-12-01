function FallingLeaves() {
  const leaves = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 12 + Math.random() * 14,
      duration: 6 + Math.random() * 5,
      delay: Math.random() * 5,
      drift: -70 + Math.random() * 140,
      rotate: Math.random() * 360,
      dark: Math.random() > 0.5,
      opacity: 0.35 + Math.random() * 0.4,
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
            width: leaf.size,
            height: leaf.size * 0.6,
            opacity: leaf.opacity,
          }}
          initial={{
            y: -30,
            x: 0,
            rotate: leaf.rotate,
          }}
          animate={{
            y: "110vh",
            x: [0, leaf.drift, -leaf.drift, leaf.drift / 2, 0],
            rotate: leaf.rotate + 720,
          }}
          transition={{
            y: {
              duration: leaf.duration,
              delay: leaf.delay,
              repeat: Infinity,
              ease: "linear",
            },
            x: {
              duration: leaf.duration,
              delay: leaf.delay,
              repeat: Infinity,
              ease: "easeInOut",
            },
            rotate: {
              duration: leaf.duration,
              delay: leaf.delay,
              repeat: Infinity,
              ease: "linear",
            },
          }}
        >
          <LeafParticle dark={leaf.dark} />
        </motion.div>
      ))}
    </div>
  );
}