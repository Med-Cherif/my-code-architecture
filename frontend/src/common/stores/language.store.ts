import { create } from "zustand";

interface LanguageStore {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const useLanguageStore = create<LanguageStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));
