// 📁 FILE LOCATION: btc-tipjar/apps/web/src/lib/contract.ts

// ─────────────────────────────────────────────────────────────
//  Update CONTRACT_ADDRESS after deploying TipJar.sol to Midl
// ─────────────────────────────────────────────────────────────
export const CONTRACT_ADDRESS =
  (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`) ??
  "0x0000000000000000000000000000000000000000";

export const MIDL_REGTEST_CHAIN = {
  id: 1337,
  name: "MIDL Regtest",
  nativeCurrency: { name: "Bitcoin", symbol: "BTC", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.regtest.midl.xyz"] },
    public:  { http: ["https://rpc.regtest.midl.xyz"] },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://blockscout.regtest.midl.xyz",
    },
  },
} as const;

export const TIPJAR_ABI = [
  // ── Write ──────────────────────────────────────────────────
  {
    name: "createJar",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "name",        type: "string" },
      { name: "description", type: "string" },
      { name: "emoji",       type: "string" },
    ],
    outputs: [{ name: "jarId", type: "uint256" }],
  },
  {
    name: "tip",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "jarId",   type: "uint256" },
      { name: "message", type: "string"  },
    ],
    outputs: [],
  },
  {
    name: "withdraw",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "jarId", type: "uint256" }],
    outputs: [],
  },
  // ── Read ───────────────────────────────────────────────────
  {
    name: "getAllJars",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "id",            type: "uint256" },
          { name: "owner",         type: "address" },
          { name: "name",          type: "string"  },
          { name: "description",   type: "string"  },
          { name: "emoji",         type: "string"  },
          { name: "totalReceived", type: "uint256" },
          { name: "tipCount",      type: "uint256" },
          { name: "exists",        type: "bool"    },
        ],
      },
    ],
  },
  {
    name: "getJar",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "jarId", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "id",            type: "uint256" },
          { name: "owner",         type: "address" },
          { name: "name",          type: "string"  },
          { name: "description",   type: "string"  },
          { name: "emoji",         type: "string"  },
          { name: "totalReceived", type: "uint256" },
          { name: "tipCount",      type: "uint256" },
          { name: "exists",        type: "bool"    },
        ],
      },
    ],
  },
  {
    name: "getJarTips",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "jarId", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "tipper",    type: "address" },
          { name: "amount",    type: "uint256" },
          { name: "message",   type: "string"  },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    name: "getOwnerJars",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256[]" }],
  },
  {
    name: "jarCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "withdrawableBalance",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "jarId", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  // ── Events ─────────────────────────────────────────────────
  {
    name: "JarCreated",
    type: "event",
    inputs: [
      { name: "jarId",  type: "uint256", indexed: true },
      { name: "owner",  type: "address", indexed: true },
      { name: "name",   type: "string",  indexed: false },
      { name: "emoji",  type: "string",  indexed: false },
    ],
  },
  {
    name: "TipSent",
    type: "event",
    inputs: [
      { name: "jarId",   type: "uint256", indexed: true },
      { name: "tipper",  type: "address", indexed: true },
      { name: "amount",  type: "uint256", indexed: false },
      { name: "message", type: "string",  indexed: false },
    ],
  },
  {
    name: "Withdrawn",
    type: "event",
    inputs: [
      { name: "jarId",  type: "uint256", indexed: true },
      { name: "owner",  type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
] as const;