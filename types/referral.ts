
export interface ReferralStats {
  totalReferrals: string;
  totalEarned: string;
  thisMonth: string;
  conversionRate: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
}

export interface ReferralUser {
  id: string;
  address: string;
  joinedAt: string;
  totalStreamed: string;
  commission: string;
  status: "active" | "pending";
  tier: "bronze" | "silver" | "gold" | "platinum";
}

export interface ReferralEarnings {
  available: string;
  pending: string;
}

export interface ReferralData {
  stats: ReferralStats;
  referrals: ReferralUser[];
  earnings: ReferralEarnings;
}

export interface GeneratedReferralCode {
  code: string;
  link: string;
}

// Hook return type
export interface UseReferralsReturn {
  referralData: ReferralData | null;
  loading: boolean;
  error: string | null;
  generateReferralCode: () => Promise<GeneratedReferralCode | null>;
  fetchReferralStats: () => Promise<void>;
  registerReferral: (referralCode: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

// Legacy interface for backwards compatibility
export interface Referral {
  id: string;
  address: string;
  joinedAt: string;
  totalStreamed: string;
  commission: string;
  status: "active" | "pending";
  tier: "bronze" | "silver" | "gold" | "platinum";
}

// Tier type for utility functions
export type TierType = "bronze" | "silver" | "gold" | "platinum";

// Status type for utility functions
export type StatusType = "active" | "pending";