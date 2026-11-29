import { useMemo, useState } from "react";
import { ArrowUpRight, MapPin, Search } from "lucide-react";
import {
  CategoryIcon,
  ConditionBadge,
  StockBlocks,
  StockStatusBadge,
} from "../components/StatusBadge";

const CATEGORIES = [
  "Semua Kategori",
  "Microcontroller",
  "Single-Board Computer",
  "Sensor",
  "Alat Ukur",
  "Komponen & Aksesori",
];

export function DashboardCatalogPage({
  summary,
  equipments,
  loading,
  onOpenBorrow,
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua Kategori");
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtered = useMemo(() => {
    return equipments.filter((eq) => {
      if (category !== "Semua Kategori" && eq.category !== category) {
        return false;
      }
      if (availableOnly && eq.available_stock <= 0) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          eq.name.toLowerCase().includes(q) ||
          eq.code.toLowerCase().includes(q) ||
          eq.location.toLowerCase().includes(q) ||
          eq.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [equipments, category, availableOnly, search]);

  const kpis = [
    {
      index: "01",
      label: "JENIS ALAT LAB",
      value: String(summary?.total_equipments ?? equipments.length).padStart(2, "0"),
      sub: `${summary?.total_units ?? 0} TOTAL UNIT TERDAFTAR`,
      stripClass: "bg-[#ECE8DE]",
    },
    {
      index: "02",
      label: "UNIT TERSEDIA",
      value: String(summary?.available_units ?? 0).padStart(2, "0"),
      sub: "SIAP DIPINJAM SAAT INI",
      stripClass: "bg-[#B8FF65]",
    },
    {
      index: "03",
      label: "PINJAMAN AKTIF",
      value: String(summary?.active_loans_count ?? 0).padStart(2, "0"),
      sub: `${summary?.borrowed_units ?? 0} UNIT SEDANG KELUAR`,
      stripClass: "bg-[#FFE600]",
    },
    {
      index: "04",
      label: "TOTAL PENGGUNA",
      value: String(summary?.total_users ?? 0).padStart(2, "0"),
      sub: `${summary?.mahasiswa_count ?? 0} MHS • ${summary?.asisten_count ?? 0} ASISTEN`,
      stripClass: "bg-[#0047FF] text-white",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 border-b-[3px] border-[#111111] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-code text-xs font-bold tracking-widest text-[#0047FF] uppercase">
            MODULE 01 // INVENTORY TELEMETRY &amp; CATALOG
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111111] uppercase sm:text-3xl">
            KATALOG ALAT PRAKTIKUM &amp; IOT
          </h1>
        </div>
        <p className="font-mono-code w-fit border-2 border-[#111111] bg-white px-3 py-1 text-xs font-bold text-[#111111]">
          MENAMPILKAN: {filtered.length} / {equipments.length} ITEM
        </p>
      </div>

      {/* Exposed-Grid KPI Strip */}
      <section
        aria-label="Ringkasan Statistik Lab"
        className="grid grid-cols-1 gap-[3px] border-[3px] border-[#111111] bg-[#111111] shadow-[6px_6px_0_#111111] sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <div key={kpi.index} className="flex flex-col justify-between bg-white">
            <div
              className={`flex items-center justify-between border-b-2 border-[#111111] px-4 py-1.5 ${kpi.stripClass}`}
            >
              <span className="font-mono-code text-[11px] font-extrabold tracking-wider uppercase">
                {kpi.index} // {kpi.label}
              </span>
            </div>
            <div className="p-4">
              <p className="font-mono-code text-4xl font-extrabold tracking-tight text-[#111111]">
                {kpi.value}
              </p>
              <p className="font-mono-code mt-2 text-[11px] font-semibold tracking-wide text-neutral-600 uppercase">
                {kpi.sub}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Brutalist Search & Filter Bar */}
      <section className="brutal-card flex flex-col gap-3 bg-[#ECE8DE] p-3.5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#111111]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode alat (EQ-ESP32), nama hardware, atau lokasi rak..."
            className="brutal-input w-full py-2 pr-3 pl-9 text-sm font-medium placeholder:text-neutral-500"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="brutal-input px-3 py-2 text-sm font-bold"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <label className="flex cursor-pointer items-center gap-2 border-2 border-[#111111] bg-white px-3.5 py-2 text-xs font-bold tracking-wider uppercase select-none hover:bg-[#FFF9D6]">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="h-4 w-4 accent-[#FF5500]"
          />
          HANYA TERSEDIA
        </label>
      </section>

      {/* Hardware Spec-Sheet Cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="h-64 border-2 border-[#111111] bg-[#ECE8DE] p-5 shadow-[4px_4px_0_#111111]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="brutal-panel p-10 text-center">
          <p className="text-base font-bold text-[#111111] uppercase">
            TIDAK ADA PERANGKAT YANG COCOK DENGAN FILTER.
          </p>
          <p className="font-mono-code mt-1 text-xs text-neutral-600">
            Ubah kata kunci pencarian atau pilih kategori lain.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((eq) => {
            const outOfStock = eq.available_stock <= 0;
            return (
              <article
                key={eq.id}
                className="brutal-card flex flex-col justify-between"
              >
                {/* Spec-Sheet Header Strip */}
                <div>
                  <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#111111] px-4 py-2 text-[#F4F1EA]">
                    <div className="flex items-center gap-2">
                      <CategoryIcon
                        category={eq.category}
                        className="h-4 w-4 text-[#FFE600]"
                      />
                      <span className="font-mono-code text-xs font-extrabold tracking-wider text-[#FFE600]">
                        {eq.code}
                      </span>
                    </div>
                    <StockStatusBadge
                      available={eq.available_stock}
                      total={eq.total_stock}
                    />
                  </div>

                  {/* Spec Body */}
                  <div className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-code border border-[#111111] bg-[#ECE8DE] px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                        {eq.category}
                      </span>
                      <span className="font-mono-code flex items-center gap-1 text-[11px] font-semibold text-neutral-700">
                        <MapPin className="h-3.5 w-3.5 text-[#0047FF]" />
                        {eq.location}
                      </span>
                    </div>

                    <h2 className="mt-3 text-lg leading-snug font-bold text-[#111111]">
                      {eq.name}
                    </h2>

                    {eq.description && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-700">
                        {eq.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Telemetry & CTA Footer */}
                <div className="border-t-2 border-[#111111] bg-[#FAF8F3] p-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono-code text-[11px] font-bold tracking-wider text-neutral-700 uppercase">
                      UNIT TERSEDIA
                    </span>
                    <span className="font-mono-code text-sm font-extrabold text-[#111111]">
                      {String(eq.available_stock).padStart(2, "0")} /{" "}
                      {String(eq.total_stock).padStart(2, "0")}
                    </span>
                  </div>

                  <StockBlocks
                    available={eq.available_stock}
                    total={eq.total_stock}
                  />

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <ConditionBadge condition={eq.condition} />
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => onOpenBorrow(eq)}
                      className={`brutal-btn-sm inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold tracking-wider uppercase ${
                        outOfStock
                          ? "cursor-not-allowed bg-[#ECE8DE] text-neutral-500 shadow-none"
                          : "bg-[#FF5500] text-[#111111]"
                      }`}
                    >
                      {outOfStock ? (
                        "STOK HABIS"
                      ) : (
                        <>
                          PINJAM ALAT
                          <ArrowUpRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
