import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "YA, LANJUTKAN",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onCancel?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel?.();
      }}
    >
      <div className="brutal-modal w-full max-w-md">
        <div
          className={`flex items-center justify-between border-b-[3px] border-[#111111] px-4 py-3 ${
            danger ? "bg-[#FF2E00] text-white" : "bg-[#FFE600] text-[#111111]"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="text-sm font-bold tracking-wide uppercase">
              {title}
            </h3>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="border-2 border-current p-1 hover:bg-black/15"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm font-medium leading-relaxed text-[#111111]">
            {message}
          </p>

          <div className="mt-6 flex justify-end gap-3 border-t-2 border-[#111111] pt-4">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="brutal-btn bg-white px-4 py-2 text-xs font-bold tracking-wider text-[#111111] uppercase hover:bg-[#ECE8DE] disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`brutal-btn px-4 py-2 text-xs font-bold tracking-wider uppercase disabled:opacity-50 ${
                danger
                  ? "bg-[#FF2E00] text-white"
                  : "bg-[#FF5500] text-[#111111]"
              }`}
            >
              {loading ? "MEMPROSES..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
