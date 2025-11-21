# 🏛️ Valora — A Farcaster Mini App for Language Learning & Streak Rewards

Valora is a Farcaster mini app that helps users learn a new language in a gamified way with an on-chain streak pledge system. Users commit to daily learning sessions by staking USDC; if they keep their streak, they reclaim their deposit. If they break it, their pledge is redistributed among consistent learners.

## ✨ Features

- **Gamified Learning**: Three learning modes - Learn, Match, and Quiz
- **On-Chain Streaks**: Pledge USDC to commit to learning streaks
- **Mobile-First Design**: Neo-brutalism design with dark/light mode support
- **Farcaster Integration**: Connect with Farcaster identity
- **XP & Badges**: Earn experience points and unlock achievements
- **Leaderboard**: Compete with other learners

## 🧩 Tech Stack

### Frontend
- **Next.js 16** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** with custom neo-brutalism theme
- **Framer Motion** for animations
- **Zustand** for state management
- **Wagmi + Viem** for blockchain interactions (read-only)
- **@farcaster/miniapp-sdk** for Farcaster wallet and authentication
- **@dnd-kit** for drag-and-drop games

### Smart Contracts
- **Foundry** for development and testing
- **Solidity ^0.8.20**
- **Base Sepolia** testnet

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ 
- Foundry (for smart contracts)
- A Farcaster account (to test the MiniApp)
- Access to a Farcaster client (Warpcast, etc.) to run the MiniApp
- Base Sepolia testnet ETH and USDC (for testing transactions)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd valora
```

2. Install frontend dependencies:
```bash
cd frontend
npm install
```

3. Set up environment variables:
```bash
cd frontend
cp .env.example .env.local
```

Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_USDC_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e
```

**Note**: You'll need to deploy the contract first (see Smart Contract Setup below) and then update `NEXT_PUBLIC_CONTRACT_ADDRESS` with the deployed contract address.

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Note**: For full functionality, open the app in a Farcaster client (like Warpcast) as a MiniApp. The app uses Farcaster's built-in wallet system, so it needs to run within a Farcaster client to access the user's wallet.

### Smart Contract Setup

1. Navigate to contracts directory:
```bash
cd contracts
```

2. Set up environment variables:
```bash
export PRIVATE_KEY=your_private_key
export USDC_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e
```

3. Run tests:
```bash
forge test
```

4. Deploy to Base Sepolia:
```bash
forge script script/Deploy.s.sol:Deploy --rpc-url base_sepolia --broadcast --verify
```

## 📁 Project Structure

```
valora/
├── frontend/
│   ├── app/              # Next.js app router pages
│   ├── components/       # React components
│   │   ├── games/       # Learning game components
│   │   ├── ui/          # Base UI components
│   │   └── layout/      # Layout components
│   ├── lib/
│   │   ├── data/        # Language word lists
│   │   ├── hooks/       # Custom React hooks
│   │   ├── store/       # Zustand state management
│   │   └── utils/       # Utility functions
│   └── public/          # Static assets
├── contracts/
│   ├── src/             # Solidity contracts
│   ├── test/            # Contract tests
│   └── script/          # Deployment scripts
└── README.md
```

## 🎮 Learning Modes

1. **Learn Mode**: Study words with translations, phonetic guides, and examples
2. **Match Mode**: Drag and drop to match words with their translations
3. **Quiz Mode**: Test your knowledge with multiple-choice questions

## 🪙 Smart Contract

The `ValoraStreak` contract handles:
- Streak pledges (minimum 1 USDC, only 7/14/30 days allowed)
- Separate pots for weekly (7), biweekly (14), and monthly (30) streaks
- Daily completion tracking
- Reward claiming for successful streaks (returns original pledge)
- Redistribution of failed pledges within the same pot

### Pot System

The contract maintains separate pots for different streak durations:
- **Weekly Pot (7 days)**: Tracks all 7-day streak pledges
- **Biweekly Pot (14 days)**: Tracks all 14-day streak pledges  
- **Monthly Pot (30 days)**: Tracks all 30-day streak pledges

When users fail their streak, their pledged amount is redistributed only to winners in the **same pot**. This ensures fair distribution within each streak duration category.

**Redistribution Formula:**
- `amount_to_distribute = pot_total - sum_of_lost_pledges`
- `each_winner_gets = amount_to_distribute / number_of_winners`
- Winners receive their original pledge (via `claimReward()`) + their share of lost pledges (via `redistributePot()`)

**Example:**
- Weekly pot total: 31 USDC
- User 1 lost: 10 USDC, User 2 lost: 15 USDC
- User 3 won: 5 USDC, User 4 won: 1 USDC
- Amount to distribute: 31 - 25 = 6 USDC
- Each winner gets: 6 / 2 = 3 USDC (in addition to their original pledge)

