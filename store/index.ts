import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Transaction, Role, FilterState } from "@/types";
import { mockTransactions } from "@/lib/mock-data";

interface AppState {
  // Role
  role: Role;
  setRole: (role: Role) => void;

  // Theme
  theme: "light" | "dark";
  toggleTheme: () => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, t: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Filters
  filters: FilterState;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;

  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const defaultFilters: FilterState = {
  search: "",
  type: "all",
  category: "all",
  dateFrom: "",
  dateTo: "",
  sortBy: "date",
  sortOrder: "desc",
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      role: "admin",
      setRole: (role) => set({ role }),

      theme: "light",
      toggleTheme: () => set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),

      transactions: mockTransactions,
      addTransaction: (t) => {
        const id = `txn-${Date.now()}`;
        set((s) => ({ transactions: [{ ...t, id }, ...s.transactions] }));
      },
      updateTransaction: (id, update) => {
        set((s) => ({
          transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...update } : t)),
        }));
      },
      deleteTransaction: (id) => {
        set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) }));
      },

      filters: defaultFilters,
      setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
      resetFilters: () => set({ filters: defaultFilters }),

      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: "finance-dashboard-storage",
      partialize: (s) => ({ role: s.role, theme: s.theme, transactions: s.transactions }),
    }
  )
);
