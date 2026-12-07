import { useEffect, useRef, useState } from "react";
import "./WeddingRsvp.css";

const nameLimit = 60;
const noteLimit = 280;
const guestLimit = 10;
const initialStatus = { type: "idle", text: "" };
const failureMessage = "Chưa gửi được xác nhận. Bạn có thể thử lại.";

export default function WeddingRsvp() {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const closeButton = useRef(null);
  const pendingRequest = useRef(null);
  const retryDraft = useRef(null);
  const [attendance, setAttendance] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const isSaving = status.type === "saving";
  const isComplete = status.type === "success";

  useEffect(() => () => {
    pendingRequest.current?.abort();
    pendingRequest.current = null;
  }, []);

  function openDialog() {
    dialog.current.showModal();
    window.dispatchEvent(new Event("invitation-dialog-change"));
  }

  function onClose() {
    pendingRequest.current?.abort();
    pendingRequest.current = null;
    setStatus(initialStatus);
    trigger.current.focus({ preventScroll: true });
    window.dispatchEvent(new Event("invitation-dialog-change"));
  }

  async function submitRsvp(event) {
    event.preventDefault();
    if (pendingRequest.current) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const note = String(fields.get("note") ?? "").trim();
    const answer = fields.get("attendance");
    const attending = answer === "yes";
    const guests = attending ? Number(fields.get("guests")) : 0;

    if (!name || name.length > nameLimit || note.length > noteLimit || (answer !== "yes" && answer !== "no")) {
      setStatus({ type: "error", text: "Vui lòng nhập tên và chọn bạn có tham dự hay không." });
      return;
    }
    if (attending && (!Number.isInteger(guests) || guests < 1 || guests > guestLimit)) {
      setStatus({ type: "error", text: `Chọn số người tham dự từ 1 đến ${guestLimit}.` });
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    pendingRequest.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    setStatus({ type: "saving", text: "Đang gửi xác nhận…" });

    try {
      const submission = { name, attending, guests, note };
      const key = JSON.stringify(submission);
      const id = retryDraft.current?.key === key ? retryDraft.current.id : crypto.randomUUID();
      retryDraft.current = { id, key };

      const session = await fetch("/api/rsvp", { cache: "no-store", signal });
      if (!session.ok || !(await session.json()).ready) throw new Error(failureMessage);

      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
        body: JSON.stringify({ id, ...submission }),
      });
      const data = await response.json();
      if (pendingRequest.current !== controller || !dialog.current?.open) return;

      if (!response.ok || data?.id !== id) {
        setStatus({ type: "error", text: typeof data?.error === "string" ? data.error : failureMessage });
        return;
      }

      retryDraft.current = null;
      form.reset();
      setAttendance("");
      setStatus({ type: "success", text: "Đã gửi xác nhận. Cảm ơn bạn đã phản hồi!" });
      closeButton.current.focus({ preventScroll: true });
    } catch {
      if (pendingRequest.current === controller && dialog.current?.open) {
        setStatus({ type: "error", text: failureMessage });
      }
    } finally {
      window.clearTimeout(timeout);
      if (pendingRequest.current === controller) pendingRequest.current = null;
    }
  }

  return (
    <section className="wedding-rsvp" aria-labelledby="wedding-rsvp-heading">
      <div className="wedding-rsvp__intro">
        <p className="text-sm uppercase tracking-[0.3em] text-[#775a34]">RSVP</p>
        <h2 id="wedding-rsvp-heading" className="font-serif text-3xl text-[#31591e]">Bạn sẽ đến chứ?</h2>
        <p className="wedding-rsvp__description text-base leading-7 text-[#48614f]">
          Hãy xác nhận sự tham dự để chúng mình có thể chuẩn bị chu đáo nhất.
        </p>
        <button ref={trigger} type="button" className="wedding-rsvp__button" onClick={openDialog}>
          Xác nhận tham dự
        </button>
      </div>

      <dialog
        id="wedding-rsvp-dialog"
        ref={dialog}
        className="wedding-rsvp__dialog"
        aria-labelledby="wedding-rsvp-dialog-title"
        onClose={onClose}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <div className="wedding-rsvp__panel">
          <h3 id="wedding-rsvp-dialog-title">Xác nhận tham dự</h3>
          <button ref={closeButton} className="wedding-rsvp__close" type="button" aria-label="Đóng" onClick={() => dialog.current.close()}>×</button>
          <form className="wedding-rsvp__form" onSubmit={submitRsvp}>
            {!isComplete && (
              <fieldset className="wedding-rsvp__fields" disabled={isSaving}>
                <label className="wedding-rsvp__field">
                  Tên của bạn
                  <input name="name" type="text" required maxLength={nameLimit} autoComplete="name" />
                </label>
                <fieldset className="wedding-rsvp__selection">
                  <legend>Bạn có tham dự không?</legend>
                  <div className="wedding-rsvp__choices">
                    <label>
                      <input type="radio" name="attendance" value="yes" required checked={attendance === "yes"} onChange={event => setAttendance(event.target.value)} />
                      Có, mình sẽ đến
                    </label>
                    <label>
                      <input type="radio" name="attendance" value="no" required checked={attendance === "no"} onChange={event => setAttendance(event.target.value)} />
                      Mình không thể đến
                    </label>
                  </div>
                </fieldset>
                {attendance === "yes" && (
                  <label className="wedding-rsvp__field">
                    Số người tham dự, kể cả bạn
                    <input name="guests" type="number" min={1} max={guestLimit} step={1} defaultValue={1} required inputMode="numeric" />
                  </label>
                )}
                <label className="wedding-rsvp__field">
                  Ghi chú (không bắt buộc)
                  <textarea name="note" rows={3} maxLength={noteLimit} />
                </label>
                <button type="submit" className="wedding-rsvp__button" disabled={isSaving}>Gửi xác nhận</button>
              </fieldset>
            )}
            <p className="wedding-rsvp__status" data-status={status.type} role="status">{status.text}</p>
          </form>
        </div>
      </dialog>
    </section>
  );
}
