# Deployment Guide

## Frontend Deployment (Vercel)

1. **Prepare Environment Variables**
   - Create a `.env.local` file in the `frontend` directory
   - Add the following variables:
     ```
     NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
     NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
     NEXT_PUBLIC_USDC_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e
     ```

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
   export USDC_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e
   export BASESCAN_API_KEY=your_basescan_api_key
   ```

2. **Deploy to Base Sepolia**
   ```bash
   cd contracts
   forge script script/Deploy.s.sol:Deploy \
     --rpc-url base_sepolia \
     --broadcast \
     --verify \
     --etherscan-api-key $BASESCAN_API_KEY
   ```

3. **Update Frontend Contract Address**
   - Copy the deployed contract address
   - Update `NEXT_PUBLIC_CONTRACT_ADDRESS` in Vercel environment variables

## Testing Checklist

- [ ] Test wallet connection
- [ ] Test USDC approval flow
- [ ] Test streak pledge
- [ ] Test daily lesson completion
- [ ] Test on-chain day marking
- [ ] Test reward claiming
- [ ] Test mobile responsiveness
- [ ] Test dark/light mode
- [ ] Test all game modes (Learn, Match, Quiz)
- [ ] Test Farcaster integration (when embedded)

## Production Considerations

1. **Security**
   - Never commit private keys
   - Use environment variables for all secrets
   - Verify smart contract on BaseScan

2. **Performance**
   - Optimize images and assets
   - Enable Next.js production optimizations
   - Consider CDN for static assets

3. **Monitoring**
   - Set up error tracking (Sentry, etc.)
   - Monitor contract events
   - Track user analytics

4. **Farcaster MiniApp**
   - Ensure app works in Farcaster frame context
   - Test with Farcaster SDK
   - Submit to Farcaster MiniApp directory

