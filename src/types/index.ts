// ── Database Types ─────────────────────────────────────────────────────────────

export type UserRole = 'user' | 'admin'
export type SubscriptionStatus = 'active' | 'cancelled' | 'lapsed' | 'past_due'
export type SubscriptionPlan = 'monthly' | 'yearly'
export type DrawStatus = 'pending' | 'simulated' | 'published'
export type DrawMode = 'random' | 'weighted_most' | 'weighted_least'
export type WinnerStatus = 'pending' | 'approved' | 'rejected' | 'paid'
export type MatchType = '3_match' | '4_match' | '5_match'
export type DonationStatus = 'pending' | 'paid' | 'failed'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: SubscriptionPlan
  status: SubscriptionStatus
  charity_id: string | null
  charity_percentage: number
  current_period_start: string | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  created_at: string
  updated_at: string
  // Relations
  charities?: Charity | null
}

export interface Charity {
  id: string
  name: string
  cause: string
  description: string | null
  color: string
  logo_url: string | null
  is_featured: boolean
  is_active: boolean
  total_raised: number
  created_at: string
  updated_at: string
  // Relations
  charity_events?: CharityEvent[]
}

export interface CharityEvent {
  id: string
  charity_id: string
  title: string
  event_date: string
  description: string | null
  created_at: string
}

export interface Score {
  id: string
  user_id: string
  score: number
  played_date: string
  created_at: string
  updated_at: string
}

export interface Draw {
  id: string
  month_label: string
  draw_date: string
  drawn_numbers: number[]
  mode: DrawMode
  status: DrawStatus
  prize_pool: number
  jackpot_amount: number
  jackpot_rollover: boolean
  five_match_pool: number
  four_match_pool: number
  three_match_pool: number
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface DrawEntry {
  id: string
  draw_id: string
  user_id: string
  score_values: number[]
  match_count: number
  created_at: string
}

export interface Winner {
  id: string
  draw_id: string
  user_id: string
  match_type: MatchType
  prize_amount: number
  status: WinnerStatus
  proof_url: string | null
  proof_submitted_at: string | null
  admin_notes: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
  // Relations
  profiles?: Profile
  draws?: Draw
}

export interface Donation {
  id: string
  user_id: string | null
  charity_id: string
  amount: number
  stripe_payment_intent_id: string | null
  status: DonationStatus
  created_at: string
}

export interface CharityContribution {
  id: string
  subscription_id: string | null
  user_id: string | null
  charity_id: string
  amount: number
  period_month: string
  created_at: string
}

// ── API Response Types ─────────────────────────────────────────────────────────

export interface ApiError {
  error: string
}

export interface ScoresResponse {
  scores: Score[]
}

export interface DrawsResponse {
  draws: Draw[]
  userEntries: DrawEntry[]
}

export interface WinnersResponse {
  winners: Winner[]
}

export interface CharitiesResponse {
  charities: Charity[]
}

export interface AdminReportsResponse {
  overview: {
    totalUsers: number
    activeUsers: number
    monthlyCount: number
    yearlyCount: number
    lapsedCount: number
    totalPrizePool: number
    totalPaid: number
    totalCharityRaised: number
  }
  draws: Draw[]
  charities: Charity[]
  contributions: CharityContribution[]
  winnersByType: { five: number; four: number; three: number }
}
