export type MainTab = 'explore' | 'messages' | 'profile';
export type ViewMode = 'single' | 'panorama';
export type FeedFilter = 'audit' | 'party' | 'all' | 'wish' | 'pk' | 'receipt';

export type DiveMode = 'enum' | 'blind' | 'price';
export type RarityTierId = 'plankton' | 'too_clever' | 'schooler' | 'rare' | 'deep_cut' | 'krillion';

export interface RarityResult {
  tier: RarityTierId;
  label: string;
  badge: string;
  points: number;
  depthMeters: number;
  percentileText: string;
  percentileNum: number; // 0..100 where higher is deeper/rarer
  rankTitle: string;
  quip: string;
  answerText: string;
  mode: DiveMode;
  canNominate?: boolean;
  nominated?: boolean;
}

export interface AvatarChip {
  char: string;
  bg: string;
  text: string;
  stance?: 'buy' | 'skip' | 'neutral';
  name?: string;
}

export interface CommentMessage {
  id: string;
  author: string;
  avatarChar: string;
  content: string;
  likes: number;
  liked?: boolean;
  time: string;
  location?: string;
}

export interface CommentReply extends CommentMessage {
  replyToId: string;
  replyToAuthor: string;
}

export interface CommentItem extends CommentMessage {
  avatarBg: string;
  badge: string;
  stance: 'buy' | 'skip' | 'dupe';
  dupeName?: string;
  dupePrice?: number;
  replies?: CommentReply[];
}

export interface CommentReplyTarget {
  rootId: string;
  messageId: string;
  author: string;
}

export interface AuthorUpdate {
  id: string;
  time: string;
  text: string;
}

export interface SettlementReceipt {
  outcome: 'saved' | 'bought_happy' | 'regret';
  label: string;
  amount: number;
  note: string;
  date: string;
}

export interface FeedCard {
  id: string;
  feedInsertAfterId?: string;
  type: 'dive' | 'wish' | 'pk' | 'receipt' | 'party';
  title: string;
  subtitle: string;
  category: string;
  price?: number;
  statusLabel: string;
  surfaceColor: string; // soft muted pastel surface hex
  watermark?: string;
  skyFrom?: string;
  skyTo?: string;
  waveBack?: string;
  waveMid?: string;
  waveFront?: string;
  stickerType: 'appliances' | 'headphones' | 'camera' | 'brush' | 'party' | 'custom';
  customImageUrl?: string;
  customStickerized?: boolean;
  author: string;
  authorChar: string;
  authorBg: string;
  story: string;
  timeLeft?: string;
  buyVotes: number;
  skipVotes: number;
  userVote?: 'buy' | 'skip';
  // For PK cards
  optionA?: { name: string; price: number; tag: string; votes: number };
  optionB?: { name: string; price: number; tag: string; votes: number };
  // For Receipt cards
  receiptDate?: string;
  receiptActualUse?: string;
  receiptStamp?: string;
  resonateCount?: number;
  userResonated?: boolean;
  userWatching?: boolean;
  watchCount?: number;
  // Shared detail data
  avatars: AvatarChip[];
  aiSummaryBuy: string;
  aiSummarySkip: string;
  comments: CommentItem[];
  authorUpdates: AuthorUpdate[];
  settlement?: SettlementReceipt;
  groupId?: string;
}

export interface RichCardPayload {
  kind: 'product_vote' | 'mini_quiz' | 'buddy_invite';
  title: string;
  price?: number;
  // product_vote
  partnerVote?: 'buy' | 'skip';
  partnerReason?: string;
  // mini_quiz
  options?: string[];
  userChoice?: string;
  partnerChoice?: string;
  matchPct?: number;
  // buddy_invite
  accepted?: boolean;
  savedBonus?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other' | 'system';
  senderName: string;
  senderChar: string;
  senderBg: string;
  text?: string;
  richCard?: RichCardPayload;
  time: string;
}

export interface ChatThread {
  id: string;
  kind: 'group' | 'dm' | 'emergency';
  title: string;
  subtitle: string;
  avatarChar: string;
  avatarBg: string;
  surfaceColor?: string;
  unread: number;
  lastTime: string;
  relationTag: string; // e.g. "今日题 96% 撞脑洞"
  aiContext: string;
  icebreakers: string[];
  isBuddy?: boolean;
  sharedSaved?: number;
  // Anti-spam 3-message guard for non-buddy DMs
  unrepliedCount: number;
  partnerReplied: boolean;
  // For approval groups
  linkedCardId?: string;
  emergencyMinutesLeft?: number;
  messages: ChatMessage[];
}

export interface RadarCandidate {
  id: string;
  name: string;
  char: string;
  bg: string;
  surfaceColor: string;
  matchType: 'resonance' | 'complement' | 'dive';
  matchLabel: string;
  reason: string;
  savedTotal: number;
  badge: string;
  aiContext: string;
  icebreakers: string[];
}

export interface HistoryDiveCard {
  id: string;
  dateLabel: string;
  category: string;
  depthMeters: number;
  percentileText: string;
  percentileNum: number;
  rankTitle: string;
  tier: RarityTierId;
  surfaceColor: string;
}

export interface UserProfile {
  name: string;
  followingNames?: string[];
  handle: string;
  city: string;
  avatarChar: string;
  rankTitle: string;
  maxDepth: number;
  quizWeightPct: number;
  communityWeightPct: number;
  tags: string[];
  clarityPoints: number;
  totalDiveKm: number;
  helpedSavedAmount: number;
  boostCards: number;
  emergencyTickets: number;
  pkCards: number;
}
