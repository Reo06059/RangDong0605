import { useEffect, useId, useRef, useState } from "react";
import { FiCalendar, FiCamera, FiClock, FiDownload, FiGift, FiImage, FiMapPin, FiMusic, FiPlus, FiTrash2, FiUsers } from "react-icons/fi";

import bridePortrait from "../assets/bride-portrait.webp";
import groomPortrait from "../assets/groom-portrait.webp";
import weddingGifts from "../data/weddingGifts";
import {
  albumPhotoLimit,
  defaultWeddingSettings,
  getAlbumImageUrl,
  getPortraitImageUrl,
  getYoutubeVideoId,
  normalizeWeddingSettings,
  withWeddingDefaults,
} from "../data/weddingSettings";
import "./WeddingAdmin.css";

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

async function readJson(url, options) {
  const response = await fetch(url, { cache: "no-store", ...options });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "Không thể kết nối. Vui lòng thử lại.");
  }
  return data;
}

function Field({ label, help, id: providedId, ...inputProps }) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <div className="wedding-admin__field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-describedby={help ? `${id}-help` : undefined} {...inputProps} />
      {help && <small id={`${id}-help`}>{help}</small>}
    </div>
  );
}

function PanelHeading({ icon: Icon, children }) {
  return (
    <legend className="wedding-admin__legend">
      <span><Icon aria-hidden="true" />{children}</span>
    </legend>
  );
}

function PortraitFields({ role, name, photo, fallback, nameProps, photoProps }) {
  const [failedUrl, setFailedUrl] = useState("");
  const preview = getPortraitImageUrl(photo);
  const failed = preview && failedUrl === preview;

  return (
    <div className="wedding-admin__portrait">
      <div className="wedding-admin__portrait-preview">
        <img
          src={!failed && preview ? preview : fallback}
          alt=""
          referrerPolicy="no-referrer"
          onLoad={() => {
            if (!failed && preview) setFailedUrl("");
          }}
          onError={() => {
            if (!failed && preview) setFailedUrl(preview);
          }}
        />
        <div>
          <h3>{role}</h3>
          <p>{name.trim() || role}</p>
        </div>
      </div>
      <Field label={`Tên ${role.toLowerCase()}`} autoComplete="off" maxLength={65} required {...nameProps} />
      <Field
        label="Link ảnh Google Drive"
        type="url"
        inputMode="url"
        autoComplete="off"
        maxLength={1000}
        placeholder="https://drive.google.com/file/d/…"
        {...photoProps}
      />
      {failed && (
        <p className="wedding-admin__status" data-status="error">
          Chưa xem được ảnh. Hãy kiểm tra quyền chia sẻ tệp trên Google Drive.
        </p>
      )}
    </div>
  );
}

function FamilyFields({ id, title, father, mother, address, role }) {
  return (
    <div className="wedding-admin__details" role="group" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      <Field label="Tên bố" maxLength={65} {...father} />
      <Field label="Tên mẹ" maxLength={65} {...mother} />
      <Field label="Địa chỉ gia đình" maxLength={200} {...address} />
      <Field label="Danh xưng trên thiệp" maxLength={65} {...role} />
    </div>
  );
}

function ImageLinkField({ value, onChange, fallback, ...fieldProps }) {
  const [failedUrl, setFailedUrl] = useState("");
  const preview = getAlbumImageUrl(value);
  const failed = preview && failedUrl === preview;
  const image = (!failed && preview) || fallback;
  const previewClass = fallback ? " wedding-admin__image-preview--qr" : "";

  return (
    <>
      <div className="wedding-admin__image-field">
        <div className={`wedding-admin__image-preview${previewClass}`} aria-hidden="true">
          {image ? (
            <img
              key={image}
              src={image}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={preview && !failed ? () => setFailedUrl(preview) : undefined}
            />
          ) : <FiImage />}
        </div>
        <Field
          type="url"
          inputMode="url"
          autoComplete="off"
          maxLength={1500}
          placeholder="https://drive.google.com/file/d/…"
          value={value}
          onChange={event => {
            setFailedUrl("");
            onChange(event);
          }}
          {...fieldProps}
        />
      </div>
      {failed && (
        <p className="wedding-admin__status wedding-admin__image-error" data-status="error">
          Chưa xem được ảnh này. Hãy kiểm tra đường dẫn và quyền xem.
        </p>
      )}
    </>
  );
}

