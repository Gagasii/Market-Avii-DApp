import type { HardhatUserConfig } from "hardhat/config";

import "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { configVariable } from "hardhat/config";

const config: HardhatUserConfig = {
  solidity: {
    profiles: {
      default: {
        version: "0.8.28",
      },
      production: {
        version: "0.8.28",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337
  },
  blockdagTestnet: {
    url: process.env.BLOCKDAG_RPC_URL || "https://testnet-rpc.blockdag.network",
    accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    chainId: parseInt(process.env.BLOCKDAG_CHAIN_ID || "12345"),
    gasPrice: 20000000000,
    },
    blockdagMainnet: {
      url: process.env.BLOCKDAG_MAINNET_RPC_URL || "https://rpc.blockdag.network",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: parseInt(process.env.BLOCKDAG_MAINNET_CHAIN_ID || "12346"),
      gasPrice: 20000000000,
    }
  },
  etherscan: {
    apikey: {
      blockdag: process.env.BLOCKDAG_API_KEY || "abc",
    },
    customChains: [
      {
        network: "blockdag",
        chainId: parseInt(process.env.BLOCKDAG_CHAIN_ID || "12345"),
        urls: {
          apiURL: "https://blockdag-explorer.com/api",
          browserURL: "https://explorer.blockdag.network"
        }
      }
    ]
  },
  typechain: {
    outDir: "typechain-types",
    target: "ethers-v6",
  },
   paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};

export default config;
