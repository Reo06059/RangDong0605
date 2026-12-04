import "./InvitationOpening.css";
import "./InvitationLoading.css";

export default function InvitationLoading({ failed, onRetry }) {
  return (
    <main className="invitation-opening invitation-loading">
      <div className="invitation-opening__curtain invitation-opening__curtain--left" aria-hidden="true" />
      <div className="invitation-opening__curtain invitation-opening__curtain--right" aria-hidden="true" />
      <div className="invitation-opening__foreground">
        {failed ? (
          <>
            <p className="invitation-loading__message" role="alert">Chưa tải được thiệp.</p>
            <button className="invitation-envelope__action invitation-loading__retry" type="button" onClick={onRetry}>
              Thử lại
            </button>
          </>
        ) : (
          <p className="invitation-loading__message" role="status">Đang tải thiệp…</p>
        )}
      </div>
    </main>
  );
}
