import { useCallback, useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { api } from "./services/api";
import { Layout } from "./components/Layout";
import { ToastContainer } from "./components/Toast";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { RoleSwitcherModal } from "./components/RoleSwitcherModal";
import { BorrowModal } from "./components/BorrowModal";
import { EquipmentFormModal } from "./components/EquipmentFormModal";
import { UserFormModal } from "./components/UserFormModal";
import { LoanEditModal } from "./components/LoanEditModal";
import { ReturnLoanModal } from "./components/ReturnLoanModal";
import { DashboardCatalogPage } from "./pages/DashboardCatalogPage";
import { LoansPage } from "./pages/LoansPage";
import { EquipmentsAdminPage } from "./pages/EquipmentsAdminPage";
import { UsersAdminPage } from "./pages/UsersAdminPage";

function tabFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  if (hash === "loans" || hash === "equipments" || hash === "users") {
    return hash;
  }
  return "catalog";
}

function LabGearShell() {
  const { users, refreshUsers, refreshHealth, switchUser } = useAuth();

  const [activeTab, setActiveTab] = useState(tabFromHash);
  const [summary, setSummary] = useState(null);
  const [equipments, setEquipments] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [toasts, setToasts] = useState([]);
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const [borrowState, setBorrowState] = useState({
    open: false,
    equipment: null,
  });
  const [equipmentModal, setEquipmentModal] = useState({
    open: false,
    item: null,
  });
  const [userModal, setUserModal] = useState({
    open: false,
    item: null,
  });
  const [loanEditModal, setLoanEditModal] = useState({
    open: false,
    loan: null,
  });
  const [returnModal, setReturnModal] = useState({
    open: false,
    loan: null,
  });
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    message: "",
    confirmLabel: "",
    danger: false,
    loading: false,
    onConfirm: null,
  });

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({ type = "info", title, message }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const refreshAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [sumData, eqData, lnData] = await Promise.all([
        api.getDashboardSummary(),
        api.listEquipments(),
        api.listLoans(),
      ]);
      setSummary(sumData);
      setEquipments(eqData);
      setLoans(lnData);
      await Promise.all([refreshUsers(), refreshHealth()]);
    } catch (err) {
      notify({
        type: "error",
        title: "Gagal Memuat Data",
        message: err.message,
      });
    } finally {
      setLoadingData(false);
    }
  }, [notify, refreshHealth, refreshUsers]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  useEffect(() => {
    const onHashChange = () => setActiveTab(tabFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function handleNavigate(tabKey) {
    setActiveTab(tabKey);
    window.location.hash = tabKey === "catalog" ? "#/" : `#/${tabKey}`;
  }

  function closeConfirm() {
    setConfirmState((prev) => ({ ...prev, open: false, loading: false }));
  }

  function handleRequestDeleteLoan(loan) {
    const restoreNote =
      loan.status === "BORROWED"
        ? ` Karena transaksi masih berstatus BORROWED, ${loan.quantity} unit ${loan.equipment?.name} akan otomatis dikembalikan ke stok tersedia.`
        : "";
    setConfirmState({
      open: true,
      title: `Hapus Transaksi ${loan.loan_code}?`,
      message: `Data transaksi peminjaman ini akan dihapus dari memori.${restoreNote}`,
      confirmLabel: "Ya, Hapus Transaksi",
      danger: true,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await api.deleteLoan(loan.id);
          notify({
            type: "success",
            title: "Transaksi Dihapus",
            message: res.message,
          });
          closeConfirm();
          await refreshAllData();
        } catch (err) {
          closeConfirm();
          notify({ type: "error", title: "Gagal Menghapus", message: err.message });
        }
      },
    });
  }

  function handleRequestDeleteEquipment(eq) {
    setConfirmState({
      open: true,
      title: `Hapus Alat ${eq.code}?`,
      message: `Perangkat "${eq.name}" akan dihapus dari inventaris laboratorium.`,
      confirmLabel: "Ya, Hapus Alat",
      danger: true,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await api.deleteEquipment(eq.id);
          notify({
            type: "success",
            title: "Alat Dihapus",
            message: res.message,
          });
          closeConfirm();
          await refreshAllData();
        } catch (err) {
          closeConfirm();
          notify({ type: "error", title: "Gagal Menghapus", message: err.message });
        }
      },
    });
  }

  function handleRequestDeleteUser(user) {
    setConfirmState({
      open: true,
      title: `Hapus Pengguna ${user.name}?`,
      message: `Akun dengan NIM/NIP ${user.nim_nip} akan dihapus dari daftar pengguna.`,
      confirmLabel: "Ya, Hapus Pengguna",
      danger: true,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await api.deleteUser(user.id);
          notify({
            type: "success",
            title: "Pengguna Dihapus",
            message: res.message,
          });
          closeConfirm();
          await refreshAllData();
        } catch (err) {
          closeConfirm();
          notify({ type: "error", title: "Gagal Menghapus", message: err.message });
        }
      },
    });
  }

  function handleRequestReset() {
    setConfirmState({
      open: true,
      title: "Reset Data Demo ke Awal?",
      message:
        "Seluruh perubahan pada Users, Equipments, dan Loans di memori JSON/dict akan dikembalikan ke data seed awal.",
      confirmLabel: "Ya, Reset Data",
      danger: false,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await api.resetDemoData();
          notify({
            type: "info",
            title: "Data Demo Direset",
            message: res.message,
          });
          closeConfirm();
          await refreshAllData();
        } catch (err) {
          closeConfirm();
          notify({ type: "error", title: "Gagal Reset", message: err.message });
        }
      },
    });
  }

  async function handleQuickUseAccount(user) {
    try {
      const switched = await switchUser({ user_id: user.id });
      notify({
        type: "success",
        title: "Akun Aktif Diganti",
        message: `Aktif sebagai ${switched.name} (${switched.role === "asisten" ? "Asisten Lab" : "Mahasiswa"}).`,
      });
    } catch (err) {
      notify({ type: "error", title: "Gagal Ganti Akun", message: err.message });
    }
  }

  return (
    <>
      <Layout
        activeTab={activeTab}
        onNavigate={handleNavigate}
        activeLoansCount={summary?.active_loans_count ?? 0}
        onOpenRoleSwitcher={() => setRoleModalOpen(true)}
        onRequestReset={handleRequestReset}
      >
        {activeTab === "catalog" && (
          <DashboardCatalogPage
            summary={summary}
            equipments={equipments}
            loading={loadingData}
            onOpenBorrow={(eq) => setBorrowState({ open: true, equipment: eq })}
          />
        )}

        {activeTab === "loans" && (
          <LoansPage
            loans={loans}
            loading={loadingData}
            onOpenNewBorrow={() => setBorrowState({ open: true, equipment: null })}
            onOpenReturn={(loan) => setReturnModal({ open: true, loan })}
            onOpenEdit={(loan) => setLoanEditModal({ open: true, loan })}
            onRequestDelete={handleRequestDeleteLoan}
          />
        )}

        {activeTab === "equipments" && (
          <EquipmentsAdminPage
            equipments={equipments}
            loading={loadingData}
            onOpenCreate={() => setEquipmentModal({ open: true, item: null })}
            onOpenEdit={(item) => setEquipmentModal({ open: true, item })}
            onRequestDelete={handleRequestDeleteEquipment}
            onOpenRoleSwitcher={() => setRoleModalOpen(true)}
          />
        )}

        {activeTab === "users" && (
          <UsersAdminPage
            users={users}
            loading={loadingData}
            onOpenCreate={() => setUserModal({ open: true, item: null })}
            onOpenEdit={(item) => setUserModal({ open: true, item })}
            onRequestDelete={handleRequestDeleteUser}
            onQuickUseAccount={handleQuickUseAccount}
            onOpenRoleSwitcher={() => setRoleModalOpen(true)}
          />
        )}
      </Layout>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <RoleSwitcherModal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        notify={notify}
      />

      <BorrowModal
        open={borrowState.open}
        preselectedEquipment={borrowState.equipment}
        equipments={equipments}
        onClose={() => setBorrowState({ open: false, equipment: null })}
        onSuccess={refreshAllData}
        notify={notify}
      />

      <EquipmentFormModal
        open={equipmentModal.open}
        editingItem={equipmentModal.item}
        onClose={() => setEquipmentModal({ open: false, item: null })}
        onSuccess={refreshAllData}
        notify={notify}
      />

      <UserFormModal
        open={userModal.open}
        editingItem={userModal.item}
        onClose={() => setUserModal({ open: false, item: null })}
        onSuccess={refreshAllData}
        notify={notify}
      />

      <LoanEditModal
        open={loanEditModal.open}
        loan={loanEditModal.loan}
        onClose={() => setLoanEditModal({ open: false, loan: null })}
        onSuccess={refreshAllData}
        notify={notify}
      />

      <ReturnLoanModal
        open={returnModal.open}
        loan={returnModal.loan}
        onClose={() => setReturnModal({ open: false, loan: null })}
        onSuccess={refreshAllData}
        notify={notify}
      />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        danger={confirmState.danger}
        loading={confirmState.loading}
        onConfirm={confirmState.onConfirm}
        onCancel={closeConfirm}
      />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LabGearShell />
    </AuthProvider>
  );
}
