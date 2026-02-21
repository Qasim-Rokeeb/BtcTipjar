// 📁 FILE LOCATION: btc-tipjar/packages/contracts/hardhat.config.ts

import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-ignition-ethers";
import * as dotenv from "dotenv";

dotenv.config();

const DEPLOYER_PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY ?? "";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  networks: {
    // Midl Regtest — EVM-compatible execution layer on top of Bitcoin
    midlRegtest: {
      url: "https://rpc.regtest.midl.xyz",
      chainId: 1337,           // Midl Regtest chain ID (confirm in their docs / Discord)
      accounts: DEPLOYER_PRIVATE_KEY ? [DEPLOYER_PRIVATE_KEY] : [],
      gasPrice: "auto",
    },
    // Keep localhost for quick local testing without any wallet
    localhost: {
      url: "http://127.0.0.1:8545",
    },
  },
  // Blockscout verification on Midl explorer
  etherscan: {
    apiKey: {
      midlRegtest: "no-api-key-needed",
    },
    customChains: [
      {
        network: "midlRegtest",
        chainId: 1337,
        urls: {
          apiURL: "https://blockscout.regtest.midl.xyz/api",
          browserURL: "https://blockscout.regtest.midl.xyz",
        },
      },
    ],
  },
};

export default config;