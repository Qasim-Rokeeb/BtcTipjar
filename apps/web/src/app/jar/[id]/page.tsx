// 📁 FILE LOCATION: btc-tipjar/apps/web/src/app/jar/[id]/page.tsx  (Individual Jar & Tipping page)
// NOTE: The folder is literally named [id] — square brackets included

"use client";
import Link from "next/link";
import { useWallet } from "@/components/WalletProvider";
import { useTipJarContract, JarData, TipData, formatBTC } from "@/hooks/useTipJarContract";
import {
  ArrowLeft, ExternalLink, Loader2, Zap, Send,
  Clock, TrendingUp, Users, Copy, Check, ArrowDownToLine,
} from "lucide-react";

function truncate(addr: string) {
  return addr.slice(0, 6) + "…" + addr.slice(-4);
}

function timeAgo(timestamp: bigint) {
  const now = Date.now() / 1000;
  const diff = now - Number(timestamp);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const PRESET_AMOUNTS = ["0.0001", "0.0005", "0.001", "0.005"];

export default function JarPage() {
  const params = useParams();
  const jarId = BigInt(params.id as string);
  const { wallet, connect, connecting } = useWallet();
  const { getJar, getJarTips, getWithdrawableBalance, sendTip, withdraw, loading, txHash, error } =
    useTipJarContract();

  const [jar, setJar] = useState<JarData | null>(null);
  const [tips, setTips] = useState<TipData[]>([]);
  const [withdrawable, setWithdrawable] = useState<bigint>(0n);
  const [pageLoading, setPageLoading] = useState(true);

  const [amount, setAmount] = useState("0.0001");
  const [message, setMessage] = useState("");
  const [tipped, setTipped] = useState(false);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isOwner =
    wallet.connected &&
    jar?.owner.toLowerCase() === wallet.btcAddress?.toLowerCase();

  const fetchData = async () => {
    try {
      const [jarData, tipsData, bal] = await Promise.all([
        getJar(jarId),
        getJarTips(jarId),
        getWithdrawableBalance(jarId),
      ]);
      setJar(jarData);
      setTips([...tipsData].reverse());
      setWithdrawable(bal);
    } catch (e) {
      console.error(e);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [jarId]);

  const handleTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    try {
      const hash = await sendTip(jarId, message, amount);
      setLastTxHash(hash ?? null);
      setTipped(true);
      setMessage("");
      await fetchData();
    } catch {}
  };

  const handleWithdraw = async () => {
    try {
      const hash = await withdraw(jarId);
      setLastTxHash(hash ?? null);
      await fetchData();
    } catch {}
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-bitcoin" />
      </div>
    );
  }

  if (!jar) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-6">
        <div>
          <div className="text-5xl mb-4">🫙</div>
          <h1 className="font-display font-bold text-2xl text-chalk mb-2">Jar not found</h1>
          <p className="text-chalk-dim mb-6">This jar doesn't exist on-chain.</p>
          <Link href="/" className="text-bitcoin hover:underline font-mono text-sm">← Back to all jars</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-6 py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-chalk-dim hover:text-chalk text-sm mb-10 transition-colors">
        <ArrowLeft size={14} /> All Jars
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ── Left: Jar info ─────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Header card */}
          <div className="relative p-8 rounded-3xl bg-graphite-2 border border-graphite-3 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-bitcoin/5 blur-3xl -translate-y-16 translate-x-16" />
            <div className="relative">
              <div className="flex items-start justify-between mb-6">
                <span className="text-6xl animate-float">{jar.emoji || "🫙"}</span>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-graphite-3 text-chalk-dim hover:text-chalk hover:border-bitcoin/30 text-xs font-mono transition-all"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? "Copied!" : "Share"}
                  </button>
                  <a
                    href={`https://blockscout.regtest.midl.xyz/address/${jar.owner}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-graphite-3 text-chalk-dim hover:text-chalk hover:border-bitcoin/30 text-xs font-mono transition-all"
                  >
                    <ExternalLink size={12} />
                    On-chain
                  </a>
                </div>
              </div>

              <h1 className="font-display font-extrabold text-3xl text-chalk mb-2">{jar.name}</h1>
              <p className="text-chalk-dim leading-relaxed mb-6">{jar.description || "No description."}</p>

              <div className="flex items-center gap-2 text-xs text-chalk-dim font-mono">
                <span>Owner:</span>
                <a
                  href={`https://blockscout.regtest.midl.xyz/address/${jar.owner}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-bitcoin hover:underline"
                >
                  {truncate(jar.owner)}
                </a>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-graphite-2 border border-graphite-3 text-center">
              <TrendingUp size={16} className="text-bitcoin mx-auto mb-2" />
              <p className="font-display font-bold text-lg text-bitcoin">₿ {formatBTC(jar.totalReceived)}</p>
              <p className="text-xs text-chalk-dim font-mono mt-0.5">Total Tipped</p>
            </div>
            <div className="p-4 rounded-2xl bg-graphite-2 border border-graphite-3 text-center">
              <Users size={16} className="text-chalk-dim mx-auto mb-2" />
              <p className="font-display font-bold text-lg text-chalk">{jar.tipCount.toString()}</p>
              <p className="text-xs text-chalk-dim font-mono mt-0.5">Supporters</p>
            </div>
            <div className="p-4 rounded-2xl bg-graphite-2 border border-graphite-3 text-center">
              <Clock size={16} className="text-chalk-dim mx-auto mb-2" />
              <p className="font-display font-bold text-lg text-chalk">#{jar.id.toString()}</p>
              <p className="text-xs text-chalk-dim font-mono mt-0.5">Jar ID</p>
            </div>
          </div>

          {/* Owner: withdraw panel */}
          {isOwner && (
            <div className="p-6 rounded-2xl bg-acid/5 border border-acid/20">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-chalk-dim font-mono uppercase tracking-widest">Available to Withdraw</p>
                  <p className="font-display font-bold text-2xl text-acid mt-1">₿ {formatBTC(withdrawable)}</p>
                </div>
                <button
                  onClick={handleWithdraw}
                  disabled={loading || withdrawable === 0n}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-acid text-onyx font-display font-bold hover:bg-acid-dim transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowDownToLine size={16} />}
                  Withdraw
                </button>
              </div>
              {lastTxHash && (
                <a
                  href={`https://blockscout.regtest.midl.xyz/tx/${lastTxHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-acid/70 hover:text-acid font-mono transition-colors"
                >
                  Tx: {lastTxHash.slice(0, 20)}… <ExternalLink size={10} />
                </a>
              )}
            </div>
          )}

          {/* Tips feed */}
          <div>
            <h2 className="font-display font-bold text-lg text-chalk mb-4">
              Recent Tips {tips.length > 0 && <span className="text-chalk-dim font-mono text-sm ml-2">({tips.length})</span>}
            </h2>
            {tips.length === 0 ? (
              <div className="text-center py-12 rounded-2xl bg-graphite-2 border border-graphite-3 border-dashed">
                <p className="text-chalk-dim text-sm">No tips yet — be the first!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tips.map((t, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-graphite-2 border border-graphite-3 animate-fade-in">
                    <div className="w-9 h-9 rounded-full bg-bitcoin/20 border border-bitcoin/30 flex items-center justify-center shrink-0 font-mono text-xs text-bitcoin font-bold">
                      ₿
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <a
                          href={`https://blockscout.regtest.midl.xyz/address/${t.tipper}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-chalk-dim font-mono hover:text-bitcoin transition-colors"
                        >
                          {truncate(t.tipper)}
                        </a>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-display font-bold text-bitcoin">₿ {formatBTC(t.amount)}</span>
                          <span className="text-chalk-dim font-mono">{timeAgo(t.timestamp)}</span>
                        </div>
                      </div>
                      {t.message && (
                        <p className="text-sm text-chalk leading-relaxed">{t.message}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Tip form ────────────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="sticky top-24">
            <div className="p-6 rounded-3xl bg-graphite-2 border border-graphite-3">
              {tipped && lastTxHash ? (
                <div className="text-center py-4 animate-slide-up">
                  <div className="w-16 h-16 rounded-full bg-acid/20 border border-acid/40 flex items-center justify-center mx-auto mb-4">
                    <Check size={28} className="text-acid" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-chalk mb-2">Tip sent! ⚡</h3>
                  <p className="text-chalk-dim text-sm mb-5">Your tip is confirmed on-chain via Midl.</p>
                  <a
                    href={`https://blockscout.regtest.midl.xyz/tx/${lastTxHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-bitcoin/30 text-bitcoin text-sm font-mono hover:bg-bitcoin/10 transition-all mb-3"
                  >
                    View on Blockscout <ExternalLink size={12} />
                  </a>
                  <button
                    onClick={() => setTipped(false)}
                    className="w-full py-2.5 rounded-xl bg-bitcoin text-onyx font-display font-bold hover:bg-bitcoin-dark transition-all"
                  >
                    Send Another Tip
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="font-display font-bold text-xl text-chalk mb-1">
                    Tip {jar.emoji} {jar.name}
                  </h2>
                  <p className="text-chalk-dim text-sm mb-6">Real BTC, on-chain. Powered by Midl.</p>

                  {!wallet.connected ? (
                    <button
                      onClick={connect}
                      disabled={connecting}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-bitcoin text-onyx font-display font-bold hover:bg-bitcoin-dark transition-all glow-bitcoin"
                    >
                      <Zap size={18} />
                      {connecting ? "Connecting…" : "Connect Xverse to Tip"}
                    </button>
                  ) : (
                    <form onSubmit={handleTip} className="space-y-5">
                      {/* Preset amounts */}
                      <div>
                        <label className="block text-xs text-chalk-dim font-mono uppercase tracking-widest mb-2">
                          Amount (BTC)
                        </label>
                        <div className="grid grid-cols-4 gap-2 mb-3">
                          {PRESET_AMOUNTS.map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setAmount(p)}
                              className={`py-2 rounded-lg text-xs font-mono transition-all ${
                                amount === p
                                  ? "bg-bitcoin text-onyx font-bold"
                                  : "bg-graphite-3 border border-graphite-3 text-chalk-dim hover:border-bitcoin/40"
                              }`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                        <input
                          type="number"
                          step="0.00000001"
                          min="0.00000001"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="midl-input w-full px-4 py-3 rounded-xl bg-graphite-3 border border-graphite-3 text-chalk font-mono transition-all"
                        />
                      </div>

                      {/* Message */}
                      <div>
                        <label className="block text-xs text-chalk-dim font-mono uppercase tracking-widest mb-2">
                          Message (optional)
                        </label>
                        <textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          maxLength={280}
                          rows={3}
                          placeholder="Say something nice… or just let the sats speak 🤙"
                          className="midl-input w-full px-4 py-3 rounded-xl bg-graphite-3 border border-graphite-3 text-chalk placeholder:text-chalk-dim/40 font-body transition-all resize-none text-sm"
                        />
                      </div>

                      {error && (
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                          ⚠ {error}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-bitcoin text-onyx font-display font-bold text-lg hover:bg-bitcoin-dark transition-all glow-bitcoin disabled:opacity-50"
                      >
                        {loading ? (
                          <><Loader2 size={18} className="animate-spin" /> Sending…</>
                        ) : (
                          <><Send size={18} /> Send ₿ {amount}</>
                        )}
                      </button>

                      <p className="text-xs text-chalk-dim text-center font-mono">
                        Transaction confirmed on Midl Regtest · Blockscout verifiable
                      </p>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}