import { useEffect, useState } from "react";
import { AlertOctagon, X } from "lucide-react";
import { api } from "../services/api";

export function LoanEditModal({ open, loan, onClose, onSuccess, notify }) {
  const [quantity, setQuantity] = useState(1);
  const [dueDate, setDueDate] = useState("");
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !loan) return;
    setErrorMsg("");
    setQuantity(loan.quantity);
    setDueDate(loan.due_date);
    setPurpose(loan.purpose);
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

  const isReturned = loan.status === "RETURNED";
  const maxEditableQty = loan.quantity + (loan.equipment?.available_stock || 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const payload = {
        due_date: dueDate,
        purpose,
        notes,
        ...(isReturned ? {} : { quantity: Number(quantity) }),
      };
      const updated = await api.updateLoan(loan.id, payload);
      notify?.({
        type: "success",
        title: "TRANSAKSI DIPERBARUI",
        message: `${updated.loan_code} berhasil diperbarui.`,
      });
      onSuccess?.(updated);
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
      <div className="brutal-modal max-h-[92vh] w-full max-w-lg overflow-y-auto">
        <div className="flex items-center justify-between border-b-[3px] border-[#111111] bg-[#FFE600] px-5 py-3.5 text-[#111111]">
          <div>
            <h3 className="text-base font-bold tracking-wide uppercase">
              EDIT TRANSAKSI{" "}
              <span className="font-mono-code bg-[#111111] px-1.5 py-0.5 text-[#FFE600]">
                {loan.loan_code}
              </span>
            </h3>
            <p className="font-mono-code mt-0.5 text-[11px] font-bold uppercase">
              {loan.equipment?.name} • {loan.user?.name}
            </p>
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Jumlah Unit {isReturned ? "(Terkunci)" : `(Maks: ${maxEditableQty})`}
              </label>
              <input
                type="number"
                required
                min={1}
                max={maxEditableQty}
                disabled={isReturned}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm font-bold disabled:bg-[#ECE8DE] disabled:text-neutral-600"
              />
              {isReturned && (
                <p className="font-mono-code mt-1 text-[11px] text-neutral-600">
                  Qty terkunci karena alat sudah dikembalikan.
                </p>
              )}
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Tanggal Rencana Kembali
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Keperluan Praktikum / Proyek
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="brutal-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Catatan
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              className="brutal-btn bg-[#FF5500] px-4 py-2 text-xs font-bold tracking-wider text-[#111111] uppercase disabled:opacity-50"
            >
              {submitting ? "MENYIMPAN..." : "SIMPAN PERUBAHAN"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
