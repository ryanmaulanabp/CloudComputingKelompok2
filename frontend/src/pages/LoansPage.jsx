import { useMemo, useState } from "react";
import { Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { LoanStatusBadge, RoleBadge } from "../components/StatusBadge";

export function LoansPage({
  loans,
  loading,
  onOpenNewBorrow,
  onOpenReturn,
  onOpenEdit,
  onRequestDelete,
}) {
  const { activeUser, isAsisten } = useAuth();
  const [statusTab, setStatusTab] = useState("ALL");
  const [onlyMine, setOnlyMine] = useState(false);
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    const borrowed = loans.filter((ln) => ln.status === "BORROWED").length;
    const returned = loans.filter((ln) => ln.status === "RETURNED").length;
    return { all: loans.length, borrowed, returned };
  }, [loans]);

  const filtered = useMemo(() => {
    return loans.filter((ln) => {
      if (statusTab !== "ALL" && ln.status !== statusTab) return false;
      if (onlyMine && activeUser && ln.user_id !== activeUser.id) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          ln.loan_code.toLowerCase().includes(q) ||
          ln.purpose.toLowerCase().includes(q) ||
          ln.user.name.toLowerCase().includes(q) ||
          ln.user.nim_nip.toLowerCase().includes(q) ||
          ln.equipment.name.toLowerCase().includes(q) ||
          ln.equipment.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [loans, statusTab, onlyMine, activeUser, search]);

  const tabs = [
    { key: "ALL", label: `SEMUA (${counts.all})` },
    { key: "BORROWED", label: `DIPINJAM (${counts.borrowed})` },
    { key: "RETURNED", label: `DIKEMBALIKAN (${counts.returned})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b-[3px] border-[#111111] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-code text-xs font-bold tracking-widest text-[#0047FF] uppercase">
            MODULE 02 // TRANSACTION LEDGER &amp; STOCK SYNC
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111111] uppercase sm:text-3xl">
            LOG TRANSAKSI PEMINJAMAN
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenNewBorrow}
          className="brutal-btn inline-flex items-center justify-center gap-2 bg-[#FF5500] px-4 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase"
        >
          <Plus className="h-4 w-4" />
          AJUKAN PEMINJAMAN
        </button>
      </div>

      {/* Filters */}
      <div className="brutal-card space-y-3 bg-[#ECE8DE] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap border-2 border-[#111111] bg-white">
            {tabs.map((tab, idx) => {
              const active = statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusTab(tab.key)}
                  className={`font-mono-code px-3 py-1.5 text-xs font-bold tracking-wider uppercase ${
                    idx > 0 ? "border-l-2 border-[#111111]" : ""
                  } ${
                    active
                      ? "bg-[#FFE600] text-[#111111]"
                      : "bg-white text-[#111111] hover:bg-[#FFF9D6]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <label className="flex cursor-pointer items-center gap-2 border-2 border-[#111111] bg-white px-3 py-1.5 text-xs font-bold tracking-wider uppercase select-none hover:bg-[#FFF9D6]">
            <input
              type="checkbox"
              checked={onlyMine}
              onChange={(e) => setOnlyMine(e.target.checked)}
              className="h-4 w-4 accent-[#FF5500]"
            />
            HANYA TRANSAKSI SAYA
          </label>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode pinjam (LN-2026-001), nama peminjam, NIM, atau nama alat..."
            className="brutal-input w-full py-2 pr-3 pl-9 text-sm font-medium placeholder:text-neutral-500"
          />
        </div>
      </div>

      {/* Exposed Matrix Table */}
      <div className="brutal-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-[3px] border-[#111111] bg-[#111111] text-[#F4F1EA]">
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  KODE
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  PEMINJAM
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  PERANGKAT
                </th>
                <th className="font-mono-code px-4 py-3 text-center text-[11px] font-bold tracking-wider uppercase">
                  QTY
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  JADWAL &amp; KEPERLUAN
                </th>
                <th className="font-mono-code px-4 py-3 text-[11px] font-bold tracking-wider uppercase">
                  STATUS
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
                    MEMUAT TRANSAKSI PEMINJAMAN...
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="font-mono-code px-4 py-10 text-center text-xs font-bold uppercase">
                    BELUM ADA TRANSAKSI YANG SESUAI FILTER.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((ln) => {
                  const canManage = isAsisten || activeUser?.id === ln.user_id;
                  return (
                    <tr key={ln.id} className="bg-white hover:bg-[#FFFDF2]">
                      <td className="px-4 py-3.5 align-top whitespace-nowrap">
                        <span className="font-mono-code inline-block border border-[#111111] bg-[#ECE8DE] px-2 py-0.5 text-xs font-extrabold whitespace-nowrap text-[#111111]">
                          {ln.loan_code}
                        </span>
                      </td>
                      <td className="min-w-[230px] px-4 py-3.5 align-top">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold whitespace-nowrap text-[#111111]">
                            {ln.user?.name}
                          </span>
                          <RoleBadge role={ln.user?.role} />
                        </div>
                        <p className="font-mono-code mt-1 text-xs font-semibold text-neutral-700">
                          {ln.user?.nim_nip}
                        </p>
                      </td>
                      <td className="min-w-[200px] px-4 py-3.5 align-top">
                        <p className="font-bold text-[#111111]">
                          {ln.equipment?.name}
                        </p>
                        <p className="font-mono-code mt-1 text-xs font-semibold text-[#0047FF]">
                          {ln.equipment?.code} • {ln.equipment?.location}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-center align-top">
                        <span className="font-mono-code inline-block border-2 border-[#111111] bg-[#ECE8DE] px-2.5 py-0.5 text-xs font-extrabold text-[#111111]">
                          {String(ln.quantity).padStart(2, "0")}
                        </span>
                      </td>
                      <td className="min-w-[210px] px-4 py-3.5 align-top">
                        <p className="max-w-xs text-xs font-semibold text-[#111111]">
                          {ln.purpose}
                        </p>
                        <p className="font-mono-code mt-1 text-[11px] font-medium whitespace-nowrap text-neutral-700">
                          DUE: {ln.due_date}
                        </p>
                        {ln.returned_at && (
                          <span className="font-mono-code mt-1 inline-block border border-[#111111] bg-[#B8FF65] px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#111111]">
                            RET: {ln.returned_at.slice(0, 10)} (
                            {ln.return_condition || "Baik"})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <LoanStatusBadge status={ln.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        {canManage ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            {ln.status === "BORROWED" && (
                              <button
                                type="button"
                                onClick={() => onOpenReturn(ln)}
                                className="brutal-btn-sm font-mono-code inline-flex items-center gap-1 bg-[#B8FF65] px-2.5 py-1.5 text-[11px] font-extrabold text-[#111111] uppercase"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                KEMBALIKAN
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenEdit(ln)}
                              title="Edit transaksi"
                              className="brutal-btn-sm bg-white p-1.5 text-[#111111] hover:bg-[#FFE600]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDelete(ln)}
                              title="Hapus transaksi"
                              className="brutal-btn-sm bg-[#FF2E00] p-1.5 text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="font-mono-code text-[11px] font-bold text-neutral-500 uppercase">
                            READ-ONLY
                          </span>
                        )}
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
