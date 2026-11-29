import { Cpu, Gauge, Package, Radar, Server } from "lucide-react";

export function StockStatusBadge({ available, total }) {
  if (available <= 0) {
    return (
      <span className="font-mono-code inline-flex items-center whitespace-nowrap border-2 border-[#111111] bg-[#FF2E00] px-2 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
        HABIS
      </span>
    );
  }
  if (available <= 2 || (total > 0 && available / total <= 0.25)) {
    return (
      <span className="font-mono-code inline-flex items-center whitespace-nowrap border-2 border-[#111111] bg-[#FFE600] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#111111] uppercase">
        MENIPIS
      </span>
    );
  }
  return (
    <span className="font-mono-code inline-flex items-center whitespace-nowrap border-2 border-[#111111] bg-[#B8FF65] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#111111] uppercase">
      TERSEDIA
    </span>
  );
}

export function StockBlocks({ available, total }) {
  const maxSegments = 12;
  const safeTotal = Math.max(0, total || 0);
  const safeAvail = Math.max(0, Math.min(safeTotal, available || 0));

  const segmentCount = safeTotal === 0 ? 1 : Math.min(safeTotal, maxSegments);
  const filledSegments =
    safeTotal === 0
      ? 0
      : safeTotal <= maxSegments
        ? safeAvail
        : Math.round((safeAvail / safeTotal) * maxSegments);

  const isOut = safeAvail <= 0;
  const isLow = !isOut && (safeAvail <= 2 || (safeTotal > 0 && safeAvail / safeTotal <= 0.25));
  const fillClass = isOut
    ? "bg-[#FF2E00]"
    : isLow
      ? "bg-[#FFE600]"
      : "bg-[#B8FF65]";

  return (
    <div
      className="flex items-center gap-1 border-2 border-[#111111] bg-[#ECE8DE] p-1"
      aria-label={`Stok ${safeAvail} dari ${safeTotal} unit`}
    >
      {Array.from({ length: segmentCount }).map((_, idx) => {
        const filled = idx < filledSegments;
        return (
          <span
            key={idx}
            className={`h-3 flex-1 border border-[#111111] ${
              filled ? fillClass : "bg-[#D5D0C3]"
            }`}
          />
        );
      })}
    </div>
  );
}

export function LoanStatusBadge({ status }) {
  if (status === "RETURNED") {
    return (
      <span className="font-mono-code inline-flex items-center border-2 border-[#111111] bg-[#B8FF65] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#111111] uppercase">
        RETURNED
      </span>
    );
  }
  return (
    <span className="font-mono-code inline-flex items-center border-2 border-[#111111] bg-[#FFE600] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#111111] uppercase">
      BORROWED
    </span>
  );
}

export function RoleBadge({ role }) {
  if (role === "asisten") {
    return (
      <span className="font-mono-code inline-flex items-center whitespace-nowrap border-2 border-[#111111] bg-[#0047FF] px-2 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
        ASISTEN LAB
      </span>
    );
  }
  return (
    <span className="font-mono-code inline-flex items-center whitespace-nowrap border-2 border-[#111111] bg-[#ECE8DE] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#111111] uppercase">
      MAHASISWA
    </span>
  );
}

export function ConditionBadge({ condition }) {
  if (condition === "Rusak Ringan") {
    return (
      <span className="font-mono-code inline-flex items-center border-2 border-[#111111] bg-[#FF2E00] px-2 py-0.5 text-[11px] font-bold text-white uppercase">
        {condition}
      </span>
    );
  }
  if (condition === "Perlu Kalibrasi") {
    return (
      <span className="font-mono-code inline-flex items-center border-2 border-[#111111] bg-[#FFE600] px-2 py-0.5 text-[11px] font-bold text-[#111111] uppercase">
        {condition}
      </span>
    );
  }
  return (
    <span className="font-mono-code inline-flex items-center border-2 border-[#111111] bg-white px-2 py-0.5 text-[11px] font-bold text-[#111111] uppercase">
      {condition || "Baik"}
    </span>
  );
}

export function CategoryIcon({ category, className = "h-4 w-4" }) {
  switch (category) {
    case "Microcontroller":
      return <Cpu className={className} />;
    case "Single-Board Computer":
      return <Server className={className} />;
    case "Sensor":
      return <Radar className={className} />;
    case "Alat Ukur":
      return <Gauge className={className} />;
    default:
      return <Package className={className} />;
  }
}
