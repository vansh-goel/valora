"use client";

import { sdk } from "@farcaster/miniapp-sdk";

export interface FarcasterUser {
  fid: number;
  username: string;
  avatarUrl?: string;
  displayName?: string;
}

/**
 * Get Farcaster user data by FID
 * Note: This is a placeholder - in production, you'd fetch from Farcaster API
 * or use a service like Neynar
 */
export const getFarcasterUser = async (fid: number): Promise<FarcasterUser | null> => {
  try {
    // For now, we can get current user's data from SDK
    const context = await sdk.context;
    
    // If requesting current user
    if (context?.user?.fid === fid) {
      return {
        fid: context.user.fid,
        username: context.user.username || `user${fid}`,
        avatarUrl: context.user.avatarUrl,
        displayName: context.user.displayName,
      };
    }

    // For other users, you'd need to fetch from Farcaster API
    // This is a placeholder - implement actual API call
    // Example: fetch from https://api.warpcast.com/v2/user-by-verification?address=...
    // or use Neynar API: https://docs.neynar.com/reference/user-by-fid
    
    return {
      fid,
      username: `user${fid}`,
    };
  } catch (error) {
    console.error("Error fetching Farcaster user:", error);
    return null;
  }
};

/**
 * Get multiple Farcaster users by FIDs
 */
export const getFarcasterUsers = async (fids: number[]): Promise<Map<number, FarcasterUser>> => {
  const users = new Map<number, FarcasterUser>();
  
  await Promise.all(
    fids.map(async (fid) => {
      const user = await getFarcasterUser(fid);
      if (user) {
        users.set(fid, user);
      }
    })
  );
  
  return users;
};

