import { useEffect, useState } from "react";
import { AlertOctagon, X } from "lucide-react";
import { api } from "../services/api";

export function UserFormModal({ open, editingItem, onClose, onSuccess, notify }) {
  const [nimNip, setNimNip] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("mahasiswa");
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(editingItem);

  useEffect(() => {
    if (!open) return;
    setErrorMsg("");
    if (editingItem) {
      setNimNip(editingItem.nim_nip);
      setName(editingItem.name);
      setEmail(editingItem.email);
      setRole(editingItem.role);
      setDepartment(editingItem.department);
      setPhone(editingItem.phone || "");
    } else {
      setNimNip("");
      setName("");
      setEmail("");
      setRole("mahasiswa");
      setDepartment("S1 Informatika");
      setPhone("");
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
        nim_nip: nimNip,
        name,
        email,
        role,
        department,
        phone,
      };
      const saved = isEditing
        ? await api.updateUser(editingItem.id, payload)
        : await api.createUser(payload);
      notify?.({
        type: "success",
        title: isEditing ? "PENGGUNA DIPERBARUI" : "PENGGUNA DITAMBAHKAN",
        message: `${saved.name} (${saved.nim_nip}) berhasil disimpan.`,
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
        <div className="flex items-center justify-between border-b-[3px] border-[#111111] bg-[#0047FF] px-5 py-3.5 text-white">
          <h3 className="text-base font-bold tracking-wide uppercase">
            {isEditing ? "EDIT DATA PENGGUNA" : "TAMBAH PENGGUNA BARU"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-white bg-[#0047FF] p-1 text-white hover:bg-[#111111]"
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
                NIM / NIP
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={nimNip}
                onChange={(e) => setNimNip(e.target.value)}
                placeholder="1301220099"
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Peran (Role)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="brutal-input w-full px-3 py-2 text-sm font-medium"
              >
                <option value="mahasiswa">Mahasiswa</option>
                <option value="asisten">Asisten Lab</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Bagas Adi Putra"
              className="brutal-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
              Email Kampus / Lab
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@student.telkomuniversity.ac.id"
              className="brutal-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                Program Studi / Lab
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="S1 Informatika"
                className="brutal-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="font-mono-code mb-1.5 block text-xs font-bold tracking-wider uppercase">
                No. WhatsApp / HP
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="brutal-input font-mono-code w-full px-3 py-2 text-sm"
              />
            </div>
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
              {submitting ? "MENYIMPAN..." : "SIMPAN PENGGUNA"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
