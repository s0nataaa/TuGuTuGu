export type FoodCategory =
  | 'Bakery'
  | 'Meals'
  | 'Drinks'
  | 'Desserts'
  | 'Groceries'
  | 'Snacks & Deli';

export type ConsumerTab = 'home' | 'search' | 'explore' | 'orders' | 'profile' | 'impact';

export type EWalletProvider = 'GoPay' | 'ShopeePay';

export type PaymentMethod = 'ewallet' | 'cod';

export type PaymentStatus =
  | 'Paid'
  | 'Pending (Cash on Pickup)'
  | 'Free Claim'
  | 'Awaiting Payment' // e-wallet sudah dipesan, belum dibayar (menunggu webhook)
  | 'Failed';

export type PickupStatus = 'Ready for Pickup' | 'Completed' | 'Cancelled';

export type ExploreMode = 'area' | 'route';

export type DietaryPrefKey = 'halal' | 'vegetarian' | 'nutFree';

export interface ExploreArea {
  id: string;
  name: string;
  subtitle: string;
  badgeTitle: string;
  targetStamps: number;
  highlightMerchantIds: string[];
}

export interface ExploreRoutePreset {
  id: string;
  label: string;
  originName: string;
  destinationName: string;
  durationMin: number;
  originPoint: { x: number; y: number };
  destinationPoint: { x: number; y: number };
  polyline: { x: number; y: number }[];
  merchantIdsOnRoute: string[];
}

export interface HeatmapZone {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  intensity: number; // 0 to 1
}

export interface ExploreBadge {
  id: string;
  title: string;
  areaLabel: string;
  description: string;
  requiredMerchantIds: string[];
}

export interface ExploreMission {
  id: string;
  title: string;
  rewardLabel: string;
  progress: number;
  target: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  area: string;
  kgSaved: number;
  bagsRescued: number;
  isMe?: boolean;
}

export interface WishlistAlert {
  id: string;
  title: string;
  criteria: string;
  active: boolean;
}

export interface FoodListing {
  id: string;
  title: string;
  merchantId: string;
  merchantName: string;
  merchantCategory: string;
  category: FoodCategory;
  description: string;
  whatsInside: string[];
  dietaryTags: string[];
  image: string;
  originalPrice: number;
  discountedPrice: number; // 0 for free food
  discountPercent: number;
  stock: number;
  maxClaimPerUser?: number;
  distanceKm: number;
  neighborhood: string;
  pickupAddress: string;
  pickupWindow: string;
  expiresAtMs: number; // epoch ms for Ending Soon countdown
  rating: number;
  reviewCount: number;
  rescuedCount: number;
  isMidnightDeal?: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  isWeekendSpecial?: boolean;
  isBestDeal?: boolean;
  isRecommended?: boolean;
  coordinates: { x: number; y: number }; // 0-100 map percentages (DEPRECATED, dihitung dari lat/lng oleh src/api; hapus saat peta Leaflet jadi)
  lat?: number; // koordinat asli (dari DB)
  lng?: number;
  isActive?: boolean;
  // Explore & Gamification enrichment
  areaId?: string;
  pokestopCode?: string;
  releaseHour?: number; // 17 - 23
  halal?: boolean;
  vegetarian?: boolean;
  nutFree?: boolean;
  weightKg?: number;
  // Admin moderation & promotion sync (SCRUM-60 & SCRUM-62)
  moderationStatus?: ListingModerationStatus;
  moderationReason?: string;
  isPromoted?: boolean;
  promotionTier?: PromotionTier;
  promotionOrder?: number;
  adCpcBid?: number;
  adDailyBudget?: number;
  adDailySpent?: number;
  adClicksCount?: number;
  adPauseReason?: 'daily_budget_reached' | 'credit_depleted' | 'manual';
}

export interface AdCreditTransaction {
  id: string;
  type: 'topup' | 'spend';
  title: string;
  method: string;
  amount: number;
  createdAt: string;
}

export type SessionRole = 'consumer' | 'admin';

export type ListingModerationStatus = 'approved' | 'flagged' | 'taken_down';

export type PromotionTier = 'spotlight' | 'featured';

export type ManagedAccountRole = 'customer' | 'merchant';