function AlbumPhoto({ photo, index, isLast, onChange, onMove, onRemove }) {
  const position = index + 1;

  return (
    <li className="wedding-admin__details">
      <ImageLinkField
        id={`album-url-${photo.key}`}
        label={`Đường dẫn ảnh ${position}`}
        value={photo.url}
        onChange={event => onChange(photo.key, event.target.value)}
        required
      />
      <div className="wedding-admin__album-controls">
        <button className="wedding-admin__button" type="button" disabled={index === 0} onClick={() => onMove(photo.key, -1)} aria-label={`Đưa ảnh ${position} lên`}>
          Lên
        </button>
        <button className="wedding-admin__button" type="button" disabled={isLast} onClick={() => onMove(photo.key, 1)} aria-label={`Đưa ảnh ${position} xuống`}>
          Xuống
        </button>
        <button className="wedding-admin__button wedding-admin__button--danger" type="button" onClick={() => onRemove(photo.key)} aria-label={`Bỏ ảnh ${position} khỏi album`}>
          <FiTrash2 aria-hidden="true" /> Bỏ ảnh
        </button>
      </div>
    </li>
  );
}

function createDraft(settings) {
  const complete = withWeddingDefaults(settings);
  return {
    ...complete,
    timeline: complete.timeline.map((step, index) => ({ ...step, key: index })),
    albumPhotos: complete.albumPhotos.map((url, index) => ({ url, key: index })),
  };
}

