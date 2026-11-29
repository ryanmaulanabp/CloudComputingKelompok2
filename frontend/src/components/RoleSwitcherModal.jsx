import { useEffect, useState } from "react";
import { Check, Search, ShieldCheck, UserRound, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { RoleBadge } from "./StatusBadge";

export function RoleSwitcherModal({ open, onClose, onSwitched, notify }) {
  const { users, activeUser, switchUser } = useAuth();
  const [query, setQuery] = useState("");
  const [nimInput, setNimInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = users.filter((u) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.nim_nip.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  async function handleSelect(payload) {
    setSubmitting(true);
    try {
      const switched = await switchUser(payload);
      notify?.({
        type: "success",
        title: "AKUN DIGANTI",
        message: `Aktif sebagai ${switched.name} (${switched.role === "asisten" ? "ASISTEN LAB" : "MAHASISWA"}).`,
      });
      onSwitched?.(switched);
      onClose();
    } catch (err) {
      notify?.({ type: "error", title: "GAGAL GANTI AKUN", message: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickNimSubmit(e) {
    e.preventDefault();
    if (!nimInput.trim()) return;
    await handleSelect({ nim_nip: nimInput.trim() });
    setNimInput("");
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
      <div className="brutal-modal flex max-h-[88vh] w-full max-w-lg flex-col">
        <div className="flex items-center justify-between border-b-[3px] border-[#111111] bg-[#FFE600] px-5 py-3.5">
          <div>
            <h3 className="text-base font-bold tracking-wide text-[#111111] uppercase">
              PILIH AKUN / GANTI PERAN
            </h3>
            <p className="font-mono-code text-[11px] font-semibold text-[#111111]/80 uppercase">
              AUTH RINGAN BERBASIS ENTITAS USERS (JSON/DICT)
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

        <div className="space-y-4 overflow-y-auto p-5">
          <form onSubmit={handleQuickNimSubmit} className="flex gap-2">
            <input
              type="text"
              value={nimInput}
              onChange={(e) => setNimInput(e.target.value)}
              placeholder="Login cepat NIM/NIP (cth: 2100010012)"
              className="brutal-input font-mono-code flex-1 px-3 py-2 text-sm placeholder:font-sans placeholder:text-neutral-500"
            />
            <button
              type="submit"
              disabled={submitting || !nimInput.trim()}
              className="brutal-btn-sm bg-[#111111] px-4 py-2 text-xs font-bold tracking-wider text-[#FFE600] uppercase disabled:opacity-50"
            >
              MASUK
            </button>
          </form>

          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, NIM/NIP, prodi, atau peran..."
              className="brutal-input w-full py-2 pr-3 pl-9 text-sm placeholder:text-neutral-500"
            />
          </div>

          <div className="space-y-2.5">
            {filtered.map((user) => {
              const isSelected = activeUser?.id === user.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSelect({ user_id: user.id })}
                  className={`brutal-btn-sm flex w-full items-center justify-between p-3.5 text-left ${
                    isSelected
                      ? "bg-[#B8FF65]"
                      : "bg-white hover:bg-[#FFF9D6]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center border-2 border-[#111111] ${
                        user.role === "asisten"
                          ? "bg-[#0047FF] text-white"
                          : "bg-[#ECE8DE] text-[#111111]"
                      }`}
                    >
                      {user.role === "asisten" ? (
                        <ShieldCheck className="h-5 w-5" />
                      ) : (
                        <UserRound className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#111111]">
                          {user.name}
                        </span>
                        <RoleBadge role={user.role} />
                      </div>
                      <p className="font-mono-code mt-0.5 text-xs font-medium text-neutral-700">
                        {user.nim_nip} • {user.department}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="flex h-7 w-7 items-center justify-center border-2 border-[#111111] bg-[#111111] text-[#B8FF65]">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <p className="border-2 border-dashed border-[#111111] bg-[#ECE8DE] py-6 text-center text-xs font-bold uppercase">
                TIDAK ADA PENGGUNA YANG COCOK.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
