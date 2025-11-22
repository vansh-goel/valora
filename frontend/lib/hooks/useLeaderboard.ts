"use client";

import { useState, useEffect } from "react";
import { useAccount, useReadContract, useConfig } from "wagmi";
import { ValoraStreakABI } from "./abi";
import { readContract } from "@wagmi/core";

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}` | undefined;

export interface LeaderboardEntry {
  address: string;
  daysCompleted: number;
  totalDays: number;
  pledge: bigint;
  startDate: bigint;
}

const DURATIONS = [7, 14, 30]; // WEEKLY, BIWEEKLY, MONTHLY

export function useLeaderboard() {
  const { address } = useAccount();
  const config = useConfig();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!CONTRACT_ADDRESS || !config) {
      setIsLoading(false);
      return;
    }

    const fetchLeaderboard = async () => {
      setIsLoading(true);
      try {
        const allUsers = new Set<string>();

        // Get users from pot winners and losers for each duration
        for (const days of DURATIONS) {
          try {
            // Get winners
            const winners = await readContract(config, {
              address: CONTRACT_ADDRESS,
              abi: ValoraStreakABI,
              functionName: "getPotWinners",
              args: [BigInt(days)],
            }) as `0x${string}`[];

            if (Array.isArray(winners)) {
              winners.forEach((addr) => {
                if (addr && addr !== "0x0000000000000000000000000000000000000000") {
                  allUsers.add(addr);
                }
              });
            }

            // Get losers
            const losers = await readContract(config, {
              address: CONTRACT_ADDRESS,
              abi: ValoraStreakABI,
              functionName: "getPotLosers",
              args: [BigInt(days)],
            }) as `0x${string}`[];

            if (Array.isArray(losers)) {
              losers.forEach((addr) => {
                if (addr && addr !== "0x0000000000000000000000000000000000000000") {
                  allUsers.add(addr);
                }
              });
            }
          } catch (error) {
            console.error(`Error fetching pot data for ${days} days:`, error);
          }
        }

        // Add current user if connected
        if (address) {
          allUsers.add(address);
        }

        // Fetch streak data for each user
        const streakPromises = Array.from(allUsers).map(async (userAddr) => {
          try {
            const streak = await readContract(config, {
              address: CONTRACT_ADDRESS,
              abi: ValoraStreakABI,
              functionName: "getUserStreak",
              args: [userAddr as `0x${string}`],
            }) as any;

            // Only include users with active streaks (pledge > 0)
            if (streak && streak.pledge > 0n) {
              return {
                address: userAddr,
                daysCompleted: Number(streak.daysCompleted),
                totalDays: Number(streak.totalDays),
                pledge: streak.pledge,
                startDate: streak.startDate,
              };
            }
            return null;
          } catch (error) {
            console.error(`Error fetching streak for ${userAddr}:`, error);
            return null;
          }
        });

        const results = await Promise.all(streakPromises);
        const validEntries = results.filter((entry): entry is LeaderboardEntry => entry !== null);

        // Sort by daysCompleted (descending), then by totalDays
        validEntries.sort((a, b) => {
          if (b.daysCompleted !== a.daysCompleted) {
            return b.daysCompleted - a.daysCompleted;
          }
          return b.totalDays - a.totalDays;
        });

        setLeaderboard(validEntries);
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
        setLeaderboard([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, [address, config]);

  return { leaderboard, isLoading };
}