function SettingsForm({ initialSettings }) {
  const [draft, setDraft] = useState(() => createDraft(initialSettings));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });
  const nextStepKey = useRef(initialSettings.timeline.length);
  const nextPhotoKey = useRef(draft.albumPhotos.length);
  const youtubeVideoId = getYoutubeVideoId(draft.musicYoutube);

  function clearStatus() {
    if (status.text) setStatus({ type: "", text: "" });
  }

  function field(key) {
    return {
      id: `settings-${key}`,
      value: draft[key],
      onChange: event => {
        const value = event.target.value;
        setDraft(current => {
          const next = { ...current, [key]: value };
          if (key === "ceremonyDate" && value && value !== defaultWeddingSettings.ceremonyDate
            && current.ceremonyNote === defaultWeddingSettings.ceremonyNote) {
            next.ceremonyNote = "";
          }
          return next;
        });
      },
    };
  }

  function familyField(family, key) {
    return {
      value: draft[family][key],
      onChange: event => {
        const value = event.target.value;
        setDraft(current => ({ ...current, [family]: { ...current[family], [key]: value } }));
      },
    };
  }

  function editStep(key, fieldName, value) {
    setDraft(current => ({
      ...current,
      timeline: current.timeline.map(step => step.key === key ? { ...step, [fieldName]: value } : step),
    }));
  }

  function addStep() {
    clearStatus();
    const key = nextStepKey.current++;
    setDraft(current => ({
      ...current,
      timeline: [...current.timeline, { key, time: "", label: "" }],
    }));
    requestAnimationFrame(() => document.getElementById(`timeline-time-${key}`)?.focus());
  }

  function removeStep(key) {
    clearStatus();
    setDraft(current => ({
      ...current,
      timeline: current.timeline.filter(step => step.key !== key),
    }));
  }

  function addPhoto() {
    clearStatus();
    const key = nextPhotoKey.current++;
    setDraft(current => ({ ...current, albumPhotos: [...current.albumPhotos, { key, url: "" }] }));
    requestAnimationFrame(() => document.getElementById(`album-url-${key}`)?.focus());
  }

  function editPhoto(key, url) {
    setDraft(current => ({
      ...current,
      albumPhotos: current.albumPhotos.map(photo => photo.key === key ? { ...photo, url } : photo),
    }));
  }

  function movePhoto(key, direction) {
    clearStatus();
    setDraft(current => {
      const photos = [...current.albumPhotos];
      const index = photos.findIndex(photo => photo.key === key);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= photos.length) return current;
      [photos[index], photos[target]] = [photos[target], photos[index]];
      return { ...current, albumPhotos: photos };
    });
  }

  function removePhoto(key) {
    clearStatus();
    setDraft(current => ({ ...current, albumPhotos: current.albumPhotos.filter(photo => photo.key !== key) }));
  }

  async function save(event) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setStatus({ type: "", text: "Đang lưu…" });
    try {
      const settings = normalizeWeddingSettings({
        ...draft,
        timeline: draft.timeline.map(({ time, label }) => ({ time, label })),
        albumPhotos: draft.albumPhotos.map(({ url }) => url),
      });
      const data = await readJson("/api/admin/wedding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const saved = createDraft(data.settings);
      nextStepKey.current = saved.timeline.length;
      nextPhotoKey.current = saved.albumPhotos.length;
      setDraft(saved);
      setStatus({ type: "success", text: "Đã cập nhật thông tin trên thiệp." });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="wedding-admin__form" onChange={clearStatus} onSubmit={save}>
      <h2 id="thong-tin-thiep">Thông tin thiệp</h2>
      <fieldset className="wedding-admin__panel" disabled={saving}>
        <PanelHeading icon={FiCamera}>Tên và ảnh</PanelHeading>
        <p className="wedding-admin__hint">
          Trong Google Drive, mở phần <strong>Chia sẻ</strong> của tệp ảnh và chọn <strong>Bất kỳ ai có đường liên kết</strong> với quyền xem. Để trống link nếu dùng ảnh mặc định.
        </p>
        <div className="wedding-admin__pair">
          <PortraitFields
            role="Chú rể"
            name={draft.groomName}
            photo={draft.groomPhoto}
            fallback={groomPortrait}
            nameProps={field("groomName")}
            photoProps={field("groomPhoto")}
          />
          <PortraitFields
            role="Cô dâu"
            name={draft.brideName}
            photo={draft.bridePhoto}
            fallback={bridePortrait}
            nameProps={field("brideName")}
            photoProps={field("bridePhoto")}
          />
        </div>
      </fieldset>

      <fieldset id="thong-tin-le-cuoi" className="wedding-admin__panel" disabled={saving}>
        <PanelHeading icon={FiUsers}>Thông tin lễ cưới</PanelHeading>
        <div className="wedding-admin__pair wedding-admin__families">
          <FamilyFields
            id="nha-trai"
            title="Nhà trai"
            father={familyField("groomFamily", "father")}
            mother={familyField("groomFamily", "mother")}
            address={familyField("groomFamily", "address")}
            role={field("groomRole")}
          />
          <FamilyFields
            id="nha-gai"
            title="Nhà gái"
            father={familyField("brideFamily", "father")}
            mother={familyField("brideFamily", "mother")}
            address={familyField("brideFamily", "address")}
            role={field("brideRole")}
          />
        </div>
        <Field label="Dòng địa điểm làm lễ" maxLength={160} placeholder="Ví dụ: Lễ thành hôn được cử hành tại tư gia" {...field("ceremonyTitle")} />
        <div className="wedding-admin__date-row">
          <Field label="Ngày thành hôn" type="date" min="1900-01-01" max="2199-12-31" required {...field("ceremonyDate")} />
          <Field label="Giờ thành hôn" type="time" required {...field("ceremonyTime")} />
        </div>
        <Field label="Ghi chú ngày âm lịch (tùy chọn)" maxLength={160} {...field("ceremonyNote")} />
      </fieldset>

      <div className="wedding-admin__pair">
        <fieldset className="wedding-admin__panel" disabled={saving}>
          <PanelHeading icon={FiCalendar}>Ngày giờ đãi tiệc</PanelHeading>
          <div className="wedding-admin__date-row">
            <Field label="Ngày đãi tiệc" type="date" min="1900-01-01" max="2199-12-31" required {...field("weddingDate")} />
            <Field label="Giờ đãi tiệc" type="time" required {...field("weddingTime")} />
          </div>
          <p className="wedding-admin__hint">Thời gian trên thiệp dùng giờ Việt Nam.</p>
        </fieldset>

        <fieldset className="wedding-admin__panel" disabled={saving}>
          <PanelHeading icon={FiMapPin}>Địa điểm tiệc</PanelHeading>
          <Field label="Tên địa điểm" maxLength={120} required {...field("venueName")} />
          <Field label="Địa chỉ" maxLength={200} required {...field("venueAddress")} />
          <Field
            label="Ghim Google Maps"
            help="Dán link chia sẻ Google Maps hoặc nhập tọa độ. Để trống để ghim theo địa chỉ."
            maxLength={2048}
            placeholder="https://maps.app.goo.gl/… hoặc 21.0122,105.8011"
            {...field("mapPin")}
          />
        </fieldset>
      </div>

      <fieldset id="album-anh" className="wedding-admin__panel" disabled={saving}>
        <PanelHeading icon={FiImage}>Album ảnh</PanelHeading>
        <p className="wedding-admin__hint">
          Dán link chia sẻ Google Drive có quyền xem hoặc link trực tiếp của từng ảnh. Ảnh trên thiệp hiển thị theo thứ tự trong danh sách.
        </p>
        {draft.albumPhotos.length > 0 && (
          <ol className="wedding-admin__pair wedding-admin__album">
            {draft.albumPhotos.map((photo, index) => (
              <AlbumPhoto
                key={photo.key}
                photo={photo}
                index={index}
                isLast={index === draft.albumPhotos.length - 1}
                onChange={editPhoto}
                onMove={movePhoto}
                onRemove={removePhoto}
              />
            ))}
          </ol>
        )}
        <button className="wedding-admin__button" type="button" onClick={addPhoto} disabled={draft.albumPhotos.length >= albumPhotoLimit}>
          <FiPlus aria-hidden="true" /> Thêm ảnh
        </button>
      </fieldset>

      <fieldset className="wedding-admin__panel" disabled={saving}>
        <PanelHeading icon={FiClock}>Lịch trình đám cưới</PanelHeading>
        <div className="wedding-admin__entries">
          {draft.timeline.map((step, index) => (
            <div className="wedding-admin__step" key={step.key}>
              <Field
                label={`Giờ mục ${index + 1}`}
                id={`timeline-time-${step.key}`}
                type="time"
                value={step.time}
                onChange={event => editStep(step.key, "time", event.target.value)}
                required
              />
              <Field
                label={`Hoạt động ${index + 1}`}
                value={step.label}
                onChange={event => editStep(step.key, "label", event.target.value)}
                placeholder="Ví dụ: Đón khách"
                maxLength={80}
                required
              />
              <button
                className="wedding-admin__button wedding-admin__button--danger"
                type="button"
                onClick={() => removeStep(step.key)}
                aria-label={`Bỏ mục lịch trình ${index + 1}`}
              >
                <FiTrash2 aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
        <button className="wedding-admin__button" type="button" onClick={addStep} disabled={draft.timeline.length >= 12}>
          <FiPlus aria-hidden="true" /> Thêm mục
        </button>
      </fieldset>

      <div className="wedding-admin__pair">
        <fieldset id="ma-qr-mung-cuoi" className="wedding-admin__panel" disabled={saving}>
          <PanelHeading icon={FiGift}>Mã QR mừng cưới</PanelHeading>
          <p className="wedding-admin__hint">
            Dán link ảnh HTTPS hoặc link Google Drive đã cấp quyền xem. Để trống để dùng ảnh QR minh họa.
          </p>
          <div className="wedding-admin__qr-fields">
            {weddingGifts.map(({ side, label, qrImage }) => (
              <div key={side}>
                <ImageLinkField
                  label={`Link ảnh QR ${label.toLowerCase()}`}
                  fallback={qrImage}
                  {...field(side === "groom" ? "groomQr" : "brideQr")}
                />
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset id="nhac-nen" className="wedding-admin__panel" disabled={saving}>
          <PanelHeading icon={FiMusic}>Nhạc nền</PanelHeading>
          <Field
            label="Link tệp nhạc Google Drive"
            help="Dán link chia sẻ tệp âm thanh, ví dụ MP3 hoặc M4A. Cấp quyền xem cho “Bất kỳ ai có đường liên kết”. Để trống để dùng bản nhạc gốc của thiệp."
            type="url"
            inputMode="url"
            autoComplete="off"
            maxLength={2048}
            placeholder="https://drive.google.com/file/d/…"
            {...field("musicDrive")}
          />
          <Field
            label="Link YouTube tham khảo (tùy chọn)"
            help="Lưu link để mở trực tiếp trên YouTube khi cần."
            type="url"
            inputMode="url"
            autoComplete="off"
            maxLength={2048}
            placeholder="https://youtu.be/…"
            {...field("musicYoutube")}
          />
          {youtubeVideoId && (
            <a
              className="wedding-admin__button"
              href={`https://www.youtube.com/watch?v=${youtubeVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Mở trên YouTube
            </a>
          )}
        </fieldset>
      </div>

      <div className="wedding-admin__actions">
        <button className="wedding-admin__button wedding-admin__button--primary" type="submit" disabled={saving}>
          Lưu thay đổi
        </button>
        <p className="wedding-admin__status" role="status" data-status={status.type}>{status.text}</p>
      </div>
    </form>
  );
}

function AdminSettings() {
  const [initialSettings, setInitialSettings] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    readJson("/api/wedding", { signal: controller.signal })
      .then(data => setInitialSettings(data.settings ?? defaultWeddingSettings))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  if (initialSettings) return <SettingsForm initialSettings={initialSettings} />;
  return (
    <section className="wedding-admin__card" aria-labelledby="thong-tin-thiep">
      <h2 id="thong-tin-thiep">Thông tin thiệp</h2>
      <p role="status">{failed ? "Chưa tải được thông tin thiệp." : "Đang tải thông tin thiệp…"}</p>
      {failed && (
        <button
          className="wedding-admin__button"
          type="button"
          onClick={() => { setFailed(false); setAttempt(current => current + 1); }}
        >
          Thử lại
        </button>
      )}
    </section>
  );
}

function AdminWishes() {
  const [wishes, setWishes] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [status, setStatus] = useState({ type: "", text: "" });
  const heading = useRef(null);

  async function load(before, signal) {
    setLoading(true);
    setStatus({ type: "", text: "Đang tải lời chúc…" });
    try {
      const query = before ? `?before=${encodeURIComponent(before)}` : "";
      const data = await readJson(`/api/admin/wishes${query}`, { signal });
      setWishes(current => before ? [...(current ?? []), ...data.wishes] : data.wishes);
      setCursor(data.nextCursor);
      setStatus({ type: "", text: "" });
    } catch (error) {
      if (!signal?.aborted) setStatus({ type: "error", text: error.message });
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void load(null, controller.signal);
    return () => controller.abort();
  }, []);

  async function deleteWish(wish) {
    if (deleting || !window.confirm(`Xóa lời chúc của ${wish.name}?`)) return;

    setDeleting(wish.id);
    setStatus({ type: "", text: "Đang xóa lời chúc…" });
    try {
      await readJson(`/api/admin/wishes/${encodeURIComponent(wish.id)}`, { method: "DELETE" });
      setWishes(current => current.filter(item => item.id !== wish.id));
      setStatus({ type: "success", text: "Đã xóa lời chúc." });
      heading.current?.focus({ preventScroll: true });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setDeleting(null);
    }
  }

  return (
    <section className="wedding-admin__card" aria-labelledby="quan-ly-loi-chuc">
      <h2 id="quan-ly-loi-chuc" ref={heading} tabIndex={-1}>Sổ lời chúc</h2>
      {wishes?.length === 0 && !cursor && <p>Chưa có lời chúc nào.</p>}
      {wishes?.length > 0 && (
        <ul className="wedding-admin__wishes">
          {wishes.map(wish => (
            <li key={wish.id}>
              <div className="wedding-admin__wish">
                <strong>{wish.name}</strong>
                <time dateTime={wish.createdAt}>{dateFormat.format(new Date(wish.createdAt))}</time>
                <p>{wish.message}</p>
              </div>
              <button
                className="wedding-admin__button wedding-admin__button--danger"
                type="button"
                aria-label={`Xóa lời chúc của ${wish.name}`}
                disabled={Boolean(deleting) || loading}
                onClick={() => void deleteWish(wish)}
              >
                <FiTrash2 aria-hidden="true" /> Xóa
              </button>
            </li>
          ))}
        </ul>
      )}
      {cursor && (
        <button className="wedding-admin__button" type="button" disabled={loading || Boolean(deleting)} onClick={() => void load(cursor)}>
          Xem lời chúc cũ hơn
        </button>
      )}
      {!wishes && status.type === "error" && (
        <button className="wedding-admin__button" type="button" disabled={loading} onClick={() => void load(null)}>
          Thử lại
        </button>
      )}
      <p className="wedding-admin__status" role="status" data-status={status.type}>{status.text}</p>
    </section>
  );
}

function AdminRsvps() {
  const [responses, setResponses] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [request, setRequest] = useState({ before: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load(before) {
    setLoading(true);
    setError("");
    setRequest({ before });
  }

  useEffect(() => {
    const controller = new AbortController();
    const { before } = request;
    const query = before ? `?before=${encodeURIComponent(before)}` : "";

    readJson(`/api/admin/rsvps${query}`, { signal: controller.signal })
      .then(data => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(data.responses)) throw new Error("Chưa đọc được danh sách xác nhận tham dự.");
        setResponses(current => before ? [...(current ?? []), ...data.responses] : data.responses);
        setCursor(data.nextCursor);
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [request]);

  return (
    <section className="wedding-admin__card" aria-labelledby="quan-ly-tham-du">
      <header className="wedding-admin__rsvp-header">
        <h2 id="quan-ly-tham-du">Xác nhận tham dự</h2>
        <a className="wedding-admin__button" href="/api/admin/rsvps/export.xlsx" download="xac-nhan-tham-du.xlsx">
          <FiDownload aria-hidden="true" /> Tải Excel
        </a>
      </header>
      {responses?.length === 0 && <p role="status">Chưa có phản hồi tham dự.</p>}
      {responses?.length > 0 && (
        <>
          <p className="wedding-admin__hint">Số khách đã gồm người xác nhận.</p>
          <ul className="wedding-admin__rsvps">
            {responses.map(response => (
              <li key={response.id}>
                <header>
                  <strong>{response.name}</strong>
                  <span className="wedding-admin__rsvp-status" data-attending={response.attending}>
                    {response.attending ? "Tham dự" : "Không tham dự"}
                  </span>
                </header>
                <dl>
                  <div><dt>Số khách</dt><dd>{response.guests}</dd></div>
                  <div>
                    <dt>Ngày gửi</dt>
                    <dd><time dateTime={response.createdAt}>{dateFormat.format(new Date(response.createdAt))}</time></dd>
                  </div>
                  {response.note && <div className="wedding-admin__rsvp-note"><dt>Ghi chú</dt><dd>{response.note}</dd></div>}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
      {cursor && (
        <button className="wedding-admin__button" type="button" disabled={loading} onClick={() => load(cursor)}>
          Xem phản hồi cũ hơn
        </button>
      )}
      {!responses && error && (
        <button className="wedding-admin__button" type="button" onClick={() => load(null)}>Thử lại</button>
      )}
      <p className="wedding-admin__status" role="status" data-status={error ? "error" : undefined}>
        {loading ? "Đang tải xác nhận tham dự…" : error}
      </p>
    </section>
  );
}

export default function WeddingAdmin() {
  const [session, setSession] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Quản trị thiệp cưới";
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    readJson("/api/admin/session", { signal: controller.signal })
      .then(setSession)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main className="wedding-admin">
      <div className="wedding-admin__container">
        <header className="wedding-admin__header">
          <h1>Quản trị thiệp cưới</h1>
          <a className="wedding-admin__button" href="/">Xem thiệp</a>
        </header>

        {session?.authorized ? (
          <>
            <nav className="wedding-admin__nav" aria-label="Nội dung quản trị">
              <a href="#thong-tin-thiep">Thông tin thiệp</a>
              <a href="#thong-tin-le-cuoi">Lễ cưới</a>
              <a href="#album-anh">Album ảnh</a>
              <a href="#ma-qr-mung-cuoi">Mã QR</a>
              <a href="#nhac-nen">Nhạc nền</a>
              <a href="#quan-ly-tham-du">Xác nhận tham dự</a>
              <a href="#quan-ly-loi-chuc">Sổ lời chúc</a>
            </nav>
            <AdminSettings />
            <AdminRsvps />
            <AdminWishes />
          </>
        ) : (
          <section className="wedding-admin__card wedding-admin__access" aria-label="Truy cập quản trị">
            {failed ? (
              <>
                <p role="status">Chưa kiểm tra được phiên đăng nhập.</p>
                <button
                  className="wedding-admin__button"
                  type="button"
                  onClick={() => { setFailed(false); setAttempt(current => current + 1); }}
                >
                  Thử lại
                </button>
              </>
            ) : session?.authenticated ? (
              <>
                <p>Tài khoản này chưa có quyền chỉnh sửa thiệp.</p>
                <a className="wedding-admin__button" href="/signout-with-chatgpt?return_to=%2Fquan-tri" target="_top">
                  Đăng xuất
                </a>
              </>
            ) : session ? (
              <>
                <p>Đăng nhập bằng tài khoản ChatGPT của chủ thiệp để chỉnh sửa.</p>
                <a className="wedding-admin__button wedding-admin__button--primary" href="/signin-with-chatgpt?return_to=%2Fquan-tri" target="_top">
                  Đăng nhập bằng ChatGPT
                </a>
              </>
            ) : (
              <p role="status">Đang kiểm tra quyền truy cập…</p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
