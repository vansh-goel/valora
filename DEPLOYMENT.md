# Deployment Guide

## Frontend Deployment (Vercel)

1. **Prepare Environment Variables**
   - Create a `.env.local` file in the `frontend` directory
   - Add the following variables:
     ```
     NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
     NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
     ```
   - Note: No USDC address needed as we use native HBAR

2. **Deploy to Vercel**
   ```bash
   cd frontend
   npm run build  # Test build locally first
   ```
   
   Then:
   - Push code to GitHub
   - Import project in Vercel
   - Add environment variables in Vercel dashboard
   - Deploy

## Smart Contract Deployment

1. **Set Environment Variables**
   ```bash
   export PRIVATE_KEY=your_private_key
   export HEDERA_API_KEY=your_hedera_api_key  # Optional, for contract verification
   ```

2. **Get Testnet HBAR**
   - Visit https://portal.hedera.com/
   - Create a testnet account
   - Get testnet HBAR from the faucet

3. **Deploy to Hedera Testnet**
   ```bash
   cd contracts
   forge script script/Deploy.s.sol:Deploy \
     --rpc-url hedera_testnet \
     --broadcast \
     --verify \
     --etherscan-api-key $HEDERA_API_KEY
   ```

4. **Update Frontend Contract Address**
   - Copy the deployed contract address
   - Update `NEXT_PUBLIC_CONTRACT_ADDRESS` in Vercel environment variables

## Testing Checklist

- [ ] Test wallet connection (WalletConnect)
- [ ] Test HBAR balance display
- [ ] Test streak pledge with HBAR
- [ ] Test daily lesson completion
- [ ] Test on-chain day marking
- [ ] Test reward claiming
- [ ] Test mobile responsiveness
- [ ] Test dark/light mode
- [ ] Test all game modes (Learn, Match, Quiz)

## Production Considerations

1. **Security**
   - Never commit private keys
   - Use environment variables for all secrets
   - Verify smart contract on HashScan

2. **Performance**
   - Optimize images and assets
   - Enable Next.js production optimizations
   - Consider CDN for static assets

3. **Monitoring**
   - Set up error tracking (Sentry, etc.)
   - Monitor contract events
   - Track user analytics

4. **Hedera Network**
   - Hedera testnet chainId: 296
   - Hedera testnet RPC: https://testnet.hashio.io/api
   - HBAR uses 8 decimal places (1 HBAR = 100,000,000 tinybars)
   - Minimum pledge: 1 HBAR

