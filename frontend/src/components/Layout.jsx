import {
  ArrowLeftRight,
  Boxes,
  ChevronDown,
  Cpu,
  Lock,
  RotateCcw,
  Terminal,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { RoleBadge } from "./StatusBadge";

export function Layout({
  activeTab,
  onNavigate,
  activeLoansCount = 0,
  onOpenRoleSwitcher,
  onRequestReset,
  children,
}) {
  const { activeUser, isAsisten, healthInfo } = useAuth();
  const isOnline = healthInfo?.status === "ok";

  const tabs = [
    {
      key: "catalog",
      index: "01",
      label: "KATALOG ALAT",
      mobileLabel: "KATALOG",
      icon: Cpu,
      locked: false,
    },
    {
      key: "loans",
      index: "02",
      label: "LOG PEMINJAMAN",
      mobileLabel: "PEMINJAMAN",
      icon: ArrowLeftRight,
      badge: activeLoansCount,
      locked: false,
    },
    {
      key: "equipments",
      index: "03",
      label: "INVENTARIS CRUD",
      mobileLabel: "INVENTARIS",
      icon: Boxes,
      locked: !isAsisten,
    },
    {
      key: "users",
      index: "04",
      label: "DATA USERS",
      mobileLabel: "USERS",
      icon: Users,
      locked: !isAsisten,
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden text-[#111111]">
      {/* Telemetry Strip */}
      <div className="border-b-2 border-[#111111] bg-[#111111] text-[#F4F1EA]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 text-[11px] sm:px-6">
          <div className="font-mono-code flex items-center gap-3 font-semibold tracking-wider uppercase">
            <span className="flex items-center gap-1.5 text-[#FFE600]">
              <Terminal className="h-3.5 w-3.5 shrink-0" />
              SYS // LABGEAR v2.0
            </span>
            <span className="hidden text-neutral-400 sm:inline">|</span>
            <span className="hidden text-neutral-300 sm:inline">
              STORE: PYTHON DICT / JSON (NO-DB)
            </span>
          </div>

          <div className="font-mono-code flex min-w-0 items-center gap-2 font-semibold uppercase">
            <span
              className={`inline-block h-2.5 w-2.5 shrink-0 border border-[#111111] ${
                isOnline ? "bg-[#B8FF65]" : "bg-[#FF2E00]"
              }`}
            />
            <span
              className={`truncate ${
                isOnline ? "text-[#B8FF65]" : "text-[#FF2E00]"
              }`}
            >
              NODE: {healthInfo?.instance_id || "OFFLINE"}
            </span>
          </div>
        </div>
      </div>

      {/* Command Masthead */}
      <header className="border-b-[3px] border-[#111111] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate("catalog")}
            className="flex items-center gap-3.5 text-left"
          >
            <div className="flex border-2 border-[#111111] shadow-[4px_4px_0_#111111]">
              <div className="flex h-11 w-11 items-center justify-center bg-[#111111] text-[#FFE600]">
                <Cpu className="h-6 w-6" />
              </div>
              <div className="flex h-11 items-center bg-[#FF5500] px-2.5 text-sm font-bold tracking-wider text-[#111111] uppercase">
                LG-09
              </div>
            </div>
            <div>
              <span className="block text-xl font-bold tracking-tight text-[#111111] uppercase sm:text-2xl">
                LABGEAR
              </span>
              <span className="font-mono-code block text-[11px] font-semibold tracking-wider text-neutral-600 uppercase">
                HARDWARE &amp; IOT INVENTORY BENCH
              </span>
            </div>
          </button>

          {/* Active Account Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenRoleSwitcher}
              className="brutal-btn flex items-center gap-3 bg-[#FFE600] px-3.5 py-2 text-left"
            >
              <div>
                <p className="font-mono-code text-[10px] font-bold tracking-wider text-[#111111]/75 uppercase">
                  AKUN AKTIF // {activeUser?.nim_nip || "---"}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#111111]">
                    {activeUser ? activeUser.name : "MEMUAT..."}
                  </span>
                  {activeUser && <RoleBadge role={activeUser.role} />}
                </div>
              </div>
              <div className="border-l-2 border-[#111111] pl-2.5">
                <ChevronDown className="h-4 w-4 text-[#111111]" />
              </div>
            </button>
          </div>
        </div>

        {/* Segmented Tab Strip */}
        <div className="border-t-[3px] border-[#111111] bg-[#ECE8DE]">
          <div className="mx-auto flex max-w-7xl flex-col items-stretch justify-between px-4 sm:px-6 lg:flex-row">
            <nav
              aria-label="Navigasi Utama"
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[2px] border-x-2 border-b-2 border-[#111111] bg-[#111111] sm:flex sm:gap-0 sm:border-x-0 sm:border-b-0 sm:border-l-2 sm:bg-transparent"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => onNavigate(tab.key)}
                    className={`flex min-w-0 items-center justify-between gap-1 px-2.5 py-2.5 text-[11px] font-bold tracking-wider uppercase transition-colors sm:justify-start sm:gap-2 sm:border-r-2 sm:border-[#111111] sm:px-4 sm:py-3 sm:text-xs ${
                      active
                        ? "bg-[#FFE600] text-[#111111] shadow-[inset_0_-4px_0_#111111]"
                        : "bg-[#ECE8DE] text-[#111111] hover:bg-white"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                      <span className="font-mono-code shrink-0 text-[10px] font-extrabold opacity-70 sm:text-[11px]">
                        [{tab.index}]
                      </span>
                      <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                      <span className="truncate sm:hidden">{tab.mobileLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span className="font-mono-code border-2 border-[#111111] bg-[#FF5500] px-1.5 py-0.2 text-[10px] font-extrabold text-[#111111]">
                          {tab.badge}
                        </span>
                      )}
                      {tab.locked && (
                        <Lock
                          className="h-3.5 w-3.5 text-[#0047FF]"
                          aria-label="Khusus Asisten Lab"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center justify-start gap-2 py-2 sm:justify-end lg:py-0">
              {isAsisten ? (
                <button
                  type="button"
                  onClick={onRequestReset}
                  className="brutal-btn-sm font-mono-code inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#111111] uppercase hover:bg-[#FF2E00] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  RESET DEMO
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenRoleSwitcher}
                  className="font-mono-code inline-flex items-center gap-1.5 border-2 border-[#111111] bg-white px-3 py-1.5 text-[11px] font-bold tracking-wider text-[#0047FF] uppercase hover:bg-[#0047FF] hover:text-white"
                >
                  <Lock className="h-3.5 w-3.5" />
                  MODE MHS • SWITCH KE ASISTEN
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
