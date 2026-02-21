// 📁 FILE LOCATION: btc-tipjar/apps/web/src/hooks/useTipJarContract.ts

"use client";
import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
  parseEther,
  formatEther,
} from "viem";
import { MIDL_REGTEST_CHAIN, TIPJAR_ABI, CONTRACT_ADDRESS } from "@/lib/contract";

// ─── Public read client (no wallet needed) ───────────────────
export const publicClient = createPublicClient({
  chain: MIDL_REGTEST_CHAIN,
  transport: http("https://rpc.regtest.midl.xyz"),
});

export type JarData = {
  id: bigint;
  owner: string;
  name: string;
  description: string;
  emoji: string;
  totalReceived: bigint;
  tipCount: bigint;
  exists: boolean;
};

export type TipData = {
  tipper: string;
  amount: bigint;
  message: string;
  timestamp: bigint;
};

export function useTipJarContract() {
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Get wallet client from injected provider (MetaMask / Xverse EVM extension)
  const getWalletClient = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      throw new Error("No EVM provider found. Make sure Xverse or another wallet is connected.");
    }
    const [account] = await window.ethereum.request({ method: "eth_requestAccounts" });
    return {
      client: createWalletClient({
        chain: MIDL_REGTEST_CHAIN,
        transport: custom(window.ethereum),
      }),
      account: account as `0x${string}`,
    };
  }, []);

  // ── READ ────────────────────────────────────────────────────

  const getAllJars = useCallback(async (): Promise<JarData[]> => {
    const data = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: TIPJAR_ABI,
      functionName: "getAllJars",
    });
    return data as JarData[];
  }, []);

  const getJar = useCallback(async (jarId: bigint): Promise<JarData> => {
    const data = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: TIPJAR_ABI,
      functionName: "getJar",
      args: [jarId],
    });
    return data as JarData;
  }, []);

  const getJarTips = useCallback(async (jarId: bigint): Promise<TipData[]> => {
    const data = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: TIPJAR_ABI,
      functionName: "getJarTips",
      args: [jarId],
    });
    return data as TipData[];
  }, []);

  const getWithdrawableBalance = useCallback(async (jarId: bigint): Promise<bigint> => {
    const data = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: TIPJAR_ABI,
      functionName: "withdrawableBalance",
      args: [jarId],
    });
    return data as bigint;
  }, []);

  // ── WRITE ───────────────────────────────────────────────────

  const createJar = useCallback(
    async (name: string, description: string, emoji: string) => {
      setLoading(true);
      setError(null);
      setTxHash(null);
      try {
        const { client, account } = await getWalletClient();
        const hash = await client.writeContract({
          address: CONTRACT_ADDRESS,
          abi: TIPJAR_ABI,
          functionName: "createJar",
          args: [name, description, emoji],
          account,
        });
        setTxHash(hash);
        // Wait for confirmation
        await publicClient.waitForTransactionReceipt({ hash });
        return hash;
      } catch (err: any) {
        setError(err?.message ?? "Transaction failed");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [getWalletClient]
  );

  const sendTip = useCallback(
    async (jarId: bigint, message: string, amountBTC: string) => {
      setLoading(true);
      setError(null);
      setTxHash(null);
      try {
        const { client, account } = await getWalletClient();
        const hash = await client.writeContract({
          address: CONTRACT_ADDRESS,
          abi: TIPJAR_ABI,
          functionName: "tip",
          args: [jarId, message],
          value: parseEther(amountBTC),
          account,
        });
        setTxHash(hash);
        await publicClient.waitForTransactionReceipt({ hash });
        return hash;
      } catch (err: any) {
        setError(err?.message ?? "Transaction failed");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [getWalletClient]
  );

  const withdraw = useCallback(
    async (jarId: bigint) => {
      setLoading(true);
      setError(null);
      setTxHash(null);
      try {
        const { client, account } = await getWalletClient();
        const hash = await client.writeContract({
          address: CONTRACT_ADDRESS,
          abi: TIPJAR_ABI,
          functionName: "withdraw",
          args: [jarId],
          account,
        });
        setTxHash(hash);
        await publicClient.waitForTransactionReceipt({ hash });
        return hash;
      } catch (err: any) {
        setError(err?.message ?? "Transaction failed");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [getWalletClient]
  );

  return {
    getAllJars,
    getJar,
    getJarTips,
    getWithdrawableBalance,
    createJar,
    sendTip,
    withdraw,
    loading,
    txHash,
    error,
  };
}

// Utility: format wei → readable BTC string
export function formatBTC(wei: bigint, decimals = 8): string {
  return Number(formatEther(wei)).toFixed(decimals).replace(/\.?0+$/, "");
}