### Key Functions

- `pledgeStreak(uint256 days, uint256 amount)`: Stake USDC for a streak (7, 14, or 30 days)
- `markDayComplete(address user)`: Record daily completion
- `claimReward()`: Claim original USDC pledge if streak completed
- `redistributePot(uint256 days)`: Distribute failed pledges to winners in the specified pot (owner only)
- `getPotBalance(uint256 days)`: Get current balance of a pot
- `getPotWinners(uint256 days)`: Get list of winners for a pot
- `getPotLosers(uint256 days)`: Get list of losers for a pot

## 🎨 Design System

The app uses a **neo-brutalism** design with:
- Paper-like textures
- Bold borders and shadows
- Muted color palette (yellow, rose, blue accents)
- Dark and light mode support
- Mobile-first responsive design

## 🔐 Farcaster Integration

The app integrates with Farcaster MiniApp SDK (`@farcaster/miniapp-sdk`) to:
- **Automatic Wallet Access**: Uses Farcaster's built-in wallet system (no WalletConnect needed)
- **User Authentication**: Authenticate users via Farcaster identity
- **Transaction Signing**: Send transactions through Farcaster's transaction system
- **Haptic Feedback**: Provides tactile feedback on supported devices
- **User Context**: Access Farcaster usernames, avatars, and user data
- **Social Features**: Built for the Farcaster ecosystem

The app automatically initializes the Farcaster SDK on mount and calls `sdk.actions.ready()` to hide the splash screen. User wallets are automatically available when the app runs in a Farcaster client.

## 📝 Environment Variables

### Frontend (frontend/.env.local)
- `NEXT_PUBLIC_CONTRACT_ADDRESS`: Deployed ValoraStreak contract address (required after deployment)
- `NEXT_PUBLIC_USDC_ADDRESS`: USDC token address on Base Sepolia (default: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`)

**Important**: 
- The contract address must be set after deploying the smart contract
- The app uses Farcaster's built-in wallet system, so no WalletConnect or other wallet connection libraries are needed

### Contracts
- `PRIVATE_KEY`: Deployer private key (for deployment)
- `USDC_ADDRESS`: USDC token address on Base Sepolia (default: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`)
- `BASESCAN_API_KEY`: BaseScan API key for contract verification (optional)

## 🧪 Testing

### Smart Contracts
```bash
cd contracts
forge test
```

### Frontend
The frontend should be tested within a Farcaster client:

1. Deploy the frontend to a public URL (Vercel, etc.)
2. Open the app URL in a Farcaster client (Warpcast, etc.)
3. Test the full flow:
   - Language selection
   - Streak pledging (requires USDC)
   - Daily lessons
   - Reward claiming

**Note**: The app requires Farcaster's wallet system, so it won't work properly when opened directly in a browser. It must be accessed through a Farcaster client.

## 🚢 Deployment

### Smart Contracts (Deploy First!)

1. Navigate to contracts directory:
```bash
cd contracts
```

2. Set environment variables:
```bash
export PRIVATE_KEY=your_private_key
export USDC_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e
export BASESCAN_API_KEY=your_basescan_api_key  # Optional, for verification
```

**Note**: `USDC_ADDRESS` is the address of the USDC ERC20 token contract on Base Sepolia. The ValoraStreak contract needs this address to know which token to accept for pledges and distribute as rewards. This is a standard ERC20 token address, not a wallet address.

3. Deploy to Base Sepolia:
```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url base_sepolia \
  --broadcast \
  --verify \
  --etherscan-api-key $BASESCAN_API_KEY
```

4. **Copy the deployed contract address** and update `NEXT_PUBLIC_CONTRACT_ADDRESS` in your frontend `.env.local`

### Frontend (Vercel)

1. **Deploy the smart contract first** (see above) and get the contract address

2. Set up environment variables in Vercel:
   - `NEXT_PUBLIC_CONTRACT_ADDRESS`: Your deployed contract address
   - `NEXT_PUBLIC_USDC_ADDRESS`: USDC token address on Base Sepolia

3. Push to GitHub and import project in Vercel

4. Add the environment variables in Vercel dashboard

5. Deploy

**Note**: The app must be accessed through a Farcaster client (like Warpcast) to work properly, as it relies on Farcaster's wallet system.

## 📚 API References

- **LibreTranslate**: Free translation API (optional)
- **Free Dictionary API**: Word definitions and examples
- **SpeechSynthesis API**: Browser-native text-to-speech

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License

## 🙏 Acknowledgments

- Inspired by Duolingo's gamified learning approach
- Built for the Farcaster ecosystem
- Powered by Base network

