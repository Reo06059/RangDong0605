import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

/* Trái tim vẽ tay bằng path, không dùng icon set ngoài để chủ động
   chỉnh được tỉ lệ mảnh/đầy tuỳ ý */
function HeartIcon({ color, size }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ display: "block" }}>
      <path
        d="M12 20.5c-.3 0-.6-.1-.8-.3C7.7 17 3 12.7 3 8.4 3 5.4 5.3 3 8.2 3c1.6 0 3.1.8 4 2 .9-1.2 2.4-2 4-2C19.1 3 21.4 5.4 21.4 8.4c0 4.3-4.7 8.6-8.2 11.8-.2.2-.5.3-.8.3z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Mưa trái tim nhỏ — overlay cố định phủ toàn màn hình, rơi liên tục.
 * Đặt component này ở đâu trong cây component cũng được vì nó tự
 * "fixed inset-0" theo viewport, không phụ thuộc layout cha.
 *
 * Gợi ý: nếu muốn hiệu ứng xuất hiện ở MỌI trang (không riêng Home),
 * đặt <HeartRain /> trong MainLayout.jsx (bọc quanh <Outlet />) thay
 * vì trong từng page.
 */
function HeartRain({ count = 18 }) {
  const prefersReducedMotion = useReducedMotion();

  const hearts = useMemo(() => {
    // 3 tông màu lấy theo bảng màu của trang: vàng đồng, cam đất, hồng be
    const palette = ["#b08d57", "#c98f7a", "#e3b7a0"];

    return Array.from({ length: count }).map((_, i) => {
      const duration = 9 + Math.random() * 8; // 9 -> 17s mỗi vòng rơi
      return {
        id: i,
        left: Math.random() * 100, // vị trí ngang (%)
        size: 10 + Math.random() * 14, // 10 -> 24px, "trái tim nhỏ"
        duration,
        drift: 18 + Math.random() * 28, // biên độ đung đưa ngang (px)
        color: palette[i % palette.length],
        opacity: 0.16 + Math.random() * 0.22, // mờ, không lấn nội dung
        delay: -Math.random() * duration, // delay âm: khi vừa vào trang
        // đã có tim rơi rải rác sẵn, không dồn cục ở đỉnh màn hình
      };
    });
  }, [count]);

  // Tôn trọng "prefers-reduced-motion": tắt hẳn hiệu ứng chuyển động
  if (prefersReducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          className="absolute top-0"
          style={{ left: `${h.left}%` }}
          initial={{ y: "-10vh", x: 0, opacity: 0, rotate: -12 }}
          animate={{
            y: "110vh",
            x: [0, h.drift, -h.drift * 0.6, h.drift * 0.3],
            rotate: [-12, 10, -6, 14],
            opacity: [0, h.opacity, h.opacity, 0],
          }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "linear",
            times: [0, 0.15, 0.85, 1],
          }}
        >
          <HeartIcon color={h.color} size={h.size} />
        </motion.div>
      ))}
    </div>
  );
}

export default HeartRain;