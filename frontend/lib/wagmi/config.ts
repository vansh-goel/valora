import { createConfig, http } from "wagmi";
import { defineChain } from "viem";
import { injected } from "wagmi/connectors";

// Hedera Testnet configuration
const hederaTestnet = defineChain({
  id: 296,
  name: "Hedera Testnet",
  nativeCurrency: {
    decimals: 8,
    name: "HBAR",
    symbol: "HBAR",
  },
  rpcUrls: {
    default: {
      http: ["https://testnet.hashio.io/api"],
    },
  },
  blockExplorers: {
    default: {
      name: "HashScan",
      url: "https://hashscan.io/testnet",
    },
  },
  testnet: true,
});

export const config = createConfig({
  chains: [hederaTestnet],
  connectors: [
    injected({
      target: "metaMask",
    }),
  ],
  transports: {
    [hederaTestnet.id]: http(),
  },
  ssr: true,
});

