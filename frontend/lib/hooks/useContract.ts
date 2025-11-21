"use client";

import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { ValoraStreakABI } from "./abi";

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;

const ERC20_ABI = [
  {
    constant: true,
    inputs: [{ name: "_owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { name: "_spender", type: "address" },
      { name: "_value", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    type: "function",
  },
  {
    constant: true,
    inputs: [
      { name: "_owner", type: "address" },
      { name: "_spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    type: "function",
  },
] as const;

export function usePledgeStreak() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const pledgeStreak = async (days: number, amount: string) => {
    const amountInWei = parseUnits(amount, 6); // USDC has 6 decimals
    
    await writeContract({
      address: CONTRACT_ADDRESS,
      abi: ValoraStreakABI,
      functionName: "pledgeStreak",
      args: [BigInt(days), amountInWei],
    });
  };

  return {
    pledgeStreak,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}

export function useMarkDayComplete() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const markDayComplete = async () => {
    if (!address) return;
    
    await writeContract({
      address: CONTRACT_ADDRESS,
      abi: ValoraStreakABI,
      functionName: "markDayComplete",
      args: [address],
    });
  };

  return {
    markDayComplete,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}

export function useClaimReward() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const claimReward = async () => {
    await writeContract({
      address: CONTRACT_ADDRESS,
      abi: ValoraStreakABI,
      functionName: "claimReward",
    });
  };

  return {
    claimReward,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}

export function useStreakData() {
  const { address } = useAccount();
  
  const { data: streak, isLoading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ValoraStreakABI,
    functionName: "getUserStreak",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  return {
    streak,
    isLoading,
  };
}

export function useUSDCBalance() {
  const { address } = useAccount();
  
  const { data: balance, isLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  return {
    balance: balance ? formatUnits(balance, 6) : "0",
    isLoading,
  };
}

export function useApproveUSDC() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const approve = async (amount: string) => {
    const amountInWei = parseUnits(amount, 6);
    
    await writeContract({
      address: USDC_ADDRESS,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [CONTRACT_ADDRESS, amountInWei],
    });
  };

  return {
    approve,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  };
}

export function useUSDCAllowance() {
  const { address } = useAccount();
  
  const { data: allowance, isLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address && CONTRACT_ADDRESS ? [address, CONTRACT_ADDRESS] : undefined,
    query: {
      enabled: !!address && !!CONTRACT_ADDRESS,
    },
  });

  return {
    allowance: allowance ? formatUnits(allowance, 6) : "0",
    isLoading,
  };
}

