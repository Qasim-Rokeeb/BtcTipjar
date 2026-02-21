// 📁 FILE LOCATION: btc-tipjar/apps/web/src/hooks/useXverseWallet.ts

"use client";
import Wallet, {
  AddressPurpose,
  BitcoinNetworkType,
  getAddress,
  signTransaction,
} from "sats-connect";

export type WalletState = {
  connected: boolean;
  btcAddress: string | null;
  ordinalsAddress: string | null;
  evmAddress: string | null; // Midl derives an EVM address from your BTC key
};

const MIDL_NETWORK = BitcoinNetworkType.Regtest;

export function useXverseWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    btcAddress: null,
    ordinalsAddress: null,
    evmAddress: null,
  });
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore session from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("xverse_wallet");
    if (saved) {
      try {
        setWallet(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);

    try {
      await getAddress({
        payload: {
          purposes: [AddressPurpose.Payment, AddressPurpose.Ordinals],
          message: "Connect to BTC Tip Jar — powered by Midl",
          network: { type: MIDL_NETWORK },
        },
        onFinish: (response) => {
          const payment  = response.addresses.find(a => a.purpose === AddressPurpose.Payment);
          const ordinals = response.addresses.find(a => a.purpose === AddressPurpose.Ordinals);

          // Midl maps your Bitcoin payment address to an EVM-compatible address.
          // The EVM address is used for contract interactions via wagmi/viem.
          // In production, call Midl's address mapping API; here we store btcAddress
          // and use it as the EVM account identifier.
          const state: WalletState = {
            connected: true,
            btcAddress: payment?.address ?? null,
            ordinalsAddress: ordinals?.address ?? null,
            evmAddress: null, // populated after Midl address resolution
          };

          setWallet(state);
          localStorage.setItem("xverse_wallet", JSON.stringify(state));
        },
        onCancel: () => {
          setError("Wallet connection cancelled.");
        },
      });
    } catch (err: any) {
      setError(err?.message ?? "Failed to connect wallet.");
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setWallet({
      connected: false,
      btcAddress: null,
      ordinalsAddress: null,
      evmAddress: null,
    });
    localStorage.removeItem("xverse_wallet");
  }, []);

  return { wallet, connect, disconnect, connecting, error };
}