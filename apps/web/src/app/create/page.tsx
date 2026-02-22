// 📁 FILE LOCATION: btc-tipjar/apps/web/src/app/create/page.tsx  (Create Jar page)

"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { useTipJarContract } from "@/hooks/useTipJarContract";
import { ArrowLeft, Loader2, Check, ExternalLink, Zap } from "lucide-react";

const EMOJI_OPTIONS = ["🫙", "🎨", "🎵", "💻", "📚", "🎮", "🌍", "☕", "🔥", "⚡", "🚀", "💡", "🎙️", "📸", "✍️", "🎯"];

export default function CreateJarPage() {
  const router = useRouter();
  const { wallet, connect, connecting } = useWallet();
  const { createJar, loading, txHash, error } = useTipJarContract();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [emoji, setEmoji] = useState("🫙");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await createJar(name.trim(), description.trim(), emoji);
      setDone(true);
    } catch {}
  };

  if (!wallet.connected) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🔑</div>
          <h1 className="font-display font-bold text-2xl text-chalk mb-3">
            Connect your wallet first
          </h1>
          <p className="text-chalk-dim mb-8">
            You need Xverse wallet connected to MIDL Regtest to create a tip jar.
          </p>
          <button
            onClick={connect}
            disabled={connecting}
            className="flex items-center gap-2 mx-auto px-6 py-3 rounded-xl bg-bitcoin text-onyx font-display font-bold hover:bg-bitcoin-dark transition-all glow-bitcoin"
          >
            <Zap size={16} />
            {connecting ? "Connecting…" : "Connect Xverse"}
          </button>
        </div>
      </div>
    );
  }

  if (done && txHash) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="text-center max-w-md animate-slide-up">
          <div className="w-20 h-20 rounded-full bg-acid/20 border border-acid/40 flex items-center justify-center mx-auto mb-6 glow-acid">
            <Check size={36} className="text-acid" />
          </div>
          <h1 className="font-display font-bold text-3xl text-chalk mb-2">
            Your jar is live! {emoji}
          </h1>
          <p className="text-chalk-dim mb-8">
            <span className="text-chalk font-semibold">{name}</span> is now on-chain on Midl. Share your jar link to start receiving Bitcoin tips.
          </p>

          <div className="p-4 rounded-xl bg-graphite-2 border border-graphite-3 mb-6 text-left">
            <p className="text-xs text-chalk-dim font-mono uppercase tracking-widest mb-2">Transaction Hash</p>
            <a
              href={`https://blockscout.regtest.midl.xyz/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-bitcoin text-sm font-mono hover:underline break-all"
            >
              {txHash}
              <ExternalLink size={12} className="shrink-0" />
            </a>
          </div>

          <div className="flex gap-3">
            <Link
              href="/"
              className="flex-1 py-3 rounded-xl border border-graphite-3 text-chalk-dim hover:text-chalk hover:border-bitcoin/30 transition-all font-display font-semibold text-center"
            >
              View All Jars
            </Link>
            <button
              onClick={() => { setDone(false); setName(""); setDescription(""); setEmoji("🫙"); }}
              className="flex-1 py-3 rounded-xl bg-bitcoin text-onyx font-display font-bold hover:bg-bitcoin-dark transition-all"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-6 py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-chalk-dim hover:text-chalk transition-colors text-sm mb-10"
      >
        <ArrowLeft size={14} />
        Back to jars
      </Link>

      <div className="mb-10">
        <h1 className="font-display font-extrabold text-4xl text-chalk mb-3">
          Create your{" "}
          <span className="text-bitcoin">Tip Jar</span>
        </h1>
        <p className="text-chalk-dim leading-relaxed">
          Deploy an on-chain jar in one transaction. Anyone with your link can tip you in real BTC — confirmed on Bitcoin via the Midl execution layer.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Emoji picker */}
        <div>
          <label className="block text-sm text-chalk-dim font-mono uppercase tracking-widest mb-3">
            Pick an Emoji
          </label>
          <div className="flex flex-wrap gap-3">
            {EMOJI_OPTIONS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`w-12 h-12 rounded-xl text-2xl transition-all ${
                  emoji === e
                    ? "bg-bitcoin/20 border-2 border-bitcoin scale-110"
                    : "bg-graphite-2 border border-graphite-3 hover:border-bitcoin/40"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm text-chalk-dim font-mono uppercase tracking-widest mb-2">
            Jar Name <span className="text-bitcoin">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={64}
            placeholder="e.g. Alex's Dev Fund"
            required
            className="midl-input w-full px-4 py-3.5 rounded-xl bg-graphite-2 border border-graphite-3 text-chalk placeholder:text-chalk-dim/50 font-body transition-all"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm text-chalk-dim font-mono uppercase tracking-widest mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={280}
            rows={3}
            placeholder="Tell supporters what you're building, creating, or doing…"
            className="midl-input w-full px-4 py-3.5 rounded-xl bg-graphite-2 border border-graphite-3 text-chalk placeholder:text-chalk-dim/50 font-body transition-all resize-none"
          />
          <p className="text-xs text-chalk-dim font-mono mt-1 text-right">
            {description.length}/280
          </p>
        </div>

        {/* Preview card */}
        <div className="p-5 rounded-2xl bg-graphite-2 border border-bitcoin/20">
          <p className="text-xs text-chalk-dim font-mono uppercase tracking-widest mb-4">Preview</p>
          <div className="flex items-start gap-4">
            <span className="text-4xl">{emoji}</span>
            <div>
              <h3 className="font-display font-bold text-lg text-chalk">
                {name || "Your Jar Name"}
              </h3>
              <p className="text-chalk-dim text-sm mt-1">
                {description || "Your description will appear here…"}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-mono">
            ⚠ {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-bitcoin text-onyx font-display font-bold text-lg hover:bg-bitcoin-dark transition-all glow-bitcoin disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Deploying on-chain…
            </>
          ) : (
            <>
              <Zap size={20} />
              Create Jar on Midl
            </>
          )}
        </button>

        <p className="text-xs text-chalk-dim text-center font-mono">
          This sends one transaction to the TipJar contract on Midl Regtest.
          <br />You'll need tBTC in your wallet for gas.
        </p>
      </form>
    </div>
  );
}