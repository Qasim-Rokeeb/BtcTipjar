// 📁 FILE LOCATION: btc-tipjar/apps/web/src/app/page.tsx  (Homepage)

"use client";
import { useTipJarContract, JarData, formatBTC } from "@/hooks/useTipJarContract";
import { ArrowRight, Plus, Zap, TrendingUp, Users, RefreshCw } from "lucide-react";

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-4 rounded-2xl bg-graphite-2 border border-graphite-3">
      <span className="font-display text-2xl font-bold text-bitcoin">{value}</span>
      <span className="text-xs text-chalk-dim mt-1 font-mono uppercase tracking-widest">{label}</span>
    </div>
  );
}

function JarCard({ jar }: { jar: JarData }) {
  return (
    <Link href={`/jar/${jar.id.toString()}`}>
      <div className="jar-card group relative p-6 rounded-2xl bg-graphite-2 border border-graphite-3 cursor-pointer overflow-hidden">
        {/* Background accent */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-bitcoin/5 blur-2xl -translate-y-8 translate-x-8 group-hover:bg-bitcoin/10 transition-colors" />

        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div className="text-4xl">{jar.emoji || "🫙"}</div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-acid/10 border border-acid/20">
              <div className="w-1.5 h-1.5 rounded-full bg-acid" />
              <span className="text-acid text-xs font-mono">LIVE</span>
            </div>
          </div>

          <h3 className="font-display font-bold text-lg text-chalk mb-1 truncate">
            {jar.name}
          </h3>
          <p className="text-sm text-chalk-dim line-clamp-2 mb-5 leading-relaxed">
            {jar.description || "No description."}
          </p>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-chalk-dim font-mono uppercase tracking-widest">Total tips</p>
              <p className="font-display font-bold text-bitcoin mt-0.5">
                ₿ {formatBTC(jar.totalReceived)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-chalk-dim font-mono uppercase tracking-widest">Supporters</p>
              <p className="font-display font-bold text-chalk mt-0.5">{jar.tipCount.toString()}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1 text-bitcoin text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity">
            <span>Send a tip</span>
            <ArrowRight size={12} />
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const { wallet, connect, connecting } = useWallet();
  const { getAllJars } = useTipJarContract();
  const [jars, setJars] = useState<JarData[]>([]);
  const [loadingJars, setLoadingJars] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchJars = async (silent = false) => {
    if (!silent) setLoadingJars(true);
    else setRefreshing(true);
    try {
      const data = await getAllJars();
      setJars([...data].reverse()); // newest first
    } catch (e) {
      console.error("Failed to fetch jars:", e);
    } finally {
      setLoadingJars(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchJars();
  }, []);

  const totalTips = jars.reduce((acc, j) => acc + j.totalReceived, 0n);
  const totalSupporters = jars.reduce((acc, j) => acc + j.tipCount, 0n);

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative grid-bg overflow-hidden">
        {/* Radial glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full bg-bitcoin/5 blur-[120px]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-bitcoin/30 bg-bitcoin/10 mb-8">
            <Zap size={12} className="text-bitcoin" />
            <span className="text-bitcoin text-xs font-mono uppercase tracking-widest">
              Powered by Midl × Xverse
            </span>
          </div>

          <h1 className="font-display font-extrabold text-5xl md:text-7xl text-chalk mb-6 leading-[1.05]">
            Tip in real{" "}
            <span className="text-bitcoin text-glow-bitcoin">Bitcoin</span>
            <br />
            no bridges.
          </h1>

          <p className="text-chalk-dim text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-body">
            Create a public tip jar. Share the link. Receive BTC tips on-chain — confirmed on Bitcoin, powered by the Midl execution layer.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {wallet.connected ? (
              <Link
                href="/create"
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-bitcoin text-onyx font-display font-bold text-lg hover:bg-bitcoin-dark transition-all glow-bitcoin"
              >
                <Plus size={20} />
                Create your Jar
              </Link>
            ) : (
              <button
                onClick={connect}
                disabled={connecting}
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-bitcoin text-onyx font-display font-bold text-lg hover:bg-bitcoin-dark transition-all glow-bitcoin disabled:opacity-60"
              >
                <Zap size={20} />
                {connecting ? "Connecting…" : "Connect Xverse to Start"}
              </button>
            )}
            <a
              href="#jars"
              className="flex items-center gap-2 px-8 py-4 rounded-2xl border border-graphite-3 text-chalk-dim hover:text-chalk hover:border-bitcoin/30 transition-all font-display font-semibold text-lg"
            >
              Browse Jars
              <ArrowRight size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────── */}
      {jars.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 -mt-6 mb-12">
          <div className="grid grid-cols-3 gap-4">
            <StatPill label="Active Jars" value={jars.length.toString()} />
            <StatPill label="Total BTC Tipped" value={`₿ ${formatBTC(totalTips)}`} />
            <StatPill label="Total Supporters" value={totalSupporters.toString()} />
          </div>
        </section>
      )}

      {/* ── Jar Grid ─────────────────────────────────────────── */}
      <section id="jars" className="max-w-6xl mx-auto px-6 pb-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl text-chalk">
              All Tip Jars
            </h2>
            <p className="text-chalk-dim text-sm mt-1 font-mono">
              On-chain · Midl Regtest
            </p>
          </div>
          <button
            onClick={() => fetchJars(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors"
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loadingJars ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 rounded-2xl bg-graphite-2 border border-graphite-3 animate-pulse" />
            ))}
          </div>
        ) : jars.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-6">🫙</div>
            <h3 className="font-display font-bold text-xl text-chalk mb-2">
              No jars yet
            </h3>
            <p className="text-chalk-dim mb-8">Be the first to create a Bitcoin tip jar on Midl.</p>
            {wallet.connected ? (
              <Link
                href="/create"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-bitcoin text-onyx font-display font-bold hover:bg-bitcoin-dark transition-all"
              >
                <Plus size={16} />
                Create the first jar
              </Link>
            ) : (
              <button
                onClick={connect}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-bitcoin text-onyx font-display font-bold hover:bg-bitcoin-dark transition-all"
              >
                <Zap size={16} />
                Connect Xverse
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
            {jars.map((jar) => (
              <JarCard key={jar.id.toString()} jar={jar} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}