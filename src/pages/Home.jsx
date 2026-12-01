import Hero from "../components/home/Hero";
import HeartRain from "../components/common/HeartRain";
import PageBackground from "../components/common/PageBackground";
import { useState } from "react";
function Home() {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  return (
    <div className="relative flex min-h-screen w-screen justify-center overflow-x-hidden bg-[#fffaf7]">

      {/* Background toàn màn hình */}
      <PageBackground src="https://images.pexels.com/photos/37670589/pexels-photo-37670589.jpeg" />

      {/* Mưa trái tim */}
      <HeartRain count={14} />

      {/* ================= KHUNG THIỆP =================
          canh giữa bằng flex ở div cha (justify-center) thay vì chỉ
          dựa vào mx-auto — chắc chắn không lệch trái dù ancestor
          bên ngoài (App.jsx / index.css) có vấn đề về width hay không */}
      <main className="relative z-10 w-full max-w-[1020px] min-h-screen bg-[#fffaf7] text-[#4a3b36] shadow-2xl">

        {/* ================= HERO ================= */}
        <section className="relative">
          <Hero />
        </section>


        {/* ================= INVITATION ================= */}
        <section className="relative bg-[#fffaf7]/90 px-6 py-14 ">
          <div className="justify-center flex ">
            <div className=" my-4 max-w-[570px] text-center">

              <p className="text-[10px] uppercase tracking-[0.3em] text-[#b08d57]">
                Trân trọng kính mời
              </p>

              <h2 className="mt-3 font-serif text-2xl leading-tight text-[#31591e]">
                Bạn đến chung vui cùng chúng tôi
              </h2>

              <p className="mt-5 text-[13px] leading-7 text-[#6f6a63]">
                Sau một hành trình yêu thương, chúng tôi quyết định
                cùng nhau bước sang một chương mới của cuộc đời.
              </p>

              <p className="mt-3 text-[13px] leading-7 text-[#6f6a63]">
                Sự hiện diện của bạn là niềm vui và là lời chúc phúc
                ý nghĩa nhất dành cho chúng tôi.
              </p>

            </div>
          </div>
        </section>

        {/* ================= COUNTDOWN ================= */}
        <section className="relative bg-[#f7f0e8]/90 px-5 py-14">

          <div className="text-center">

            <p className="text-[10px] uppercase tracking-[0.3em] text-[#b08d57]">
              Save the date
            </p>

            <h2 className="mt-3 font-serif text-3xl text-[#31591e]">
              25 · 12 · 2026
            </h2>


            <div className="mt-8 grid grid-cols-4 gap-2">

              <div className="rounded-lg border border-[#e4d9c9] bg-white/80 px-2 py-4">
                <p className="font-serif text-2xl text-[#31591e]">
                  120
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                  Ngày
                </p>
              </div>

              <div className="rounded-lg border border-[#e4d9c9] bg-white/80 px-2 py-4">
                <p className="font-serif text-2xl text-[#31591e]">
                  08
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                  Giờ
                </p>
              </div>

              <div className="rounded-lg border border-[#e4d9c9] bg-white/80 px-2 py-4">
                <p className="font-serif text-2xl text-[#31591e]">
                  30
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                  Phút
                </p>
              </div>

              <div className="rounded-lg border border-[#e4d9c9] bg-white/80 px-2 py-4">
                <p className="font-serif text-2xl text-[#31591e]">
                  15
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-400">
                  Giây
                </p>
              </div>

            </div>

          </div>

        </section>

        {/* ================= STORY ================= */}
        <section className="relative bg-[#fffaf7]/85 px-6 py-14">
          <div className="justify-center flex ">
            <div className="mx-auto max-w-[450px] text-center">

              <p className="text-[10px] uppercase tracking-[0.3em] text-[#b08d57]">
                Our Story
              </p>

              <h2 className="mt-3 font-serif text-3xl text-[#31591e]">
                Chuyện tình của chúng mình
              </h2>

              <div className="mx-auto mt-4 h-px w-12 bg-[#b08d57]" />

              <p className="mt-6 text-[13px] leading-7 text-[#6f6a63]">
                Từ một cuộc gặp gỡ tình cờ, chúng mình đã cùng nhau
                trải qua những ngày vui, những ngày khó khăn và những
                khoảnh khắc đáng nhớ.
              </p>

              <p className="mt-4 text-[13px] leading-7 text-[#6f6a63]">
                Và rồi chúng mình nhận ra rằng người mình muốn đồng hành
                trong những năm tháng tiếp theo chính là người đang ở bên cạnh.
              </p>

            </div>
          </div>
        </section>


        {/* ================= WEDDING INFO ================= */}
        <section className="relative bg-[#fffaf7]/90 px-5 py-14">
          <div className="justify-center flex ">
            <div className="mx-auto max-w-[370px] text-center">

              <p className=" mt-2 text-[10px] font-medium uppercase tracking-[0.25em] text-[#8a806f]">
                Thông tin lễ cưới
              </p>

              <div className="mx-auto mt-2 h-px w-10 bg-[#b08d57]" />


              {/* Gia đình */}
              <div className="mt-5 grid grid-cols-2 gap-5">

                <div className="text-center">

                  <p className="font-serif text-xs italic text-[#8a806f]">
                    Ông Bà
                  </p>

                  <p className="mt-2 text-[12px] font-semibold text-[#3a2f2a]">
                    Trần Văn Hùng
                  </p>

                  <p className="text-[12px] font-semibold text-[#3a2f2a]">
                    Hạm Thị Lan
                  </p>

                  <p className="mx-auto mt-2 max-w-[150px] text-[9px] leading-5 text-gray-400">
                    39 Ngõ 12 Đặng Văn Ngữ,
                    Đống Đa, Hà Nội
                  </p>

                </div>


                <div className="text-center">

                  <p className="font-serif text-xs italic text-[#8a806f]">
                    Ông Bà
                  </p>

                  <p className="mt-2 text-[12px] font-semibold text-[#3a2f2a]">
                    Nguyễn Văn Bình
                  </p>

                  <p className="text-[12px] font-semibold text-[#3a2f2a]">
                    Phan Thị Hương
                  </p>

                  <p className="mx-auto mt-2 max-w-[150px] text-[9px] leading-5 text-gray-400">
                    18 Ngõ 68 Chùa Bộc,
                    Cầu Giấy, Hà Nội
                  </p>

                </div>

              </div>


              {/* Tên cô dâu chú rể */}
              <div className="mt-10">

                <p className="text-[9px] uppercase tracking-[0.3em] text-[#b08d57]">
                  Trân trọng báo tin
                </p>

                <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-[#b08d57]">
                  Lễ thành hôn của con chúng tôi
                </p>


                <h3 className="mt-5 font-serif text-3xl text-[#31591e]">
                  Trần Minh Quân
                </h3>

                <p className="mt-1 text-[10px] italic text-gray-400">
                  Trưởng Nam
                </p>


                <p className="my-3 text-xl text-[#b08d57]">
                  &
                </p>


                <h3 className="font-serif text-3xl text-[#31591e]">
                  Nguyễn Thu Hà
                </h3>


                <p className="mt-1 text-[10px] italic text-gray-400">
                  Út Nữ
                </p>


                {/* Thời gian */}
                <div className="mt-9">

                  <p className="mx-3 text-[9px] uppercase tracking-[0.18em] text-[#b08d57]">
                    LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI TƯ GIA
                  </p>

                  <p className="mt-3 font-serif text-3xl text-[#31591e]">
                    09:00
                  </p>

                  <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#3a2f2a]">
                    Chủ Nhật
                    <span className="mx-2 text-[#b08d57]">|</span>
                    24
                    <span className="mx-2 text-[#b08d57]">|</span>
                    Tháng 05
                  </p>

                  <p className="mt-1 font-serif text-xl text-[#3a2f2a]">
                    2026
                  </p>

                  <p className="mt-1 text-[8px] text-gray-400">
                    (tức ngày 8 tháng 4 năm Bính Ngọ)
                  </p>

                </div>

              </div>

            </div>
          </div>
        </section>



        {/* ================= ALBUM ================= */}
        <section className="relative my-10 bg-[#f7f0e8]/85 my-5 px-5 py-14">
          <div className="justify-center flex">
            <div className="mx-auto max-w-[720px] text-center">

              <h2 className="font-serif text-3xl text-[#31591e]">
                Album ảnh
              </h2>

              <div className="mx-auto mt-4 h-px w-10 bg-[#b08d57]" />

              {(() => {
                // Dán link i.ibb.co (direct link) của bạn vào đây
                const albumImages = [
                  "https://i.ibb.co/Ps8QBQDn/1174458a-fd65-41ed-b86c-626e9366faa2.webp",
                  "https://i.ibb.co/XfwfRSH0/46095f86-8b18-45e5-a976-29bca1a0e81e.webp",
                  "https://i.ibb.co/RkPYXBrt/6e886222-ae30-4a61-aa29-6a516fe20973.webp",
                  "https://i.ibb.co/3YjnZqRD/069d9196-89c0-46cd-909d-e639c4bedfed.webp",
                  "https://i.ibb.co/TMTGfkd4/1ab169c9-002e-4823-b565-88098c57e4d9.webp",
                  "https://i.ibb.co/W4KZ3ZVN/51b92bed-5553-4fd0-833f-80eafebedf91.webp",
                  "https://i.ibb.co/q3mZVBh8/3d851ee4-2624-4e33-9c00-e82ae1507c91.webp",
                  "https://i.ibb.co/SDdBhLCm/296d082d-c2bf-4510-a9e3-c7bdea13f850.webp",];
                const visibleCount = 4;
                const shown = albumImages.slice(0, visibleCount);
                const remaining = albumImages.length - visibleCount;

                return (
                  <>
                    <div className="mt-8 grid grid-cols-2 gap-3">
                      {shown.map((src, i) => {
                        const isLast = i === visibleCount - 1 && remaining > 0;

                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setLightboxIndex(i)}
                            className="relative aspect-[3/4] overflow-hidden rounded-lg border border-white bg-[#ded4c3] shadow-sm"
                          >
                            <img
                              src={src}
                              alt={`Album ${i + 1}`}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />

                            {isLast && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <span className="font-serif text-2xl text-white">
                                  +{remaining}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* ============ LIGHTBOX XEM FULL MÀN HÌNH ============ */}
                    {lightboxIndex !== null && (
                      <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-4"
                        onClick={() => setLightboxIndex(null)}
                      >
                        {/* Nút đóng */}
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(null)}
                          className="absolute right-5 top-5 text-3xl text-white/80 hover:text-white"
                          aria-label="Đóng"
                        >
                          ×
                        </button>

                        {/* Nút ảnh trước */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxIndex(
                              (lightboxIndex - 1 + albumImages.length) % albumImages.length
                            );
                          }}
                          className="absolute left-3 text-4xl text-white/70 hover:text-white"
                          aria-label="Ảnh trước"
                        >
                          ‹
                        </button>

                        {/* Ảnh hiện tại */}
                        <img
                          src={albumImages[lightboxIndex]}
                          alt={`Album ${lightboxIndex + 1}`}
                          onClick={(e) => e.stopPropagation()}
                          className="max-h-[85vh] max-w-full rounded-lg object-contain"
                        />

                        {/* Nút ảnh sau */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxIndex((lightboxIndex + 1) % albumImages.length);
                          }}
                          className="absolute right-3 text-4xl text-white/70 hover:text-white"
                          aria-label="Ảnh sau"
                        >
                          ›
                        </button>

                        {/* Đếm số thứ tự */}
                        <p className="absolute bottom-5 text-xs tracking-widest text-white/60">
                          {lightboxIndex + 1} / {albumImages.length}
                        </p>
                      </div>
                    )}
                  </>
                );
              })()}

            </div>
          </div>
        </section>
{/* ================= TIỆC CƯỚI ================= */}
<section className="relative bg-[#f7f0e8]/85 px-5 py-16">
  <div className="mx-auto max-w-[420px] text-center">

    {/* Tiêu đề */}
    <p className="text-[10px] uppercase tracking-[0.3em] text-[#527343]">
      Wedding Reception
    </p>

    <h2 className="mt-3 font-serif text-4xl font-medium tracking-wide text-[#31591e]">
      Thông tin tiệc cưới
    </h2>

    <div className="mx-auto mt-4 h-px w-12 bg-[#527343]" />

    {/* ================= THỜI GIAN ================= */}
    <div className="mt-10">
      <p className="text-[10px] uppercase tracking-[0.25em] text-[#71825d]">
        Thời gian
      </p>

      <p className="mt-3 font-serif text-5xl font-medium text-[#31591e]">
        17:30
      </p>

      <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-[#527343]">
        Thứ Sáu · 25 tháng 12 · 2026
      </p>
    </div>

    {/* ================= ĐỊA ĐIỂM ================= */}
    <div className="mt-8">
      <p className="text-[10px] uppercase tracking-[0.25em] text-[#71825d]">
        Địa điểm
      </p>

      <h3 className="mt-3 font-serif text-2xl text-[#31591e]">
        Nhà hàng ABC
      </h3>

      <p className="mx-auto mt-2 max-w-[300px] text-[11px] leading-6 text-[#71825d]">
        Số 123 Đường ABC, Quận XYZ, Hà Nội
      </p>
    </div>

    {/* ================= LỊCH ================= */}
    <div className="mx-auto mt-6 max-w-[330px] rounded-2xl border border-[#dfe5d6] bg-[#fffaf7] p-5 shadow-sm">

      {/* Header lịch */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#527343] hover:bg-[#eef3ea]"
        >
          ‹
        </button>

        <div className="text-center">
          <p className="font-serif text-2xl text-[#31591e]">
            Tháng 12
          </p>

          <p className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-[#71825d]">
            2026
          </p>
        </div>

        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#527343] hover:bg-[#eef3ea]"
        >
          ›
        </button>
      </div>

      {/* Thứ */}
      <div className="mt-6 grid grid-cols-7 gap-1 text-[9px] uppercase tracking-wider text-[#9aa393]">
        <div>CN</div>
        <div>T2</div>
        <div>T3</div>
        <div>T4</div>
        <div>T5</div>
        <div>T6</div>
        <div>T7</div>
      </div>

      {/* Ngày */}
      <div className="mt-2 grid grid-cols-7 gap-y-2 text-sm">

        {/* Tuần 1 */}
        <div />
        <div />
        <div>
          1
        </div>
        <div>
          2
        </div>
        <div>
          3
        </div>
        <div>
          4
        </div>
        <div>
          5
        </div>

        {/* Tuần 2 */}
        <div>6</div>
        <div>7</div>
        <div>8</div>
        <div>9</div>
        <div>10</div>
        <div>11</div>
        <div>12</div>

        {/* Tuần 3 */}
        <div>13</div>
        <div>14</div>
        <div>15</div>
        <div>16</div>
        <div>17</div>
        <div>18</div>
        <div>19</div>

        {/* Tuần 4 */}
        <div>20</div>
        <div>21</div>
        <div>22</div>
        <div>23</div>

        {/* NGÀY CƯỚI */}
        <div className="relative flex items-center justify-center">
          <span className="relative z-10 font-medium text-white">
            24
          </span>

          <svg
            viewBox="0 0 32 32"
            className="absolute h-10 w-10 text-[#31591e]"
            fill="currentColor"
          >
            <path d="M16 27s-9.5-5.6-13.1-10.1C-.4 12.9 1.4 7.5 6 6.1c3-.9 5.6.6 7.1 2.8C14.6 6.7 17 5.2 20 6.1c4.6 1.4 6.4 6.8 3.1 10.8C25.5 21.4 16 27 16 27Z" />
          </svg>
        </div>

        <div>25</div>

        {/* Tuần 5 */}
        <div>27</div>
        <div>28</div>
        <div>29</div>
        <div>30</div>
        <div>31</div>
        <div />
        <div />
      </div>
    </div>
  </div>
</section>
{/* ================= ĐỊA ĐIỂM & LỊCH TRÌNH ================= */}
<section className="relative bg-[#f7f0e8]/85 px-5 py-16 mt-3">
  <div className="mx-auto max-w-[550px] text-center ">

    {/* ================= ĐỊA ĐIỂM ================= */}
    <p className="text-[10px] uppercase tracking-[0.28em] text-[#71825d]">
      Wedding Venue
    </p>

    <h2 className="mt-3 font-serif text-3xl font-medium text-[#31591e]">
      TIỆC CƯỚI SẼ TỔ CHỨC TẠI
    </h2>

    <p className="  text-[10px] leading-5 text-[#71825d]">
      Tiệc Cưới Hoàng Gia 2, Ngõ 74 P. Nguyễn Thị Định,
      Nhân Chính, Thanh Xuân, Hà Nội
    </p>

    {/* ================= MAP ================= */}
    <div className="mx-auto mt-7 w-full max-w-[550px] overflow-hidden rounded-xl border border-[#e2e7dc] bg-white shadow-sm">
      <iframe
        title="Bản đồ địa điểm tiệc cưới"
        src="https://www.google.com/maps?q=Trung%20T%C3%A2m%20S%E1%BB%B1%20Ki%E1%BB%87n%20V%C3%A0%20Ti%E1%BB%87c%20C%C6%B0%E1%BB%9Bi%20Ho%C3%A0ng%20Gia%202%2C%20Ng%C3%B5%2074%20Nguy%E1%BB%85n%20Th%E1%BB%8B%20%C4%90%E1%BB%8Bnh%2C%20Thanh%20Xu%C3%A2n%2C%20H%C3%A0%20N%E1%BB%99i&output=embed"
        className="block h-[400px] w-full border-0"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>

    {/* ================= NÚT CHỈ ĐƯỜNG ================= */}
    <a
      href="https://www.google.com/maps/search/?api=1&query=Trung%20T%C3%A2m%20S%E1%BB%B1%20Ki%E1%BB%87n%20V%C3%A0%20Ti%E1%BB%87c%20C%C6%B0%E1%BB%9Bi%20Ho%C3%A0ng%20Gia%202"
      target="_blank"
      rel="noreferrer"
      className="
        mt-5
        inline-flex
        items-center
        justify-center
        rounded-full
        bg-[#31591e]
        px-7
        py-3
        text-[10px]
        font-medium
        uppercase
        tracking-[0.16em]
        text-white
        shadow-sm
        transition
        hover:bg-[#254616]
      "
    >
      Xem bản đồ
    </a>

    {/* ================= LỊCH TRÌNH ================= */}
    <div className="mt-16">

      <p className="text-[10px] uppercase tracking-[0.28em] text-[#71825d]">
        Wedding Timeline
      </p>

      <h2 className="mt-3 font-serif text-3xl font-medium text-[#31591e]">
        LỊCH TRÌNH NGÀY CƯỚI
      </h2>

      <div className="mx-auto mt-4 h-px w-10 bg-[#527343]" />

      {/* TIMELINE */}
      <div className="relative mx-auto mt-10 max-w-[320px]">

        {/* ĐƯỜNG DỌC */}
        <div className="
          absolute
          left-1/2
          top-2
          bottom-2
          w-px
          -translate-x-1/2
          bg-[#aebca1]
        " />

        {/* ================= ITEM 1 ================= */}
        <div className="relative grid grid-cols-[1fr_24px_1fr] items-center gap-3">
          <div className="text-right">
            <p className="font-serif text-lg text-[#31591e]">
              17:30
            </p>
          </div>

          <div className="relative z-10 flex justify-center">
            <span className="h-3 w-3 rounded-full border-2 border-[#fffaf7] bg-[#31591e] shadow-sm" />
          </div>

          <div className="text-left">
            <p className="text-[11px] font-medium text-[#527343]">
              Đón khách
            </p>
          </div>
        </div>

        {/* ================= ITEM 2 ================= */}
        <div className="relative mt-8 grid grid-cols-[1fr_24px_1fr] items-center gap-3">
          <div className="text-right">
            <p className="font-serif text-lg text-[#31591e]">
              18:30
            </p>
          </div>

          <div className="relative z-10 flex justify-center">
            <span className="h-3 w-3 rounded-full border-2 border-[#fffaf7] bg-[#31591e] shadow-sm" />
          </div>

          <div className="text-left">
            <p className="text-[11px] font-medium text-[#527343]">
              Khai tiệc
            </p>
          </div>
        </div>

        {/* ================= ITEM 3 ================= */}
        <div className="relative mt-8 grid grid-cols-[1fr_24px_1fr] items-center gap-3">
          <div className="text-right">
            <p className="font-serif text-lg text-[#31591e]">
              18:45
            </p>
          </div>

          <div className="relative z-10 flex justify-center">
            <span className="h-3 w-3 rounded-full border-2 border-[#fffaf7] bg-[#31591e] shadow-sm" />
          </div>

          <div className="text-left">
            <p className="text-[11px] font-medium text-[#527343]">
              Rót rượu, cắt bánh
            </p>
          </div>
        </div>

        {/* ================= ITEM 4 ================= */}
        <div className="relative mt-8 grid grid-cols-[1fr_24px_1fr] items-center gap-3">
          <div className="text-right">
            <p className="font-serif text-lg text-[#31591e]">
              19:00
            </p>
          </div>

          <div className="relative z-10 flex justify-center">
            <span className="h-3 w-3 rounded-full border-2 border-[#fffaf7] bg-[#31591e] shadow-sm" />
          </div>

          <div className="text-left">
            <p className="text-[11px] font-medium text-[#527343]">
              Phục vụ món chính
            </p>
          </div>
        </div>

        {/* ================= ITEM 5 ================= */}
        <div className="relative mt-8 grid grid-cols-[1fr_24px_1fr] items-center gap-3">
          <div className="text-right">
            <p className="font-serif text-lg text-[#31591e]">
              21:00
            </p>
          </div>

          <div className="relative z-10 flex justify-center">
            <span className="h-3 w-3 rounded-full border-2 border-[#fffaf7] bg-[#31591e] shadow-sm" />
          </div>

          <div className="text-left">
            <p className="text-[11px] font-medium text-[#527343]">
              Kết thúc tiệc
            </p>
          </div>
        </div>

      </div>
    </div>

  </div>
</section>
        {/* ================= RSVP ================= */}
       <section className="relative bg-[#fffaf7]/90 px-6 py-20 my-10">
          <div className="justify-center flex  ">
            <div className="text-center">

              <p className="text-[10px] uppercase tracking-[0.3em] text-[#b08d57]">
                RSVP
              </p>

              <h2 className="mt-3 font-serif text-3xl text-[#31591e]">
                Bạn sẽ đến chứ?
              </h2>

              <p className="mx-auto mt-5 max-w-[300px] text-[13px] leading-7 text-gray-500">
                Hãy xác nhận sự tham dự để chúng mình
                có thể chuẩn bị chu đáo nhất.
              </p>

              <button
                className="
                mt-7
                rounded-full
                bg-[#31591e]
                px-8
                py-3
                font-serif
                text-sm
                text-white
                shadow-md
                transition
                duration-300
                hover:bg-[#254616]
                hover:shadow-lg
              "
              >
                XÁC NHẬN THAM DỰ
              </button>

            </div>
          </div>


        </section>


        {/* ================= FOOTER ================= */}
        <footer className="my-10 bg-[#102b05] px-6 py-12 text-center text-white">

          <p className="font-serif text-2xl">
            Trần Minh Quân
          </p>

          <p className="my-2 text-[#d6c99f]">
            &
          </p>

          <p className="font-serif text-2xl">
            Nguyễn Thu Hà
          </p>

          <p className="mt-5 text-[10px] tracking-[0.25em] text-white/60">
            25 · 12 · 2026
          </p>

          <p className="mt-6 text-[10px] text-white/40">
            Made with ❤️
          </p>

        </footer>

      </main>

    </div>
  );
}

export default Home;