import { useMemo, useState } from "react";
import { Lock, Pencil, Plus, Search, Trash2, UserCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { RoleBadge } from "../components/StatusBadge";

export function UsersAdminPage({
  users,
  loading,
  onOpenCreate,
  onOpenEdit,
  onRequestDelete,
  onQuickUseAccount,
  onOpenRoleSwitcher,
}) {
  const { isAsisten, activeUser } = useAuth();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.nim_nip.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, search]);

  if (!isAsisten) {
    return (
      <div className="brutal-panel mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#111111] bg-[#FFE600] text-[#111111]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#111111] uppercase">
          AKSES KHUSUS ASISTEN LAB
        </h2>
        <p className="mt-2 text-sm font-medium text-neutral-700">
          Operasi CRUD pengguna (Mahasiswa &amp; Asisten Lab) hanya tersedia untuk peran Asisten Lab.
        </p>
        <button
          type="button"
          onClick={onOpenRoleSwitcher}
          className="brutal-btn mt-5 bg-[#FF5500] px-5 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase"
        >
          GANTI KE AKUN ASISTEN LAB
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b-[3px] border-[#111111] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-code text-xs font-bold tracking-widest text-[#0047FF] uppercase">
            MODULE 04 // USERS DIRECTORY &amp; ROLE CONTROL
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111111] uppercase sm:text-3xl">
            KELOLA PENGGUNA (USERS)
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenCreate}
          className="brutal-btn inline-flex items-center justify-center gap-2 bg-[#FF5500] px-4 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase"
        >
          <Plus className="h-4 w-4" />
          TAMBAH PENGGUNA
        </button>
      </div>

      <div className="brutal-card flex flex-col gap-3 bg-[#ECE8DE] p-3.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari NIM/NIP, nama, email, atau prodi..."
            className="brutal-input w-full py-2 pr-3 pl-9 text-sm font-medium placeholder:text-neutral-500"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="brutal-input px-3 py-2 text-sm font-bold"
        >
          <option value="ALL">Semua Peran</option>
          <option value="mahasiswa">Mahasiswa</option>
          <option value="asisten">Asisten Lab</option>
        </select>
      </div>

      <div className="brutal-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-[3px] border-[#111111] bg-[#111111] text-[#F4F1EA]">
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  NIM / NIP
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  NAMA &amp; EMAIL
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  PERAN
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  PRODI / LAB
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  NO. HP
                </th>
                <th className="font-mono-code px-4 py-3 text-right text-[11px] font-bold tracking-wider uppercase">
                  AKSI
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#111111]">
              {loading && (
                <tr>
                  <td colSpan={6} className="font-mono-code px-4 py-8 text-center text-xs font-bold uppercase">
                    MEMUAT DATA PENGGUNA...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="font-mono-code px-4 py-10 text-center text-xs font-bold uppercase">
                    TIDAK ADA PENGGUNA YANG COCOK.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((u) => {
                  const isCurrent = activeUser?.id === u.id;
                  return (
                    <tr key={u.id} className="bg-white hover:bg-[#FFFDF2]">
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <span className="font-mono-code inline-block border border-[#111111] bg-[#ECE8DE] px-2 py-0.5 text-xs font-extrabold whitespace-nowrap text-[#111111]">
                          {u.nim_nip}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#111111]">{u.name}</span>
                          {isCurrent && (
                            <span className="font-mono-code border-2 border-[#111111] bg-[#B8FF65] px-1.5 py-0.2 text-[10px] font-extrabold text-[#111111] uppercase">
                              AKTIF
                            </span>
                          )}
                        </div>
                        <p className="font-mono-code mt-1 text-xs text-neutral-600">
                          {u.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs font-semibold text-neutral-800">
                        {u.department}
                      </td>
                      <td className="font-mono-code px-4 py-3.5 align-top text-xs font-medium text-neutral-800">
                        {u.phone || "-"}
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-2">
                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => onQuickUseAccount(u)}
                              title="Gunakan akun ini"
                              className="brutal-btn-sm font-mono-code inline-flex items-center gap-1 bg-[#FFE600] px-2.5 py-1.5 text-[11px] font-extrabold text-[#111111] uppercase"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              PAKAI
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenEdit(u)}
                            title="Edit pengguna"
                            className="brutal-btn-sm bg-white p-1.5 text-[#111111] hover:bg-[#FFE600]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(u)}
                            title="Hapus pengguna"
                            className="brutal-btn-sm bg-[#FF2E00] p-1.5 text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
