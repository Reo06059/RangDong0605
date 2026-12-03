import Hero from "../components/home/Hero";
import WeddingHero from "../components/home/WeddingHero";
import WeddingGifts from "../components/home/WeddingGifts";
import WeddingAlbum from "../components/home/WeddingAlbum";
import WeddingGuestbook from "../components/home/WeddingGuestbook";
import HeartRain from "../components/common/HeartRain";
import { WeddingCalendar, WeddingCountdown } from "../components/home/WeddingDate";
import { formatWeddingDate, getWeddingMap } from "../data/weddingSettings";
import "../components/home/InvitationLinks.css";

function FamilyDetails({ family = {} }) {
  const { father, mother, address } = family;
  if (!father && !mother && !address) return null;

  return (
    <div className="text-center">
      {(father || mother) && (
        <p className="mb-2 font-serif text-sm italic text-[#566851]">
          {father && mother ? "Ông Bà" : father ? "Ông" : "Bà"}
        </p>
      )}
      {father && <p className="text-sm font-semibold text-[#3a2f2a]">{father}</p>}
      {mother && <p className="text-sm font-semibold text-[#3a2f2a]">{mother}</p>}
      {address && (
        <p className="mx-auto mt-2 max-w-[150px] text-sm leading-5 text-[#526752]">{address}</p>
      )}
    </div>
  );
}

