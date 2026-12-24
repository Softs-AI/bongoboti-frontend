import { type Toast, ToastBar, Toaster } from "react-hot-toast";
import styles from "./ReactHotToast.module.css";

const MARKS = {
  success: "m6 12.5 4 4 8-9",
  error: "M12 6.5v7M12 17.2v.1",
  blank: "M12 11v6.5M12 7.2v.1",
} as const;

const Mark = ({ toast }: { toast: Toast }) => {
  if (toast.icon) return <>{toast.icon}</>;
  if (toast.type === "loading") return <span className={styles.spinner} />;
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        pathLength={toast.type === "success" ? 1 : undefined}
        d={MARKS[toast.type === "custom" ? "blank" : toast.type]}
      />
    </svg>
  );
};

/** Every toast on the site: a white card whose zari thread runs out with it. */
const ReactHotToast = () => (
  <Toaster
    position="top-right"
    gutter={10}
    containerStyle={{ top: 20, right: 16, left: 16 }}
  >
    {(toast) => (
      <ToastBar
        toast={toast}
        style={{
          padding: 0,
          maxWidth: 380,
          background: "transparent",
          boxShadow: "none",
          // The card below brings its own.
          animation: "none",
        }}
      >
        {({ message }) => (
          <div
            className={`${styles.toast} ${toast.visible ? styles.enter : styles.exit}`}
            data-type={toast.type}
          >
            {/* Keyed, so a loading toast's mark and thread restart when it settles. */}
            <span key={toast.type} aria-hidden className={styles.mark}>
              <Mark toast={toast} />
            </span>
            <div className={styles.message}>{message}</div>
            {Number.isFinite(toast.duration) ? (
              <span
                key={`${toast.type}-thread`}
                aria-hidden
                className={styles.thread}
                style={{ animationDuration: `${toast.duration}ms` }}
              />
            ) : null}
          </div>
        )}
      </ToastBar>
    )}
  </Toaster>
);

export default ReactHotToast;
