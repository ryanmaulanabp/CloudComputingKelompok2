import { useEffect, useState } from "react";
import { AlertOctagon, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

function defaultDueDate() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

export function BorrowModal({
  open,
  preselectedEquipment,
  equipments = [],
  onClose,
  onSuccess,
  notify,
}) {
  const { users, activeUser, isAsisten } = useAuth();
  const [equipmentId, setEquipmentId] = useState("");
  const [userId, setUserId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [dueDate, setDueDate] = useState(defaultDueDate());
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const availableList = equipments.filter((eq) => eq.available_stock > 0);
  const selectedEq =
    equipments.find((eq) => eq.id === equipmentId) || preselectedEquipment || null;

  useEffect(() => {
    if (!open) return;
    setErrorMsg("");
    setQuantity(1);
    setDueDate(defaultDueDate());
    setPurpose("");
    setNotes("");
    if (preselectedEquipment) {
      setEquipmentId(preselectedEquipment.id);
    } else if (availableList.length > 0) {
      setEquipmentId(availableList[0].id);
    } else {
      setEquipmentId("");
    }
    setUserId(activeUser?.id || users[0]?.id || "");
  }, [open, preselectedEquipment, activeUser]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const maxQty = selectedEq ? Math.max(1, selectedEq.available_stock) : 1;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedEq) {
      setErrorMsg("Silakan pilih alat yang masih memiliki stok tersedia.");
      return;
    }
    setErrorMsg("");
    setSubmitting(true);
    try {
      const created = await api.createLoan({
        user_id: isAsisten ? userId : activeUser?.id,
        equipment_id: selectedEq.id,
        quantity: Number(quantity),
        due_date: dueDate,
        purpose,
        notes,
      });
      notify?.({
        type: "success",
        title: "PEMINJAMAN DICATAT",
        message: `${created.quantity}x ${created.equipment.name} dipinjam (${created.loan_code}). Stok tersisa: ${created.equipment.available_stock}.`,
      });
      onSuccess?.(created);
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
        <div className="flex items-center justify-between border-b-[3px] border-[#111111] bg-[#FF5500] px-5 py-3.5 text-[#111111]">
          <div>
            <h3 className="text-base font-bold tracking-wide uppercase">
              AJUKAN PEMINJAMAN ALAT
            </h3>
            <p className="font-mono-code text-[11px] font-bold uppercase">
              AUTO DEDUCT STOK // EQUIPMENTS + USERS -&gt; LOANS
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

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Perangkat / Alat Lab
            </label>
            {preselectedEquipment ? (
              <div className="flex items-center justify-between border-2 border-[#111111] bg-[#ECE8DE] px-3.5 py-2.5">
                <div>
                  <p className="text-sm font-bold text-[#111111]">
                    {preselectedEquipment.name}
                  </p>
                  <p className="font-mono-code text-xs font-medium text-neutral-700">
                    {preselectedEquipment.code} • {preselectedEquipment.location}
                  </p>
                </div>
                <span className="font-mono-code border-2 border-[#111111] bg-[#B8FF65] px-2.5 py-0.5 text-xs font-extrabold text-[#111111]">
                  STOK: {preselectedEquipment.available_stock}
                </span>
              </div>
            ) : (
              <select
                required
                value={equipmentId}
                onChange={(e) => setEquipmentId(e.target.value)}
                className="brutal-input w-full px-3 py-2 text-sm font-medium"
              >
                {availableList.length === 0 && (
                  <option value="">Tidak ada alat dengan stok tersedia</option>
                )}
                {availableList.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.code}] {eq.name} — Tersedia: {eq.available_stock}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Peminjam (Entitas Users)
            </label>
            {isAsisten ? (
              <select
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="brutal-input w-full px-3 py-2 text-sm font-medium"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.nim_nip}) — {u.role === "asisten" ? "ASISTEN" : "MHS"}
                  </option>
                ))}
              </select>
            ) : (
              <div className="border-2 border-[#111111] bg-[#ECE8DE] px-3.5 py-2 text-sm">
                <span className="font-bold text-[#111111]">{activeUser?.name}</span>{" "}
                <span className="font-mono-code text-xs font-semibold text-neutral-700">
                  ({activeUser?.nim_nip})
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Jumlah Unit (Maks: {selectedEq?.available_stock ?? 0})
              </label>
              <input
                type="number"
                required
                min={1}
                max={maxQty}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm font-bold"
              />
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
              placeholder="Contoh: Praktikum Modul 4 - Sensor & MQTT"
              className="brutal-input w-full px-3 py-2 text-sm placeholder:text-neutral-500"
            />
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Termasuk kabel USB atau adaptor"
              className="brutal-input w-full px-3 py-2 text-sm placeholder:text-neutral-500"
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
              disabled={submitting || !selectedEq || selectedEq.available_stock <= 0}
              className="brutal-btn bg-[#FF5500] px-4 py-2 text-xs font-bold tracking-wider text-[#111111] uppercase disabled:cursor-not-allowed disabled:bg-[#ECE8DE] disabled:opacity-50"
            >
              {submitting ? "MENYIMPAN..." : "KONFIRMASI PINJAM ->"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
