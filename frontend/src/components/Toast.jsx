import { AlertOctagon, CheckSquare, Info, X } from "lucide-react";

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:top-5 sm:bottom-auto"
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        const isInfo = toast.type === "info";
        const headerBg = isError
          ? "bg-[#FF2E00] text-white"
          : isInfo
            ? "bg-[#FFE600] text-[#111111]"
            : "bg-[#B8FF65] text-[#111111]";

        return (
          <div
            key={toast.id}
            role="alert"
            className="border-[3px] border-[#111111] bg-white shadow-[6px_6px_0_#111111]"
          >
            <div
              className={`flex items-center justify-between border-b-2 border-[#111111] px-3 py-1.5 ${headerBg}`}
            >
              <span className="font-mono-code flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider uppercase">
                {isError ? (
                  <AlertOctagon className="h-3.5 w-3.5" />
                ) : isInfo ? (
                  <Info className="h-3.5 w-3.5" />
                ) : (
                  <CheckSquare className="h-3.5 w-3.5" />
                )}
                {toast.title || (isError ? "ERROR" : "STATUS OK")}
              </span>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="border border-current p-0.5 hover:bg-black/10"
                aria-label="Tutup notifikasi"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="px-3 py-2.5 text-xs font-medium leading-relaxed text-[#111111]">
              {toast.message}
            </p>
          </div>
        );
      })}
    </div>
  );
}