export type ManagedAccountStatus = 'active' | 'pending_verification' | 'suspended';

export interface ManagedAccount {
  id: string;
  role: ManagedAccountRole;
  name: string;
  email: string;
  phone: string;
  neighborhood: string;
  category?: FoodCategory;
  status: ManagedAccountStatus;
  verified: boolean;
  joinedAt: string;
  rating?: number;
  totalOrdersCount?: number;
  totalSavingsAmount?: number;
  warningCount?: number;
}

export type ReportCategory =
  | 'Food Quality & Safety'
  | 'Misleading Price / Not Free'
  | 'Store Closed Early'
  | 'Missing Items'
  | 'Hygiene Concern'
  | 'Other';

export type ReportSeverity = 'low' | 'medium' | 'high';

export type ReportStatus = 'open' | 'in_review' | 'resolved' | 'dismissed';

export interface CustomerReport {
  id: string;
  reporterName: string;
  reporterEmail: string;
  targetType: 'listing' | 'order' | 'merchant';
  targetId: string;
  targetTitle: string;
  merchantId: string;
  merchantName: string;
  category: ReportCategory;
  description: string;
  severity: ReportSeverity;
  status: ReportStatus;
  createdAt: string;
  resolutionNote?: string;
  resolvedAt?: string;
}

export interface OrderRecord {
  id: string;
  type: 'paid' | 'free';
  listingId: string;
  listingTitle: string;
  listingImage: string;
  merchantId: string;
  merchantName: string;
  pickupAddress: string;
  pickupWindow: string;
  quantity: number;
  unitOriginalPrice: number;
  unitPaidPrice: number;
  totalAmount: number;
  totalSavings: number;
  paymentMethod?: PaymentMethod;
  ewalletProvider?: EWalletProvider;
  paymentStatus: PaymentStatus;
  pickupStatus: PickupStatus;
  customerName: string;
  createdAt: string;
  appliedVipVoucherCode?: string;
  vipDiscountAmount?: number;
  vipSponsorPartner?: EWalletProvider;
  // --- diisi oleh src/api (data dari DB) ---
  orderId?: string; // uuid di DB. `id` di atas = kode order yang tampil (TG-123456)
  qrToken?: string; // isi QR untuk consumer (jangan ditampilkan sebagai teks)
  createdAtIso?: string;
}

export type VipTier = 'regular' | 'plus';

export type VipPlanId = 'reg-1m' | 'reg-3m-new' | 'reg-3m' | 'reg-6m' | 'plus-6m';

export interface VipPlanOption {
  id: VipPlanId;
  tier: VipTier;
  name: string;
  durationLabel: string;
  durationMonths: number;
  price: number;
  monthlyEquivalentLabel: string;
  promoLabel?: string;
  isNewMemberOnly?: boolean;
  highlights: string[];
}

export interface VipMembershipState {
  isActive: boolean;
  tier: VipTier;
  planId: VipPlanId;
  planLabel: string;
  pricePaid: number;
  paymentProvider: EWalletProvider;
  activatedAtLabel: string;
  expiresLabel: string;
  autoRenew: boolean;
  hasUsedNewMemberPromo?: boolean;
}

export interface VipSubscriptionReceipt {
  id: string;
  planId: VipPlanId;
  planName: string;
  tier: VipTier;
  pricePaid: number;
  donationAmount: number;
  donationRatePercent: number;
  partnerName: string;
  paymentProvider: EWalletProvider;
  createdAt: string;
}

export type VipVoucherDiscountType = 'percent' | 'fixed' | 'tebus_rp1';

export interface VipVoucher {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  discountType: VipVoucherDiscountType;
  discountValue: number;
  maxDiscount?: number;
  minSpend: number;
  requiredTier: VipTier;
  sponsorPartner: EWalletProvider;
  applicableCategories?: FoodCategory[];
  tag: string;
  validityLabel: string;
  used: boolean;
}

export interface LocationOption {
  id: string;
  label: string;
  area: string;
  city: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  listingId?: string;
}

export interface MerchantAccount {
  id: string;
  storeName: string;
  category: FoodCategory;
  email: string;
  address: string;
  neighborhood: string;
  rating: number;
  lat?: number;
  lng?: number;
  isOpen?: boolean;
}
