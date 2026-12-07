import { useEffect, useState } from "react";
import { formatWeddingDate, getWeddingDate } from "../../data/weddingSettings";

const countdownUnits = ["Ngày", "Giờ", "Phút", "Giây"];
const weekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export function WeddingCountdown({ date, time }) {
  const [now, setNow] = useState(Date.now);
  const start = Date.parse(`${date}T${time}:00+07:00`);

  useEffect(() => {
    setNow(Date.now());
    if (Date.now() >= start) return;

    const interval = window.setInterval(() => {
      const tick = Date.now();
      setNow(tick);
      if (tick >= start) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [start]);

  const seconds = Math.max(0, Math.ceil((start - now) / 1000));
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];

  return (
    <section className="relative text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-[#775a34]">Save the date</p>
      <h2 className="mt-3 font-serif text-3xl text-[#31591e]">
        <time dateTime={date}>{formatWeddingDate(date, "numeric")}</time>
      </h2>
      <div className="mt-8 grid grid-cols-4 gap-2" aria-label="Thời gian còn lại đến tiệc cưới">
        {countdownUnits.map((label, index) => (
          <div key={label} className="rounded-lg border border-[#cbd9c4] bg-[#f6f8f2] px-2 py-4">
            <p className="font-serif text-2xl text-[#31591e]">{String(values[index]).padStart(2, "0")}</p>
            <p className="mt-1 text-sm uppercase tracking-wider text-[#526752]">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function WeddingCalendar({ date }) {
  const selected = getWeddingDate(date);
  const [monthOffset, setMonthOffset] = useState(0);
  const monthStart = new Date(Date.UTC(selected.getUTCFullYear(), selected.getUTCMonth() + monthOffset, 1));
  const month = monthStart.getUTCMonth();
  const year = monthStart.getUTCFullYear();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  return (
    <div className="mx-auto mt-7 w-full max-w-[330px] rounded-2xl border border-[#cbd9c4] bg-[#f6f8f2] p-4! text-center shadow-sm">
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
        <button type="button" aria-label="Tháng trước" onClick={() => setMonthOffset(offset => offset - 1)}
          className="grid size-11 place-items-center rounded-full text-[#527343] hover:bg-[#eef3ea] focus-visible:outline-2 focus-visible:outline-[#527343]">‹</button>
        <div className="grid gap-0.5" aria-live="polite">
          <p className="font-serif text-2xl text-[#31591e]">Tháng {month + 1}</p>
          <p className="text-sm uppercase tracking-[0.2em] text-[#4e664a]">{year}</p>
        </div>
        <button type="button" aria-label="Tháng sau" onClick={() => setMonthOffset(offset => offset + 1)}
          className="grid size-11 place-items-center rounded-full text-[#527343] hover:bg-[#eef3ea] focus-visible:outline-2 focus-visible:outline-[#527343]">›</button>
      </div>
      <div className="mt-5 grid grid-cols-7 text-sm uppercase text-[#4f6552]">
        {weekdays.map(day => <span key={day}>{day}</span>)}
      </div>
      <div className="mt-2 grid grid-cols-7 text-sm">
        {Array.from({ length: monthStart.getUTCDay() }, (_, index) => <span key={`empty-${index}`} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const isWeddingDay = monthOffset === 0 && day === selected.getUTCDate();
          return isWeddingDay ? (
            <time dateTime={date} key={day} className="grid h-8 place-items-center font-semibold text-white"
              aria-label={`Ngày tiệc cưới, ${formatWeddingDate(date, "full")}`}>
              <svg viewBox="0 0 32 32" preserveAspectRatio="xMidYMid meet"
                className="col-start-1 row-start-1 size-8 max-w-full text-[#ae253e]" fill="currentColor" aria-hidden="true">
                <path d="M16 28C15 27.4 3 19.5 3 11.5C3 7.4 5.9 5 9.3 5C12.3 5 14.6 6.6 16 9C17.4 6.6 19.7 5 22.7 5C26.1 5 29 7.4 29 11.5C29 19.5 17 27.4 16 28Z" />
              </svg>
              <span className="col-start-1 row-start-1 -translate-y-px">{day}</span>
            </time>
          ) : <span key={day} className="grid h-8 place-items-center">{day}</span>;
        })}
      </div>
    </div>
  );
}
