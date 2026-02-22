// 📁 FILE LOCATION: btc-tipjar/apps/web/src/components/WalletProvider.tsx

"use client";
import { useXverseWallet, WalletState } from "@/hooks/useXverseWallet";

type WalletContextType = {
  wallet: WalletState;
  connect: () => Promise<void>;
  disconnect: () => void;
  connecting: boolean;
  error: string | null;
};

const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const walletHook = useXverseWallet();
  return (
    <WalletContext.Provider value={walletHook}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}