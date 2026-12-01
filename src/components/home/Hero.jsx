import { motion } from "framer-motion";

/* =========================================================
   HOA LÁ TRANG TRÍ (cùng phong cách với thiệp mời)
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
      <circle r="4.2" fill="none" stroke="#d1a94f" strokeWidth="0.5" />
    </g>
  );
}

function Bud({ x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <ellipse cx="0" cy="0" rx="5" ry="8" fill="#f4b814" stroke="#9f966d" strokeWidth="0.5" />
      <path d="M0,-8 Q3,-3 0,2 Q-3,-3 0,-8 Z" fill="#41a226" opacity="0.7" />
    </g>
  );
}

function Leaf({ x, y, scale = 1, rotate = 0, dark = false }) {
  const fill = dark ? "#e8c971" : "#76e91e";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M0,0 C6,-10 20,-12 26,0 C20,12 6,10 0,0 Z" fill={fill} opacity="0.92" />
      <path d="M1,0 C9,-1 18,-0.5 25,0" stroke="#99d47f" strokeWidth="0.6" fill="none" opacity="0.5" />
    </g>
  );
}

/* Một cụm cành hoa góc trên-trái. Dùng lại cho cả 4 góc bằng cách
   lật ngang/dọc qua class (scale-x/-scale-y), không cần vẽ lại. */
function CornerBranch({ className = "" }) {
  return (
    <svg
      viewBox="0 0 260 260"
      className={`pointer-events-none absolute z-0 h-[150px] w-[150px] sm:h-[190px] sm:w-[190px] md:h-[230px] md:w-[230px] ${className}`}
    >
      <path
        d="M6,6 C38,42 54,84 68,138 C78,176 94,204 128,224"
        fill="none"
        stroke="#b99f0b"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M26,22 C12,52 22,78 52,94"
        fill="none"
        stroke="#5b4326"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <Leaf x={20} y={18} rotate={210} scale={1.5} dark />
      <Leaf x={52} y={68} rotate={250} scale={1.7} />
      <Leaf x={18} y={68} rotate={160} scale={1.3} dark />
      <Leaf x={73} y={128} rotate={230} scale={1.6} />
      <Leaf x={93} y={173} rotate={195} scale={1.3} dark />
      <Leaf x={43} y={43} rotate={80} scale={1.1} />
      <Leaf x={108} y={203} rotate={260} scale={1.2} />
      <Flower x={36} y={36} scale={1.15} rotate={-10} />
      <Flower x={68} y={93} scale={1} rotate={20} />
      <Flower x={98} y={163} scale={0.85} rotate={5} />
      <Bud x={90} y={128} scale={0.9} rotate={40} />
      <Bud x={16} y={53} scale={0.8} rotate={-30} />
    </svg>
  );
}

/* Vệt lá sẫm màu điểm xuyết bên trong dải xanh, chỉ để có texture nhẹ */
function BandTexture() {
  return (
    <svg
      viewBox="0 0 400 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full opacity-25 bg-[#3f5728]"
    >
      <Leaf x={30} y={30} rotate={20} scale={1.1} white />
      <Leaf x={10} y={50} rotate={50} scale={1.0} white />
      <Leaf x={40} y={50} rotate={100} scale={0} white />
      <Leaf x={110} y={70} rotate={-30} scale={0.9} white />
      <Leaf x={220} y={25} rotate={60} scale={1.2} white />
      <Leaf x={300} y={65} rotate={-15} scale={1} white />
      <Leaf x={370} y={35} rotate={40} scale={0.9} white />
      <Leaf x={370} y={25} rotate={130} scale={0.9} white />

      <Flower x={20} y={30} rotate={20} scale={1.1} white />
      <Flower x={80} y={60} rotate={-30} scale={0.9} white />
      <Flower x={150} y={25} rotate={60} scale={1.0} white />
      <Flower x={200} y={65} rotate={-15} scale={1} white />
      <Flower x={250} y={35} rotate={40} scale={0.9} white />
      <Flower x={300} y={65} rotate={-15} scale={0.8} white />
      <Flower x={370} y={25} rotate={130} scale={0.9} white />
    </svg>
  );
}

/* =========================================================
   ẢNH CHÂN DUNG DẠNG KHUNG NGHIÊNG
   ========================================================= */

function CoupleThumb({ src, alt, rotateClass }) {
  return (
    <div
      className={`
        relative aspect-[3/4] w-[45%] shrink-0
        overflow-hidden bg-[#ded4c3]
        border-[3px] border-[#faf6ef]
        shadow-[0_18px_35px_rgba(74,59,54,0.28)]
        ring-1 ring-[#c9a875]
        ${rotateClass}
      `}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover object-top"
        onError={(e) => {
          e.currentTarget.style.opacity = "0";
        }}
      />
    </div>
  );
}

/* =========================================================
   HERO
   ========================================================= */

function Hero({ className = "mx-auto" }) {
  return (
    <section
      className={`relative flex justify-center overflow-hidden bg-[#fff8f5] py-20 sm:py-24 ${className}`}
    >

      {/* Hoa lá 4 góc — dùng chung 1 cụm, lật theo từng góc */}
      <CornerBranch className="-left-6 -top-6" />
      <CornerBranch className="-right-6 -top-6 -scale-x-100" />
      <CornerBranch className="-bottom-6 -left-6 -scale-y-100" />
      <CornerBranch className="-bottom-6 -right-6 -scale-x-100 -scale-y-100" />

      {/* flex justify-center ở <section> lo phần canh giữa chính;
          w-full + mx-auto giữ lại như lớp bảo hiểm thứ hai */}
      <div className="relative z-10 w-full max-w-[620px] mx-auto px-6">

        {/* Chú rể — ảnh bên trái, chữ bên phải */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-20 flex items-center justify-start gap-5"
        >
          <CoupleThumb
            src="https://i.ibb.co/SDdBhLCm/296d082d-c2bf-4510-a9e3-c7bdea13f850.webp"
            alt="Chú rể Minh Quân"
            rotateClass="rotate-[-6deg]"
          />
          <div className="text-left">
            <p className="font-serif text-sm italic text-[#31591e]">
              Trưởng Nam
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#31591e] sm:text-3xl">
              Minh Quân
            </h2>
          </div>
        </motion.div>

        {/* Dải xanh lá cắt ngang — kéo âm để 2 ảnh "lấn" vào dải */}
        <div className="relative z-10 -my-10 h-24 overflow-hidden bg-[#102b05] sm:h-28">
          <BandTexture />
        </div>

        {/* Cô dâu — chữ bên trái, ảnh bên phải (đối xứng) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
          className="relative z-20 flex items-center justify-end gap-5 text-right"
        >
          <div>
            <p className="font-serif text-sm italic text-[#6b5c4a]">
              Út Nữ
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#31591e] sm:text-3xl">
              Thu Hà
            </h2>
          </div>
          <CoupleThumb
            src="https://i.ibb.co/tMVKDx0Y/0ac5a43c-3c7b-4650-a2de-c64d1d30f5ed.webp"
            alt="Cô dâu Thu Hà"
            rotateClass="rotate-[6deg]"
          />
        </motion.div>

      </div>
    </section>
  );
}

export default Hero;