function Home({ settings, mapQuery, animateReveal }) {
  const {
    groomName, brideName, groomFamily, brideFamily, groomRole, brideRole,
    ceremonyTitle, ceremonyNote, ceremonyDate, ceremonyTime, albumPhotos,
    weddingDate, weddingTime, venueName, venueAddress, timeline,
  } = settings;
  const { embedUrl, directionsUrl } = getWeddingMap(settings, mapQuery);

  return (
    <main className="invitation-page relative min-h-screen w-full overflow-x-hidden">
      <WeddingHero settings={settings} animateReveal={animateReveal} />
      <div className="pointer-events-none fixed inset-0 z-30" aria-hidden="true">
        <HeartRain count={14} />
      </div>

      <section
        id="noi-dung-thiep"
        tabIndex={-1}
        className="invitation-entry"
        aria-labelledby="invitation-heading"
      >
        <div id="loi-moi" className="invitation-entry__text invitation-anchor" tabIndex={-1}>
          <p className="invitation-entry__eyebrow">Trân trọng kính mời</p>
          <h2 id="invitation-heading">Bạn đến chung vui cùng chúng tôi</h2>
          <p className="invitation-entry__message">
            Sau một hành trình yêu thương, chúng tôi quyết định
            cùng nhau bước sang một chương mới của cuộc đời.
          </p>
          <p className="invitation-entry__message">
            Sự hiện diện của bạn là niềm vui và là lời chúc phúc
            ý nghĩa nhất dành cho chúng tôi.
          </p>
        </div>

        <Hero settings={settings} />

        <nav className="invitation-nav" aria-label="Đi tới nội dung thiệp">
          <a className="invitation-nav__link" href="#loi-moi">Lời mời</a>
          <a className="invitation-nav__link" href="#dia-diem">Địa điểm</a>
          <a className="invitation-nav__link" href="#loi-chuc">Gửi lời chúc</a>
          <a className="invitation-nav__link" href="#mung-cuoi">Mừng cưới</a>
        </nav>
      </section>

      <div className="invitation-content mx-auto w-full max-w-[1020px]">

        <WeddingCountdown date={weddingDate} time={weddingTime} />

        {/* ================= STORY ================= */}
        <section className="relative">
          <div className="justify-center flex ">
            <div className="mx-auto max-w-[450px] text-center">

              <p className="text-sm uppercase tracking-[0.3em] text-[#775a34]">
                Our Story
              </p>

              <h2 className="mt-3 font-serif text-3xl text-[#31591e]">
                Chuyện tình của chúng mình
              </h2>

              <div className="mx-auto mt-4 h-px w-12 bg-[#b08d57]" />

              <p className="mt-6 text-base leading-7 text-[#46604c]">
                Từ một cuộc gặp gỡ tình cờ, chúng mình đã cùng nhau
                trải qua những ngày vui, những ngày khó khăn và những
                khoảnh khắc đáng nhớ.
              </p>

              <p className="mt-4 text-base leading-7 text-[#46604c]">
                Và rồi chúng mình nhận ra rằng người mình muốn đồng hành
                trong những năm tháng tiếp theo chính là người đang ở bên cạnh.
              </p>

            </div>
          </div>
        </section>


        <section className="relative" aria-labelledby="ceremony-heading">
          <div className="mx-auto max-w-[370px] text-center">
            <p id="ceremony-heading" className="mt-2 text-sm font-medium uppercase tracking-[0.25em] text-[#566851]">
              Thông tin lễ cưới
            </p>

            <div className="mx-auto mt-2 h-px w-10 bg-[#b08d57]" />

            <div className="mt-5 grid auto-cols-fr grid-flow-col gap-5 empty:hidden">
              <FamilyDetails family={groomFamily} />
              <FamilyDetails family={brideFamily} />
            </div>

            <div className="mt-10">
              <p className="text-sm uppercase tracking-[0.3em] text-[#775a34]">Trân trọng báo tin</p>
              <p className="mt-1 text-sm uppercase tracking-[0.18em] text-[#775a34]">
                Lễ thành hôn của con chúng tôi
              </p>

              <h3 className="mt-5 font-serif text-3xl text-[#31591e]">{groomName}</h3>
              {groomRole && <p className="mt-1 text-sm italic text-[#526752]">{groomRole}</p>}

              <p className="my-3 text-xl text-[#775a34]">&amp;</p>

              <h3 className="font-serif text-3xl text-[#31591e]">{brideName}</h3>
              {brideRole && <p className="mt-1 text-sm italic text-[#526752]">{brideRole}</p>}

              <div className="mt-9">
                {ceremonyTitle && (
                  <p className="mx-3 text-sm uppercase tracking-[0.18em] text-[#775a34]">{ceremonyTitle}</p>
                )}
                <p className="mt-3 font-serif text-3xl text-[#31591e]">
                  <time dateTime={ceremonyTime}>{ceremonyTime}</time>
                </p>
                <p className="mt-3 text-sm uppercase tracking-[0.14em] text-[#3a2f2a]">
                  <time dateTime={ceremonyDate}>{formatWeddingDate(ceremonyDate, "full")}</time>
                </p>
                {ceremonyNote && <p className="mt-2 text-sm text-[#526752]">{ceremonyNote}</p>}
              </div>
            </div>
          </div>
        </section>

        <WeddingAlbum photos={albumPhotos} />

        <section className="relative">
          <div className="mx-auto max-w-[420px] text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-[#527343]">Wedding Reception</p>
            <h2 className="mt-3 font-serif text-4xl font-medium tracking-wide text-[#31591e]">Thông tin tiệc cưới</h2>
            <div className="mx-auto mt-4 h-px w-12 bg-[#527343]" />

            <div className="mt-10">
              <p className="text-sm uppercase tracking-[0.25em] text-[#4e664a]">Thời gian</p>
              <p className="mt-3 font-serif text-5xl font-medium text-[#31591e]">
                <time dateTime={weddingTime}>{weddingTime}</time>
              </p>
              <p className="mt-2 text-sm uppercase tracking-[0.14em] text-[#527343]">
                <time dateTime={weddingDate}>{formatWeddingDate(weddingDate, "full")}</time>
              </p>
            </div>

            <div className="mt-8">
              <p className="text-sm uppercase tracking-[0.25em] text-[#4e664a]">Địa điểm</p>
              <h3 className="mt-3 font-serif text-2xl text-[#31591e]">{venueName}</h3>
              <p className="mx-auto mt-2 max-w-[300px] text-sm leading-6 text-[#4e664a]">{venueAddress}</p>
            </div>

            <WeddingCalendar key={weddingDate} date={weddingDate} />
          </div>
        </section>

        <section id="dia-diem" tabIndex={-1} className="invitation-anchor relative">
          <div className="mx-auto max-w-[550px] text-center">
            <p className="text-sm uppercase tracking-[0.28em] text-[#4e664a]">Wedding Venue</p>
            <h2 className="mt-3 font-serif text-3xl font-medium text-[#31591e]">TIỆC CƯỚI SẼ TỔ CHỨC TẠI</h2>
            <p className="mt-2 text-sm leading-5 text-[#4e664a]">{venueName}, {venueAddress}</p>

            <div className="mx-auto mt-7 w-full max-w-[550px] overflow-hidden rounded-xl border border-[#e2e7dc] bg-white shadow-sm">
              <iframe
                title="Bản đồ địa điểm tiệc cưới"
                src={embedUrl}
                className="block h-[400px] w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="invitation-link invitation-link--primary">
              Xem bản đồ
            </a>

            {timeline.length > 0 && (
              <div className="mt-16">
                <p className="text-sm uppercase tracking-[0.28em] text-[#4e664a]">Wedding Timeline</p>
                <h2 className="mt-3 font-serif text-3xl font-medium text-[#31591e]">LỊCH TRÌNH NGÀY CƯỚI</h2>
                <div className="mx-auto mt-4 h-px w-10 bg-[#527343]" />
                <ol className="relative mx-auto mt-10 flex max-w-[320px] flex-col gap-8">
                  {timeline.length > 1 && (
                    <li aria-hidden="true" className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-[#aebca1]" />
                  )}
                  {timeline.map(({ time, label }, index) => (
                    <li key={`${time}-${index}`} className="relative grid grid-cols-[1fr_24px_1fr] items-center gap-3">
                      <time dateTime={time} className="text-right font-serif text-lg text-[#31591e]">{time}</time>
                      <span aria-hidden="true" className="relative z-10 mx-auto h-3 w-3 rounded-full border-2 border-[#edf2e7] bg-[#31591e] shadow-sm" />
                      <span className="text-left text-sm font-medium text-[#527343]">{label}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* ================= RSVP ================= */}
       <section className="relative">
          <div className="justify-center flex  ">
            <div className="text-center">

              <p className="text-sm uppercase tracking-[0.3em] text-[#775a34]">
                RSVP
              </p>

              <h2 className="mt-3 font-serif text-3xl text-[#31591e]">
                Bạn sẽ đến chứ?
              </h2>

              <p className="mx-auto mt-5 max-w-[300px] text-base leading-7 text-[#48614f]">
                Hãy xác nhận sự tham dự để chúng mình
                có thể chuẩn bị chu đáo nhất.
              </p>

              <button
                className="
                mt-7
                rounded-full
                bg-[#31591e]
                px-6!
                py-3!
                font-semibold
                text-base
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


        <WeddingGuestbook />

        <WeddingGifts />

        {/* ================= FOOTER ================= */}
        <footer className="bg-[#172e25] px-6! pt-10! pb-20! text-center text-white sm:pb-10!">

          <p className="font-serif text-2xl">
            {groomName}
          </p>

          <p className="my-2 text-[#d6c99f]">
            &
          </p>

          <p className="font-serif text-2xl">
            {brideName}
          </p>

          <p className="mt-5 text-sm tracking-[0.25em] text-white/80">
            <time dateTime={weddingDate}>{formatWeddingDate(weddingDate, "numeric")}</time>
          </p>

          <p className="mt-6 text-sm text-white/75">
            Made with ❤️
          </p>

          <a href="/quan-tri" className="mt-4 inline-block text-sm text-white/75 underline-offset-4 hover:underline">
            Quản trị thiệp
          </a>

        </footer>

      </div>

    </main>
  );
}

export default Home;
