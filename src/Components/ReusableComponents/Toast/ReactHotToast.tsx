import classNames from "classnames";
import { ToastBar, Toaster } from "react-hot-toast";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiLoader,
} from "react-icons/fi";
import styles from "./ReactHotToast.module.css";

const ReactHotToast = () => {
  const titleByType = {
    blank: "Heads up",
    success: "Success",
    error: "Action failed",
    loading: "Please wait",
  } as const;

  return (
    <Toaster position="top-right" gutter={12}>
      {(toast) => (
        <ToastBar
          toast={toast}
          style={{
            padding: 0,
            minWidth: 260,
            maxWidth: 430,
            background: "transparent",
            boxShadow: "none",
            borderRadius: 16,
          }}
        >
          {({ icon, message }) => (
            <div
              className={classNames(
                styles.bzbtoast,
                toast.visible ? styles.bzbtoastEnter : styles.bzbtoastExit,
                toast.type == "blank"
                  ? styles.toastblank
                  : toast.type == "error"
                    ? styles.toasterror
                    : toast.type == "success"
                      ? styles.toastsuccess
                      : toast.type == "loading"
                        ? styles.toastloading
                        : "",
              )}
            >
              <div className={styles.bzbtoastglow} aria-hidden="true" />
              {toast.type === "blank" && !icon ? (
                <span className={styles.bzbtoastsize}>
                  <FiAlertTriangle
                    className={styles.bzbtoasticon}
                    aria-hidden="true"
                  />
                </span>
              ) : null}
              {toast.type === "success" && !icon ? (
                <span className={styles.bzbtoastsize}>
                  <FiCheckCircle
                    className={styles.bzbtoasticon}
                    aria-hidden="true"
                  />
                </span>
              ) : null}
              {toast.type === "error" && !icon ? (
                <span className={styles.bzbtoastsize}>
                  <FiAlertCircle
                    className={styles.bzbtoasticon}
                    aria-hidden="true"
                  />
                </span>
              ) : null}
              {toast.type === "loading" && !icon ? (
                <span className={styles.bzbtoastsize}>
                  <FiLoader
                    className={styles.toastloadingicon}
                    aria-hidden="true"
                  />
                </span>
              ) : null}
              {icon ? (
                <span className={styles.bzbtoastsize}>{icon}</span>
              ) : null}

              <div className={styles.bzbtoastcontent}>
                <span className={styles.bzbtoasttitle}>
                  {
                    titleByType[
                      (toast.type as keyof typeof titleByType) ?? "blank"
                    ]
                  }
                </span>
                <span className={styles.bzbtoastmessage}>{message}</span>
              </div>

              <span className={styles.bzbtoastshine} aria-hidden="true" />
            </div>
          )}
        </ToastBar>
      )}
    </Toaster>
  );
};

export default ReactHotToast;
