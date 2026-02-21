# 🫙 SatsTip — Bitcoin Tip Jars on Midl

> Tip creators in real BTC. On-chain. No bridges. No wrapping. Just Bitcoin — powered by the [Midl](https://midl.xyz) execution layer and [Xverse](https://xverse.app) wallet.

Built for the **Midl Bitcoin dApp Hackathon 2025** · [midl.xyz](https://midl.xyz)

---

## What is SatsTip?

SatsTip lets anyone create a public tip jar deployed as a Solidity smart contract on the Midl execution layer. Supporters visit your shareable link, connect their Xverse wallet, and send real BTC tips — which land on-chain with a transaction hash, visible on Blockscout.

**Full flow:**
1. Creator connects Xverse → calls `createJar()` → tx confirmed on Midl
2. Creator shares their `/jar/[id]` link
3. Supporter connects Xverse → enters amount + message → calls `tip()` → BTC moves on-chain
4. Creator calls `withdraw()` → BTC lands in their wallet
5. Every tx is verifiable on [blockscout.regtest.midl.xyz](https://blockscout.regtest.midl.xyz)

---

## Project Structure

```
btc-tipjar/
├── packages/
│   └── contracts/          # Solidity smart contracts + Hardhat
│       ├── contracts/
│       │   └── TipJar.sol  # Main contract
│       ├── ignition/        # Hardhat Ignition deployment modules
│       └── hardhat.config.ts
└── apps/
    └── web/                 # Next.js 14 frontend
        └── src/
            ├── app/         # Pages (/, /create, /jar/[id])
            ├── components/  # Navbar, WalletProvider
            ├── hooks/       # useXverseWallet, useTipJarContract
            └── lib/         # Contract ABI + config
```

---

## Setup

### Prerequisites

- Node.js 18+
- pnpm (`npm i -g pnpm`)
- [Xverse wallet](https://chromewebstore.google.com/detail/xverse-bitcoin-crypto-wal/idnnbdplmphpflfnlkomgpfbpcgelopg) (Chrome) set up on MIDL Regtest

### Install dependencies

```bash
pnpm install
```

---

## Step 1: Deploy the Smart Contract

```bash
cd packages/contracts

# Copy env and add your deployer private key
cp .env.example .env
# Edit .env → add your DEPLOYER_PRIVATE_KEY (from Xverse → Settings → Export key)

# Compile
pnpm compile

# Deploy to Midl Regtest
pnpm deploy:midl
```

After deployment you'll see output like:
```
TipJarModule#TipJar - 0xABC123...
```

**Copy that address.**

> To verify on Blockscout:
> ```bash
> pnpm verify 0xYOUR_CONTRACT_ADDRESS
> ```

---

## Step 2: Configure the Frontend

```bash
cd apps/web
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYOUR_CONTRACT_ADDRESS_HERE
```

---

## Step 3: Run the Frontend

```bash
cd apps/web
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Xverse Wallet Setup (MIDL Regtest)

1. Install Xverse Chrome extension
2. Go to **Settings → Network → Testnet mode**
3. Click **Add Network** and enter:

| Field | Value |
|---|---|
| Network name | `MIDL Regtest` |
| BTC URL | `https://mempool.regtest.midl.xyz/api` |
| Fallback BTC URL | `https://mempool.regtest.midl.xyz/api` |
| Indexer URL | `https://api-regtest-midl.xverse.app` |

OR visit [game.midl.xyz](https://game.midl.xyz) → Connect Testnet Wallet (auto-configures Xverse).

Get test tBTC from [faucet.regtest.midl.xyz](https://faucet.regtest.midl.xyz).

---

## Smart Contract: TipJar.sol

| Function | Type | Description |
|---|---|---|
| `createJar(name, description, emoji)` | write | Deploy a new tip jar on-chain |
| `tip(jarId, message)` | payable | Send BTC tip to a jar |
| `withdraw(jarId)` | write | Owner withdraws accumulated tips |
| `getAllJars()` | view | List all jars |
| `getJar(jarId)` | view | Get single jar data |
| `getJarTips(jarId)` | view | Get all tips for a jar |
| `withdrawableBalance(jarId)` | view | Check how much owner can withdraw |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Smart Contract | Solidity 0.8.24 |
| Contract Deploy | Hardhat + Ignition |
| Bitcoin Wallet | Xverse via `sats-connect` |
| EVM Interaction | `viem` + `wagmi` |
| Frontend | Next.js 14 + TypeScript |
| Styling | Tailwind CSS + custom design system |
| Network | Midl Regtest (EVM on Bitcoin) |
| Explorer | Blockscout (blockscout.regtest.midl.xyz) |

---

## Hackathon Checklist ✅

- [x] Proper front-end design (custom typography, Bitcoin-native aesthetic, no AI slop)
- [x] Xverse wallet connection via `sats-connect`
- [x] User triggers action in UI (create jar, send tip, withdraw)
- [x] Action hits Midl RPC/SDK → executes Solidity contract via `viem`
- [x] Tx appears on-chain with hash (Blockscout link shown in UI)
- [x] UI updates to reflect new state (tips feed refreshes, balance updates)

---

## Useful Links

- Midl Docs: [midl.gitbook.io/midl](https://midl.gitbook.io/midl)
- Blockscout Explorer: [blockscout.regtest.midl.xyz](https://blockscout.regtest.midl.xyz)
- Mempool Explorer: [mempool.regtest.midl.xyz](http://mempool.regtest.midl.xyz)
- Xverse Wallet: [xverse.app](https://xverse.app)