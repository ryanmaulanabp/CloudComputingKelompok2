import { useEffect, useState } from "react";
import { AlertOctagon, X } from "lucide-react";
import { api } from "../services/api";

const CATEGORIES = [
  "Microcontroller",
  "Single-Board Computer",
  "Sensor",
  "Alat Ukur",
  "Komponen & Aksesori",
];

const CONDITIONS = ["Baik", "Perlu Kalibrasi", "Rusak Ringan"];

export function EquipmentFormModal({ open, editingItem, onClose, onSuccess, notify }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [totalStock, setTotalStock] = useState(1);
  const [condition, setCondition] = useState(CONDITIONS[0]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(editingItem);

  useEffect(() => {
    if (!open) return;
    setErrorMsg("");
    if (editingItem) {
      setCode(editingItem.code);
      setName(editingItem.name);
      setCategory(editingItem.category);
      setTotalStock(editingItem.total_stock);
      setCondition(editingItem.condition);
      setLocation(editingItem.location);
      setDescription(editingItem.description || "");
    } else {
      setCode("");
      setName("");
      setCategory(CATEGORIES[0]);
      setTotalStock(5);
      setCondition(CONDITIONS[0]);
      setLocation("");
      setDescription("");
    }
  }, [open, editingItem]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const payload = {
        code,
        name,
        category,
        total_stock: Number(totalStock),
        condition,
        location,
        description,
      };
      const saved = isEditing
        ? await api.updateEquipment(editingItem.id, payload)
        : await api.createEquipment(payload);
      notify?.({
        type: "success",
        title: isEditing ? "ALAT DIPERBARUI" : "ALAT DITAMBAHKAN",
        message: `${saved.name} (${saved.code}) berhasil disimpan.`,
      });
      onSuccess?.(saved);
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
        <div className="flex items-center justify-between border-b-[3px] border-[#111111] bg-[#111111] px-5 py-3.5 text-[#F4F1EA]">
          <h3 className="text-base font-bold tracking-wide uppercase">
            {isEditing ? "EDIT INVENTARIS ALAT" : "TAMBAH ALAT PRAKTIKUM BARU"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-[#F4F1EA] bg-[#111111] p-1 text-[#F4F1EA] hover:bg-[#FF5500] hover:text-[#111111]"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Kode Alat
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="EQ-LORA"
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm font-bold uppercase"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Nama Alat
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: ESP32-S3 DevKit"
                className="brutal-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="brutal-input w-full px-3 py-2 text-sm font-medium"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Kondisi
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="brutal-input w-full px-3 py-2 text-sm font-medium"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Total Stok Unit
              </label>
              <input
                type="number"
                required
                min={0}
                value={totalStock}
                onChange={(e) => setTotalStock(e.target.value)}
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm font-bold"
              />
              {isEditing && (
                <p className="font-mono-code mt-1 text-[11px] font-semibold text-neutral-700">
                  DIPINJAM SAAT INI: {editingItem.total_stock - editingItem.available_stock} UNIT
                </p>
              )}
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Lokasi Penyimpanan
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Rak A1 - Lab IoT"
                className="brutal-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Deskripsi / Spesifikasi Singkat
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Spesifikasi singkat atau kelengkapan paket alat"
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
              {submitting ? "MENYIMPAN..." : "SIMPAN ALAT"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
