import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import "./WeddingGuestbook.css";

const nameLimit = 60;
const messageLimit = 280;
const visibleWishCount = 5;
const feedLimit = 40;
const refreshInterval = 15000;
const toastInterval = 7500;

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeZone: "Asia/Ho_Chi_Minh",
});

function isWish(wish) {
  return typeof wish?.id === "string"
    && typeof wish.name === "string"
    && typeof wish.message === "string"
    && typeof wish.createdAt === "string"
    && Number.isFinite(Date.parse(wish.createdAt));
}

function WishToast({ wishes }) {
  const reduceMotion = useReducedMotion();
  const [position, setPosition] = useState(0);
  const canRotate = !reduceMotion && wishes.length > 0;

  useEffect(() => {
    if (!canRotate) return;

    const timer = window.setInterval(() => setPosition(value => value + 1), toastInterval);
    return () => window.clearInterval(timer);
  }, [canRotate]);

  if (!canRotate) return null;

  const wish = wishes[position % wishes.length];
  return (
    <div className="wedding-guestbook__toast" key={`${wish.id}-${position}`} aria-hidden="true">
      <p className="wedding-guestbook__toast-name">{wish.name}</p>
      <p className="wedding-guestbook__toast-message">{wish.message}</p>
    </div>
  );
}

function RecentWishList({ wishes }) {
  const listRef = useRef(null);
  const [hasLongWishes, setHasLongWishes] = useState(false);
  const hasOlderWishes = wishes.length > visibleWishCount;
  const canScroll = hasOlderWishes || hasLongWishes;

  useLayoutEffect(() => {
    const list = listRef.current;
    const newest = Array.from(list.children).slice(0, visibleWishCount);
    const heightObserver = new ResizeObserver(updateViewport);

    function updateViewport() {
      if (hasOlderWishes) {
        const lastVisible = newest.at(-1).getBoundingClientRect();
        const listTop = list.getBoundingClientRect().top;
        list.style.setProperty("--guestbook-visible-height", `${lastVisible.bottom - listTop + list.scrollTop}px`);
      } else {
        list.style.removeProperty("--guestbook-visible-height");
      }
      setHasLongWishes(!hasOlderWishes && list.scrollHeight > list.clientHeight + 1);
    }

    updateViewport();
    newest.forEach(wish => heightObserver.observe(wish, { box: "border-box" }));

    return () => heightObserver.disconnect();
  }, [hasOlderWishes, wishes]);

  return (
    <>
      {canScroll && (
        <p id="wedding-guestbook-scroll-hint" className="wedding-guestbook__info wedding-guestbook__scroll-hint">
          Cuộn để xem thêm lời chúc.
        </p>
      )}
      <ul
        ref={listRef}
        className="wedding-guestbook__list"
        tabIndex={canScroll ? 0 : undefined}
        aria-labelledby="wedding-guestbook-recent"
        aria-describedby={canScroll ? "wedding-guestbook-scroll-hint" : undefined}
      >
        {wishes.map(wish => (
          <li className="wedding-guestbook__wish" key={wish.id}>
            <header>
              <strong>{wish.name}</strong>
              <time dateTime={wish.createdAt}>{dateFormat.format(new Date(wish.createdAt))}</time>
            </header>
            <p>{wish.message}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function WeddingGuestbook() {
  const [wishes, setWishes] = useState(null);
  const [readFailed, setReadFailed] = useState(false);
  const [submit, setSubmit] = useState({ status: "idle", text: "" });
  const revision = useRef(0);
  const retryDraft = useRef(null);
  const pending = useRef(false);
  const isSaving = submit.status === "saving";

  useEffect(() => {
    let request;

    async function refresh() {
      if (document.hidden || request) return;

      const reading = new AbortController();
      const initialRevision = revision.current;
      request = reading;
      const timeout = window.setTimeout(() => reading.abort(), 10000);

      try {
        const response = await fetch("/api/wishes", {
          cache: "no-store",
          signal: reading.signal,
        });
        const data = await response.json();

        if (!response.ok || !Array.isArray(data?.wishes)) {
          throw new Error("Could not load wishes");
        }

        if (initialRevision === revision.current) {
          setWishes(data.wishes.filter(isWish).slice(0, feedLimit));
          setReadFailed(false);
        }
      } catch {
        if (request === reading) setReadFailed(true);
      } finally {
        window.clearTimeout(timeout);
        if (request === reading) request = null;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, refreshInterval);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      request?.abort();
      request = null;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  async function sendWish(event) {
    event.preventDefault();
    if (pending.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();

    if (!name || !message || name.length > nameLimit || message.length > messageLimit) {
      setSubmit({ status: "error", text: "Vui lòng nhập tên và lời chúc đúng độ dài." });
      return;
    }

    pending.current = true;
    setSubmit({ status: "saving", text: "Đang gửi lời chúc…" });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
      const previous = retryDraft.current;
      const id = previous?.name === name && previous.message === message
        ? previous.id
        : crypto.randomUUID();
      const draft = { id, name, message };
      retryDraft.current = draft;

      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(draft),
      });
      const data = await response.json();

      if (!response.ok || !isWish(data?.wish) || data.wish.id !== id) {
        setSubmit({
          status: "error",
          text: typeof data?.error === "string" ? data.error : "Chưa gửi được lời chúc. Bạn có thể thử lại.",
        });
        return;
      }

      revision.current += 1;
      setWishes(current => [data.wish, ...(current ?? []).filter(wish => wish.id !== id)].slice(0, feedLimit));
      setReadFailed(false);
      retryDraft.current = null;
      form.reset();
      setSubmit({ status: "success", text: "Lời chúc đã được gửi. Cảm ơn bạn!" });
    } catch {
      setSubmit({ status: "error", text: "Chưa gửi được lời chúc. Bạn có thể thử lại." });
    } finally {
      window.clearTimeout(timeout);
      pending.current = false;
    }
  }

  return (
    <section
      className="wedding-guestbook invitation-anchor"
      id="loi-chuc"
      tabIndex={-1}
      aria-labelledby="wedding-guestbook-title"
    >
      <h2 id="wedding-guestbook-title">Sổ lời chúc</h2>
      <div className="wedding-guestbook__layout">
        <form className="wedding-guestbook__form" onSubmit={sendWish} aria-describedby="wedding-guestbook-visibility">
          <label>
            Tên hoặc biệt danh
            <input name="name" type="text" autoComplete="nickname" maxLength={nameLimit} required readOnly={isSaving} />
          </label>
          <label>
            Lời chúc của bạn
            <textarea name="message" rows={4} maxLength={messageLimit} required readOnly={isSaving} />
          </label>
          <p id="wedding-guestbook-visibility" className="wedding-guestbook__info">
            Tên và lời chúc sẽ hiển thị công khai.
          </p>
          <button className="wedding-guestbook__submit" type="submit" disabled={isSaving}>
            Gửi lời chúc
          </button>
          <p className="wedding-guestbook__status" data-status={submit.status} role="status">
            {submit.text}
          </p>
        </form>

        <div className="wedding-guestbook__recent">
          <h3 id="wedding-guestbook-recent">Lời chúc gần đây</h3>
          {wishes?.length > 0 ? (
            <RecentWishList wishes={wishes} />
          ) : (
            <p className="wedding-guestbook__info">
              {wishes ? "Chưa có lời chúc nào." : readFailed ? "Chưa tải được lời chúc. Trang sẽ tự thử lại." : "Đang tải lời chúc…"}
            </p>
          )}
        </div>
      </div>
      <WishToast key={wishes?.[0]?.id} wishes={wishes ?? []} />
    </section>
  );
}
