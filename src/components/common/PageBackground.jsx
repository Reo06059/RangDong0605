/**
 * Ảnh nền cố định phủ toàn viewport, đứng dưới cùng (z-0).
 * Dùng "position: fixed" (thay vì CSS background-attachment: fixed)
 * vì cách này mượt và ổn định hơn trên Safari/iOS.
 *
 * @param {string} src - đường dẫn ảnh (đặt trong /public, vd /images/bg-hoa.jpg)
 */
function PageBackground({ src }) {
  return (
    <div
      className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      style={{
        // gradient phía sau là lớp dự phòng nếu ảnh chưa có / load lỗi,
        // dùng luôn tông màu của trang nên không bao giờ bị "vỡ" giao diện
        backgroundImage: `url(${src}), linear-gradient(160deg, #f7ead9 0%, #f2d9c6 45%, #e7bfa0 100%)`,
      }}
    >
      {/* Lớp phủ kem mờ để chữ trên các section luôn đọc rõ,
          giữ đúng tông ấm của trang thay vì để ảnh chỏi màu */}
      <div className="absolute inset-0 bg-[#fffaf7]/55" />
    </div>
  );
}

export default PageBackground;