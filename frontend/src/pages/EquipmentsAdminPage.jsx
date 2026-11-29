import { useMemo, useState } from "react";
import { Lock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ConditionBadge, StockStatusBadge } from "../components/StatusBadge";

export function EquipmentsAdminPage({
  equipments,
  loading,
  onOpenCreate,
  onOpenEdit,
  onRequestDelete,
  onOpenRoleSwitcher,
}) {
  const { isAsisten } = useAuth();
  const [search, setSearch] = useState("");
  const [conditionFilter, setConditionFilter] = useState("ALL");

  const filtered = useMemo(() => {
    return equipments.filter((eq) => {
      if (conditionFilter !== "ALL" && eq.condition !== conditionFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          eq.name.toLowerCase().includes(q) ||
          eq.code.toLowerCase().includes(q) ||
          eq.category.toLowerCase().includes(q) ||
          eq.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [equipments, conditionFilter, search]);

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
          Operasi CRUD inventaris alat hanya tersedia ketika Anda masuk menggunakan akun Asisten Lab.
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
            MODULE 03 // EQUIPMENTS CRUD BENCH
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111111] uppercase sm:text-3xl">
            KELOLA INVENTARIS ALAT
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenCreate}
          className="brutal-btn inline-flex items-center justify-center gap-2 bg-[#FF5500] px-4 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase"
        >
          <Plus className="h-4 w-4" />
          TAMBAH ALAT BARU
        </button>
      </div>

      <div className="brutal-card flex flex-col gap-3 bg-[#ECE8DE] p-3.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama alat, kategori, atau lokasi rak..."
            className="brutal-input w-full py-2 pr-3 pl-9 text-sm font-medium placeholder:text-neutral-500"
          />
        </div>
        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value)}
          className="brutal-input px-3 py-2 text-sm font-bold"
        >
          <option value="ALL">Semua Kondisi</option>
          <option value="Baik">Baik</option>
          <option value="Perlu Kalibrasi">Perlu Kalibrasi</option>
          <option value="Rusak Ringan">Rusak Ringan</option>
        </select>
      </div>

      <div className="brutal-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-[3px] border-[#111111] bg-[#111111] text-[#F4F1EA]">
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  KODE
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  NAMA ALAT
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  KATEGORI
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  LOKASI
                </th>
                <th className="font-mono-code px-4 py-3 text-center text-[11px] font-bold tracking-wider uppercase">
                  STOK (TERSEDIA / TOTAL)
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  KONDISI
                </th>
                <th className="font-mono-code px-4 py-3 text-right text-[11px] font-bold tracking-wider uppercase">
                  AKSI
                </th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#111111]">
              {loading && (
                <tr>
                  <td colSpan={7} className="font-mono-code px-4 py-8 text-center text-xs font-bold uppercase">
                    MEMUAT DATA ALAT...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="font-mono-code px-4 py-10 text-center text-xs font-bold uppercase">
                    TIDAK ADA ALAT YANG COCOK.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((eq) => (
                  <tr key={eq.id} className="bg-white hover:bg-[#FFFDF2]">
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <span className="font-mono-code inline-block border border-[#111111] bg-[#ECE8DE] px-2 py-0.5 text-xs font-extrabold whitespace-nowrap text-[#111111]">
                        {eq.code}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-bold text-[#111111]">{eq.name}</p>
                      {eq.description && (
                        <p className="mt-0.5 max-w-xs truncate text-xs text-neutral-600">
                          {eq.description}
                        </p>
                      )}
                    </td>
                    <td className="font-mono-code px-4 py-3.5 align-top text-xs font-semibold text-neutral-800">
                      {eq.category}
                    </td>
                    <td className="font-mono-code px-4 py-3.5 align-top text-xs font-semibold text-neutral-800">
                      {eq.location}
                    </td>
                    <td className="px-4 py-3.5 text-center align-top">
                      <div className="inline-flex flex-col items-center gap-1.5">
                        <span className="font-mono-code text-xs font-extrabold text-[#111111]">
                          {String(eq.available_stock).padStart(2, "0")} /{" "}
                          {String(eq.total_stock).padStart(2, "0")}
                        </span>
                        <StockStatusBadge
                          available={eq.available_stock}
                          total={eq.total_stock}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <ConditionBadge condition={eq.condition} />
                    </td>
                    <td className="px-4 py-3.5 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(eq)}
                          title="Edit alat"
                          className="brutal-btn-sm bg-white p-1.5 text-[#111111] hover:bg-[#FFE600]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(eq)}
                          title="Hapus alat"
                          className="brutal-btn-sm bg-[#FF2E00] p-1.5 text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
