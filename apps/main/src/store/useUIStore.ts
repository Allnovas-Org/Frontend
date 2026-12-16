import { create } from 'zustand';

interface UIState {
  pendingJobSearch: string | null;
  openSearchSignin: (keyword: string) => void;
  // Modals
  isSignupModalOpen: boolean;
  isSigninModalOpen: boolean;
  isSidebarOpen: boolean;

  // Actions
  openSignupModal: () => void;
  closeSignupModal: () => void;
  openSigninModal: () => void;
  closeSigninModal: () => void;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  openSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Initial state
  pendingJobSearch: null,
  openSearchSignin: (keyword) => set({
    pendingJobSearch: keyword,
    isSigninModalOpen: true,
  }),
  isSignupModalOpen: false,
  isSigninModalOpen: false,
  isSidebarOpen: false,

  // Modal actions
  openSignupModal: () => set({ isSignupModalOpen: true }),
  closeSignupModal: () => set({ isSignupModalOpen: false }),
  openSigninModal: () => set({ isSigninModalOpen: true, pendingJobSearch: null }),
  closeSigninModal: () => set({ isSigninModalOpen: false, pendingJobSearch: null }),

  // Sidebar actions
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  closeSidebar: () => set({ isSidebarOpen: false }),
  openSidebar: () => set({ isSidebarOpen: true }),
}));