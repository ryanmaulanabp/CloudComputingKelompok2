import { useEffect, useState } from "react";
import { AlertOctagon, RotateCcw, X } from "lucide-react";
import { api } from "../services/api";

const CONDITIONS = ["Baik", "Perlu Kalibrasi", "Rusak Ringan"];

export function ReturnLoanModal({ open, loan, onClose, onSuccess, notify }) {
  const [returnCondition, setReturnCondition] = useState("Baik");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !loan) return;
    setErrorMsg("");
    setReturnCondition("Baik");
    setNotes(loan.notes || "");
  }, [open, loan]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !loan) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const returned = await api.returnLoan(loan.id, {
        return_condition: returnCondition,
        notes,
      });
      notify?.({
        type: "success",
        title: "ALAT DIKEMBALIKAN",
        message: `${returned.quantity}x ${returned.equipment.name} kembali. Stok tersedia sekarang: ${returned.equipment.available_stock}.`,
      });
      onSuccess?.(returned);
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="brutal-modal w-full max-w-md">
        <div className="flex items-center justify-between border-b-[3px] border-[#111111] bg-[#B8FF65] px-5 py-3.5 text-[#111111]">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="h-5 w-5" />
            <div>
              <h3 className="text-base font-bold tracking-wide uppercase">
                KONFIRMASI PENGEMBALIAN
              </h3>
              <p className="font-mono-code text-xs font-bold">
                {loan.loan_code}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-[#111111] bg-white p-1 text-[#111111] hover:bg-[#111111] hover:text-white"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {errorMsg && (
            <div className="flex items-start gap-2 border-2 border-[#111111] bg-[#FF2E00] p-3 text-xs font-bold text-white">
              <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="border-2 border-[#111111] bg-[#ECE8DE] p-3 text-sm">
            <p className="font-bold text-[#111111]">{loan.equipment?.name}</p>
            <p className="font-mono-code mt-1 text-xs font-semibold text-neutral-800">
              PEMINJAM: {loan.user?.name} • QTY: {loan.quantity} UNIT
            </p>
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Kondisi Alat Saat Dikembalikan
            </label>
            <select
              value={returnCondition}
              onChange={(e) => setReturnCondition(e.target.value)}
              className="brutal-input w-full px-3 py-2 text-sm font-medium"
            >
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Catatan Pengembalian (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Kabel dan sensor lengkap"
              className="brutal-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 border-t-2 border-[#111111] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="brutal-btn bg-white px-4 py-2 text-xs font-bold tracking-wider uppercase hover:bg-[#ECE8DE]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="brutal-btn bg-[#B8FF65] px-4 py-2 text-xs font-bold tracking-wider text-[#111111] uppercase disabled:opacity-50"
            >
              {submitting ? "MEMPROSES..." : "KEMBALIKAN & PULIHKAN STOK"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
