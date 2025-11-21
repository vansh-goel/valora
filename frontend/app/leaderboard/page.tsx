"use client";

import { useState, useEffect } from "react";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Loading";
import { motion } from "framer-motion";
import { useReadContract } from "wagmi";
import { ValoraStreakABI } from "@/lib/hooks/abi";
import { useStore } from "@/lib/store/useStore";
import { getFarcasterUsers } from "@/lib/utils/farcasterUsers";
import { initializeFarcaster } from "@/lib/utils/farcaster";

// Contract address is controlled via environment variable
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}` | undefined;

interface LeaderboardEntry {
  rank: number;
  fid?: number;
  username: string;
  avatar?: string;
  points: number;
  streak: number;
  language: string;
}

export default function LeaderboardPage() {
  const { points, currentStreak, dailyCompletions } = useStore();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch successful streakers from contract
  const { data: successfulStreakers } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ValoraStreakABI,
    functionName: "getSuccessfulStreakers",
    query: {
      enabled: !!CONTRACT_ADDRESS,
    },
  });

  useEffect(() => {
    const buildLeaderboard = async () => {
      setIsLoading(true);
      
      // Get current user's Farcaster data
      const farcasterData = await initializeFarcaster();
      const currentFid = farcasterData?.fid;
      
      let currentUserData = null;
      if (currentFid) {
        const users = await getFarcasterUsers([currentFid]);
        currentUserData = users.get(currentFid);
      }
      
      // Build leaderboard with current user
      const entries: LeaderboardEntry[] = [];
      if (currentUserData || points > 0) {
        entries.push({
          rank: 1,
          fid: currentUserData?.fid,
          username: currentUserData?.username || "You",
          avatar: currentUserData?.avatarUrl,
          points: points,
          streak: currentStreak?.daysCompleted || 0,
          language: currentStreak?.language || "N/A",
        });
      }
      
      // TODO: Fetch other users from contract events and Farcaster API
      // For now, add mock entries
      const mockEntries: LeaderboardEntry[] = [
        { rank: 2, username: "learner2", points: 4800, streak: 28, language: "French" },
        { rank: 3, username: "learner3", points: 4500, streak: 25, language: "Spanish" },
        { rank: 4, username: "learner4", points: 4000, streak: 20, language: "French" },
        { rank: 5, username: "learner5", points: 3800, streak: 18, language: "Spanish" },
      ];
      
      // Sort by points
      const allEntries = [...entries, ...mockEntries].sort((a, b) => b.points - a.points);
      allEntries.forEach((entry, index) => {
        entry.rank = index + 1;
      });
      
      setLeaderboard(allEntries);
      setIsLoading(false);
    };

    buildLeaderboard();
  }, [points, currentStreak, successfulStreakers]);
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Leaderboard
          </h1>
          <p className="text-lg text-foreground/70">
            Top language learners by streak
          </p>
        </motion.div>

        <Card className="p-4 sm:p-6">
          {isLoading ? (
            <Loading />
          ) : (
            <div className="space-y-3">
              {leaderboard.map((entry, index) => (
              <motion.div
                key={entry.rank}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 sm:p-4 rounded border-2 border-foreground flex items-center justify-between ${
                  entry.rank === 1
                    ? "bg-accent-yellow"
                    : entry.rank === 2
                    ? "bg-accent-blue/30"
                    : entry.rank === 3
                    ? "bg-accent-rose/30"
                    : "bg-paper"
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                  <div className="text-xl sm:text-2xl font-bold w-6 sm:w-8 text-center flex-shrink-0">
                    {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : entry.rank}
                  </div>
                  <div className="min-w-0 flex-1 flex items-center gap-2">
                    {entry.avatar && (
                      <img
                        src={entry.avatar}
                        alt={entry.username}
                        className="w-8 h-8 rounded-full border-2 border-foreground flex-shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm sm:text-base truncate">{entry.username}</div>
                      <div className="text-xs sm:text-sm text-foreground/70">
                        {entry.language} • {entry.streak} day streak
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <div className="font-bold text-sm sm:text-base">{entry.points} pts</div>
                </div>
              </motion.div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

