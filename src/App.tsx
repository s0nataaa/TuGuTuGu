/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Compass,
  Home,
  ReceiptText,
  Search,
  ShoppingBag,
  User,
} from 'lucide-react';
import {
  AdCreditTransaction,
  ConsumerTab,
  CustomerReport,
  EWalletProvider,
  FoodCategory,
  FoodListing,
  ListingModerationStatus,
  LocationOption,
  ManagedAccount,
  MerchantAccount,
  NotificationItem,
  OrderRecord,
  PromotionTier,
  ReportStatus,
  SessionRole,
  VipMembershipState,
  VipPlanId,
  VipSubscriptionReceipt,
  VipVoucher,
} from './types/marketplace';
import {
  DEFAULT_VIP_MEMBERSHIP,
  DEMO_MERCHANT,
  INITIAL_CUSTOMER_REPORTS,
  INITIAL_LISTINGS,
  INITIAL_MANAGED_ACCOUNTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_VIP_VOUCHERS,
  LOCATION_OPTIONS,
  POTENTIAL_IMPACT_PARTNER,
  VIP_DONATION_RATE,
  VIP_PLANS,
  calculateVipDonation,
  isAdminEmail,
} from './data/mockMarketplace';
import { ConsumerHome } from './components/ConsumerHome';
import { ConsumerSearch } from './components/ConsumerSearch';
import { ConsumerExplore } from './components/ConsumerExplore';
import { ConsumerOrders } from './components/ConsumerOrders';
import { ConsumerProfile, CustomerProfileData } from './components/ConsumerProfile';
import { ConsumerAuth } from './components/ConsumerAuth';
import { ListingDetailSheet } from './components/ListingDetailSheet';
import { CheckoutFlow } from './components/CheckoutFlow';
import { MerchantPortal } from './components/MerchantPortal';
import { AdminDashboard } from './components/AdminDashboard';
import { ReportDraftInput } from './components/ReportIssueModal';
import { PromoPopupModal } from './components/PromoPopupModal';
import { VipHubModal, VipHubTab } from './components/VipHubModal';
import { ConsumerImpact } from './components/ConsumerImpact';

const DEFAULT_PROFILE: CustomerProfileData = {
  name: 'Nadia Pratama',
  email: 'nadia.pratama@tugutugu.id',
  phone: '+62 812-8842-4890',
};

const INITIAL_AD_TRANSACTIONS: AdCreditTransaction[] = [
  {
    id: 'ad-welcome-1',
    type: 'topup',
    title: 'Welcome Partner Ad Credit',
    method: 'Saldo Awal Mitra',
    amount: 50000,
    createdAt: 'Hari ini · 09:00',
  },
  {
    id: 'ad-cpc-bag-01',
    type: 'spend',
    title: 'CPC Klik · Morning Bakehouse Surprise Bag (4 klik)',
    method: 'Saldo Iklan (CPC)',
    amount: 4000,
    createdAt: 'Hari ini · 10:15',
  },
];

export default function App() {
  const [listings, setListings] = useState<FoodListing[]>(INITIAL_LISTINGS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [selectedLocation, setSelectedLocation] = useState<LocationOption>(LOCATION_OPTIONS[0]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(['bag-01', 'bag-04']);

  const [customerProfile, setCustomerProfile] = useState<CustomerProfileData>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_profile');
      if (saved) return JSON.parse(saved) as CustomerProfileData;
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });
  const [defaultWallet, setDefaultWallet] = useState<EWalletProvider>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_default_wallet');
      if (saved === 'GoPay' || saved === 'ShopeePay') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'GoPay';
  });

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_profile', JSON.stringify(customerProfile));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }, [customerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_default_wallet', defaultWallet);
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }, [defaultWallet]);

  const [managedAccounts, setManagedAccounts] = useState<ManagedAccount[]>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_managed_accounts');
      if (saved) return JSON.parse(saved) as ManagedAccount[];
    } catch {
      // ignore
    }
    return INITIAL_MANAGED_ACCOUNTS;
  });

  const [customerReports, setCustomerReports] = useState<CustomerReport[]>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_customer_reports');
      if (saved) return JSON.parse(saved) as CustomerReport[];
    } catch {
      // ignore
    }
    return INITIAL_CUSTOMER_REPORTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_managed_accounts', JSON.stringify(managedAccounts));
    } catch {
      // ignore
    }
  }, [managedAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_customer_reports', JSON.stringify(customerReports));
    } catch {
      // ignore
    }
  }, [customerReports]);

  const [adCreditBalance, setAdCreditBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_merchant_ad_credit');
      if (saved !== null) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // ignore
    }
    return 46000;
  });

  const [adTransactions, setAdTransactions] = useState<AdCreditTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_merchant_ad_ledger');
      if (saved) return JSON.parse(saved) as AdCreditTransaction[];
    } catch {
      // ignore
    }
    return INITIAL_AD_TRANSACTIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_merchant_ad_credit', String(adCreditBalance));
    } catch {
      // ignore
    }
  }, [adCreditBalance]);

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_merchant_ad_ledger', JSON.stringify(adTransactions));
    } catch {
      // ignore
    }
  }, [adTransactions]);

  const [vipMembership, setVipMembership] = useState<VipMembershipState>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_vip_membership');
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<VipMembershipState>;
        const validPlanId = VIP_PLANS.some((p) => p.id === parsed.planId)
          ? (parsed.planId as VipPlanId)
          : DEFAULT_VIP_MEMBERSHIP.planId;
        return {
          ...DEFAULT_VIP_MEMBERSHIP,
          ...parsed,
          planId: validPlanId,
          hasUsedNewMemberPromo: Boolean(parsed.hasUsedNewMemberPromo),
        };
      }
    } catch {
      // ignore
    }
    return DEFAULT_VIP_MEMBERSHIP;
  });

  const [vipVouchers, setVipVouchers] = useState<VipVoucher[]>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_vip_vouchers');
      if (saved) {
        const parsed = JSON.parse(saved) as VipVoucher[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((v) => {
            const template = INITIAL_VIP_VOUCHERS.find((init) => init.id === v.id);
            return {
              ...v,
              sponsorPartner: v.sponsorPartner || template?.sponsorPartner || 'GoPay',
            };
          });
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_VIP_VOUCHERS;
  });

  const [vipReceipts, setVipReceipts] = useState<VipSubscriptionReceipt[]>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_vip_receipts');
      if (saved) {
        const parsed = JSON.parse(saved) as VipSubscriptionReceipt[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_vip_membership', JSON.stringify(vipMembership));
    } catch {
      // ignore
    }
  }, [vipMembership]);

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_vip_vouchers', JSON.stringify(vipVouchers));
    } catch {
      // ignore
    }
  }, [vipVouchers]);

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_vip_receipts', JSON.stringify(vipReceipts));
    } catch {
      // ignore
    }
  }, [vipReceipts]);

  const handleResetDemoData = () => {
    try {
      [
        'tugutugu_profile',
        'tugutugu_default_wallet',
        'tugutugu_saved_locations',
        'tugutugu_wallets',
        'tugutugu_dietary_prefs',
        'tugutugu_alert_settings',
        'tugutugu_wishlist_alerts',
        'tugutugu_security_settings',
        'tugutugu_merchant_account',
        'tugutugu_merchant_settings',
        'tugutugu_merchant_ad_credit',
        'tugutugu_merchant_ad_ledger',
        'tugutugu_managed_accounts',
        'tugutugu_customer_reports',
        'tugutugu_session_role',
        'tugutugu_vip_membership',
        'tugutugu_vip_vouchers',
        'tugutugu_vip_receipts',
      ].forEach((key) => localStorage.removeItem(key));
    } catch {
      // ignore
    }
    setCustomerProfile(DEFAULT_PROFILE);
    setDefaultWallet('GoPay');
    setSelectedLocation(LOCATION_OPTIONS[0]);
    setMerchantAccount(null);
    setManagedAccounts(INITIAL_MANAGED_ACCOUNTS);
    setCustomerReports(INITIAL_CUSTOMER_REPORTS);
    setListings(INITIAL_LISTINGS);
    setOrders(INITIAL_ORDERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAdCreditBalance(46000);
    setAdTransactions(INITIAL_AD_TRANSACTIONS);
    setVipMembership(DEFAULT_VIP_MEMBERSHIP);
    setVipVouchers(INITIAL_VIP_VOUCHERS);
    setVipReceipts([]);
  };

  // Consumer Navigation
  const [activeTab, setActiveTab] = useState<ConsumerTab>('home');
  const [searchSeedQuery, setSearchSeedQuery] = useState('');
  const [searchSeedCategory, setSearchSeedCategory] = useState<FoodCategory | 'All'>('All');
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);

  // Detail, Checkout, VIP Hub & Launch Promo Ad Overlays
  const [detailListing, setDetailListing] = useState<FoodListing | null>(null);
  const [checkoutListing, setCheckoutListing] = useState<FoodListing | null>(null);
  const [vipHubOpen, setVipHubOpen] = useState(false);
  const [vipHubTab, setVipHubTab] = useState<VipHubTab>('packages');
  const [showPromoPopup, setShowPromoPopup] = useState<boolean>(true);

  // Theme State (light | dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('tugutugu_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Consumer & Admin Auth Flow
  const [isConsumerAuthenticated, setIsConsumerAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_consumer_auth');
      if (saved !== null) return saved === 'true';
    } catch {
      // ignore
    }
    return true;
  });

  const [sessionRole, setSessionRole] = useState<SessionRole>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_session_role');
      if (saved === 'admin' || saved === 'consumer') return saved;
    } catch {
      // ignore
    }
    return isAdminEmail(customerProfile.email) ? 'admin' : 'consumer';
  });

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_consumer_auth', String(isConsumerAuthenticated));
    } catch {
      // ignore
    }
  }, [isConsumerAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem('tugutugu_session_role', sessionRole);
    } catch {
      // ignore
    }
  }, [sessionRole]);

  // Merchant Flow Mode
  const [appMode, setAppMode] = useState<'consumer' | 'merchant'>('consumer');
  const [merchantViewMode, setMerchantViewMode] = useState<'login' | 'register' | 'dashboard'>(
    'login'
  );
  const [merchantAccount, setMerchantAccount] = useState<MerchantAccount | null>(() => {
    try {
      const saved = localStorage.getItem('tugutugu_merchant_account');
      if (saved) return JSON.parse(saved) as MerchantAccount;
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (merchantAccount) {
        localStorage.setItem('tugutugu_merchant_account', JSON.stringify(merchantAccount));
      } else {
        localStorage.removeItem('tugutugu_merchant_account');
      }
    } catch {
      // ignore
    }
  }, [merchantAccount]);

  const activeOrdersCount = orders.filter((o) => o.pickupStatus === 'Ready for Pickup').length;

  const recordRecentlyViewed = (listingId: string) => {
    setRecentlyViewedIds((prev) => [listingId, ...prev.filter((id) => id !== listingId)].slice(0, 6));
  };

  const formatAdTxTime = () => {
    const nowDate = new Date();
    const hh = String(nowDate.getHours()).padStart(2, '0');
    const mm = String(nowDate.getMinutes()).padStart(2, '0');
    return `Hari ini · ${hh}:${mm}`;
  };

  const handleTopUpAdCredit = (amount: number, methodLabel: string) => {
    setAdCreditBalance((prev) => prev + amount);
    setAdTransactions((prev) => [
      {
        id: `ad-topup-${Date.now()}`,
        type: 'topup',
        title: `Top Up Saldo Iklan via ${methodLabel}`,
        method: methodLabel,
        amount,
        createdAt: formatAdTxTime(),
      },
      ...prev,
    ]);
  };

  const recordPromotedClick = (
    listing: FoodListing
  ): { charged: boolean; amount: number; pauseReason?: 'daily_budget_reached' | 'credit_depleted' } => {
    const activeMerchantId = merchantAccount?.id ?? DEMO_MERCHANT.id;
    if (
      !listing.isPromoted ||
      listing.moderationStatus === 'taken_down' ||
      listing.merchantId !== activeMerchantId
    ) {
      return { charged: false, amount: 0 };
    }

    const bid = listing.adCpcBid ?? (listing.promotionTier === 'spotlight' ? 1000 : 500);
    const dailyCap = listing.adDailyBudget ?? 20000;
    const currentSpent = listing.adDailySpent ?? 0;

    if (adCreditBalance < bid) {
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id ? { ...l, isPromoted: false, adPauseReason: 'credit_depleted' } : l
        )
      );
      return { charged: false, amount: 0, pauseReason: 'credit_depleted' };
    }

    if (currentSpent + bid > dailyCap) {
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id
            ? { ...l, isPromoted: false, adPauseReason: 'daily_budget_reached' }
            : l
        )
      );
      return { charged: false, amount: 0, pauseReason: 'daily_budget_reached' };
    }

    const nextSpent = currentSpent + bid;
    const nextClicks = (listing.adClicksCount ?? 0) + 1;
    const nextBalance = Math.max(0, adCreditBalance - bid);
    const reachedDailyCap = nextSpent + bid > dailyCap;
    const depletedBalance = nextBalance < bid;
    const nextPauseReason: 'daily_budget_reached' | 'credit_depleted' | undefined = reachedDailyCap
      ? 'daily_budget_reached'
      : depletedBalance
        ? 'credit_depleted'
        : undefined;
    const shouldStayPromoted = !nextPauseReason;

    setAdCreditBalance(nextBalance);
    setListings((prev) =>
      prev.map((l) =>
        l.id === listing.id
          ? {
              ...l,
              adClicksCount: nextClicks,
              adDailySpent: nextSpent,
              isPromoted: shouldStayPromoted,
              adPauseReason: nextPauseReason,
            }
          : l
      )
    );

    const ledgerId = `ad-cpc-${listing.id}`;
    setAdTransactions((prev) => {
      const existing = prev.find((tx) => tx.id === ledgerId);
      if (existing) {
        return prev.map((tx) =>
          tx.id === ledgerId
            ? {
                ...tx,
                title: `CPC Klik · ${listing.title} (${nextClicks} klik)`,
                amount: existing.amount + bid,
                createdAt: formatAdTxTime(),
              }
            : tx
        );
      }
      return [
        {
          id: ledgerId,
          type: 'spend',
          title: `CPC Klik · ${listing.title} (${nextClicks} klik)`,
          method: 'Saldo Iklan (CPC)',
          amount: bid,
          createdAt: formatAdTxTime(),
        },
        ...prev,
      ];
    });

    return {
      charged: true,
      amount: bid,
      pauseReason: nextPauseReason,
    };
  };

  const handleSelectListing = (listing: FoodListing) => {
    recordPromotedClick(listing);
    recordRecentlyViewed(listing.id);
    setDetailListing(listing);
  };

  const handleQuickAction = (listing: FoodListing) => {
    recordPromotedClick(listing);
    recordRecentlyViewed(listing.id);
    setDetailListing(null);
    setCheckoutListing(listing);
  };

  const handleSearchFromHome = (query: string, category: FoodCategory | 'All' = 'All') => {
    setSearchSeedQuery(query);
    setSearchSeedCategory(category);
    setActiveTab('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVipHub = (tab: VipHubTab = 'packages') => {
    setVipHubTab(tab);
    setVipHubOpen(true);
  };

  const handleActivateVipPlan = (planId: VipPlanId, provider: EWalletProvider) => {
    const plan = VIP_PLANS.find((p) => p.id === planId) ?? VIP_PLANS[0];
    const nowDate = new Date();
    const expiryDate = new Date(nowDate);
    expiryDate.setMonth(expiryDate.getMonth() + plan.durationMonths);
    const expiresLabel = expiryDate.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    setVipMembership((prev) => ({
      isActive: true,
      tier: plan.tier,
      planId: plan.id,
      planLabel: `${plan.name} · ${plan.durationLabel}`,
      pricePaid: plan.price,
      paymentProvider: provider,
      activatedAtLabel: 'Hari ini',
      expiresLabel,
      autoRenew: true,
      hasUsedNewMemberPromo: Boolean(prev.hasUsedNewMemberPromo || plan.isNewMemberOnly),
    }));
    const newReceipt: VipSubscriptionReceipt = {
      id: `VIP-${Math.floor(100000 + Math.random() * 900000)}`,
      planId: plan.id,
      planName: `${plan.name} (${plan.durationLabel})`,
      tier: plan.tier,
      pricePaid: plan.price,
      donationAmount: calculateVipDonation(plan.price),
      donationRatePercent: Math.round(VIP_DONATION_RATE * 100),
      partnerName: POTENTIAL_IMPACT_PARTNER.name,
      paymentProvider: provider,
      createdAt: 'Hari ini',
    };
    setVipReceipts((prev) => [newReceipt, ...prev]);
    setVipVouchers(INITIAL_VIP_VOUCHERS.map((v) => ({ ...v, used: false })));
  };

  const handleCancelVipMembership = () => {
    setVipMembership(DEFAULT_VIP_MEMBERSHIP);
  };

  const handleCompleteOrder = (newOrder: OrderRecord) => {
    setOrders((prev) => [newOrder, ...prev]);
    setListings((prev) =>
      prev.map((item) =>
        item.id === newOrder.listingId
          ? { ...item, stock: Math.max(0, item.stock - newOrder.quantity) }
          : item
      )
    );
    if (newOrder.appliedVipVoucherCode) {
      setVipVouchers((prev) =>
        prev.map((v) =>
          v.code === newOrder.appliedVipVoucherCode ? { ...v, used: true } : v
        )
      );
    }
  };

  const handleViewMyOrder = (orderId: string) => {
    setCheckoutListing(null);
    setDetailListing(null);
    setHighlightedOrderId(orderId);
    setActiveTab('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.pickupStatus !== 'Ready for Pickup') return;

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, pickupStatus: 'Cancelled' } : o))
    );
    setListings((prev) =>
      prev.map((l) =>
        l.id === target.listingId ? { ...l, stock: l.stock + target.quantity } : l
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Merchant Actions
  const handleOpenMerchantLogin = () => {
    setAppMode('merchant');
    setMerchantViewMode(merchantAccount ? 'dashboard' : 'login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMerchantRegister = () => {
    setAppMode('merchant');
    setMerchantViewMode('register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMerchantAuthenticate = (merchant: MerchantAccount) => {
    setMerchantAccount(merchant);
    setMerchantViewMode('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMerchantLogout = () => {
    setMerchantAccount(null);
    setAppMode('consumer');
    setActiveTab('profile');
  };

  const handleConsumerLogout = () => {
    setDetailListing(null);
    setCheckoutListing(null);
    setAppMode('consumer');
    setSessionRole('consumer');
    setIsConsumerAuthenticated(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConsumerAuthenticate = (nextProfile: CustomerProfileData) => {
    setCustomerProfile(nextProfile);
    const nextRole: SessionRole = isAdminEmail(nextProfile.email) ? 'admin' : 'consumer';
    setSessionRole(nextRole);
    setAppMode('consumer');
    setIsConsumerAuthenticated(true);
    setShowPromoPopup(nextRole === 'consumer');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin & Moderation Handlers (SCRUM-58)
  const handleVerifyMerchant = (accountId: string) => {
    setManagedAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              verified: true,
              status: acc.status === 'pending_verification' ? 'active' : acc.status,
            }
          : acc
      )
    );
  };

  const handleToggleAccountSuspend = (accountId: string) => {
    setManagedAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              status:
                acc.status === 'suspended'
                  ? acc.role === 'merchant' && !acc.verified
                    ? 'pending_verification'
                    : 'active'
                  : 'suspended',
            }
          : acc
      )
    );
  };

  const handleModerateListing = (
    listingId: string,
    status: ListingModerationStatus,
    reason?: string
  ) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === listingId
          ? {
              ...item,
              moderationStatus: status,
              moderationReason: reason,
              isPromoted: status === 'taken_down' ? false : item.isPromoted,
            }
          : item
      )
    );
  };

  const handleUpdatePromotion = (
    listingId: string,
    promoted: boolean,
    tier: PromotionTier = 'featured'
  ) => {
    setListings((prev) => {
      const currentMax = prev.reduce(
        (max, l) => (l.isPromoted && l.promotionOrder ? Math.max(max, l.promotionOrder) : max),
        0
      );
      return prev.map((item) =>
        item.id === listingId
          ? {
              ...item,
              isPromoted: promoted,
              promotionTier: promoted ? tier : undefined,
              promotionOrder: promoted
                ? (item.promotionOrder ?? currentMax + 1)
                : undefined,
            }
          : item
      );
    });
  };

  const handleReorderPromotion = (listingId: string, direction: 'up' | 'down') => {
    setListings((prev) => {
      const promoted = prev
        .filter((l) => l.isPromoted && l.moderationStatus !== 'taken_down')
        .sort((a, b) => (a.promotionOrder ?? 99) - (b.promotionOrder ?? 99));
      const idx = promoted.findIndex((l) => l.id === listingId);
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx < 0 || swapIdx < 0 || swapIdx >= promoted.length) return prev;

      const orderedIds = promoted.map((l) => l.id);
      const temp = orderedIds[idx];
      orderedIds[idx] = orderedIds[swapIdx];
      orderedIds[swapIdx] = temp;

      return prev.map((item) => {
        const nextPos = orderedIds.indexOf(item.id);
        return nextPos >= 0 ? { ...item, promotionOrder: nextPos + 1 } : item;
      });
    });
  };

  const handleUpdateReportStatus = (
    reportId: string,
    status: ReportStatus,
    resolutionNote?: string
  ) => {
    setCustomerReports((prev) =>
      prev.map((rep) =>
        rep.id === reportId
          ? {
              ...rep,
              status,
              resolutionNote: resolutionNote ?? rep.resolutionNote,
              resolvedAt:
                status === 'resolved' || status === 'dismissed' ? 'Just now' : rep.resolvedAt,
            }
          : rep
      )
    );
  };

  const handleSubmitCustomerReport = (draft: ReportDraftInput) => {
    const nextReport: CustomerReport = {
      id: `REP-${Math.floor(2100 + Math.random() * 7899)}`,
      reporterName: customerProfile.name,
      reporterEmail: customerProfile.email,
      targetType: draft.targetType,
      targetId: draft.targetId,
      targetTitle: draft.targetTitle,
      merchantId: draft.merchantId,
      merchantName: draft.merchantName,
      category: draft.category,
      description: draft.description,
      severity: draft.severity,
      status: 'open',
      createdAt: 'Just now',
    };
    setCustomerReports((prev) => [nextReport, ...prev]);
  };

  const handleConfirmCodAndPickup = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: 'Paid', pickupStatus: 'Completed' }
          : o
      )
    );
  };

  const handleVerifyQrPickup = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, pickupStatus: 'Completed' } : o))
    );
  };

  const handleUpdateMerchant = (updated: MerchantAccount) => {
    setMerchantAccount(updated);
    setListings((prev) =>
      prev.map((l) =>
        l.merchantId === updated.id
          ? {
              ...l,
              merchantName: updated.storeName,
              pickupAddress: updated.address,
              neighborhood: updated.neighborhood,
            }
          : l
      )
    );
  };

  const handleAdjustStock = (listingId: string, delta: number) => {
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, stock: Math.max(0, l.stock + delta) } : l))
    );
  };

  const handleCreateListing = (newBag: FoodListing) => {
    setListings((prev) => [newBag, ...prev]);
  };

  const handleUpdateListing = (updatedBag: FoodListing) => {
    setListings((prev) => prev.map((l) => (l.id === updatedBag.id ? updatedBag : l)));
  };

  const handleDeleteListing = (listingId: string) => {
    setListings((prev) => prev.filter((l) => l.id !== listingId));
  };

  // Enforce user login before accessing consumer, merchant, or admin views
  if (!isConsumerAuthenticated) {
    return (
      <ConsumerAuth
        defaultEmail={customerProfile.email}
        onAuthenticate={handleConsumerAuthenticate}
      />
    );
  }

  // Stealth Admin Route: Automatically mounted when signed in with an admin account
  if (sessionRole === 'admin') {
    return (
      <AdminDashboard
        adminEmail={customerProfile.email}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        accounts={managedAccounts}
        listings={listings}
        orders={orders}
        reports={customerReports}
        onVerifyMerchant={handleVerifyMerchant}
        onToggleAccountSuspend={handleToggleAccountSuspend}
        onModerateListing={handleModerateListing}
        onUpdatePromotion={handleUpdatePromotion}
        onReorderPromotion={handleReorderPromotion}
        onUpdateReportStatus={handleUpdateReportStatus}
        onSignOut={handleConsumerLogout}
      />
    );
  }

  // Enforce customer suspension created in Admin Accounts (4.3.1)
  const matchedCustomerAccount = managedAccounts.find(
    (a) =>
      a.role === 'customer' &&
      a.email.toLowerCase() === customerProfile.email.trim().toLowerCase()
  );
  if (matchedCustomerAccount?.status === 'suspended') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FCF9F8] px-4 text-center dark:bg-[#0D0E0D] dark:text-[#F3F4F6]">
        <div className="max-w-md rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm dark:border-[#2A2D2A] dark:bg-[#161816]">
          <h1 className="font-display text-lg font-bold text-[#B42318] dark:text-[#FCA5A5]">
            Account Temporarily Suspended
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6B6B6B] dark:text-[#A3A8A3]">
            The account <strong className="font-mono">{customerProfile.email}</strong> has been
            suspended by TuGuTuGu platform administration. Please sign in with another account.
          </p>
          <button
            type="button"
            onClick={handleConsumerLogout}
            className="mt-5 min-h-[44px] w-full rounded-xl bg-black px-4 font-display text-xs font-semibold text-white dark:bg-[#06C167] dark:text-[#00210D]"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  // Filter out listings taken down by Admin moderation (4.3.2)
  const visibleListings = listings.filter((l) => l.moderationStatus !== 'taken_down');

  // Render Merchant Mode (only accessible after logging in as user)
  if (appMode === 'merchant') {
    return (
      <div className="min-h-screen overflow-x-hidden bg-[#FCF9F8] dark:bg-[#0D0E0D]">
        <MerchantPortal
          mode={merchantViewMode}
          merchant={merchantAccount}
          listings={listings}
          orders={orders}
          adCreditBalance={adCreditBalance}
          adTransactions={adTransactions}
          onTopUpAdCredit={handleTopUpAdCredit}
          onSimulateAdClick={recordPromotedClick}
          onChangeMode={setMerchantViewMode}
          onExitToConsumer={() => {
            setAppMode('consumer');
            setActiveTab('profile');
          }}
          onAuthenticate={handleMerchantAuthenticate}
          onUpdateMerchant={handleUpdateMerchant}
          onLogout={handleMerchantLogout}
          onConfirmCodAndPickup={handleConfirmCodAndPickup}
          onVerifyQrPickup={handleVerifyQrPickup}
          onCancelOrder={handleCancelOrder}
          onAdjustStock={handleAdjustStock}
          onCreateListing={handleCreateListing}
          onUpdateListing={handleUpdateListing}
          onDeleteListing={handleDeleteListing}
        />
      </div>
    );
  }

  const navItems: {
    id: ConsumerTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'orders', label: 'Orders', icon: ReceiptText, badge: activeOrdersCount },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-white pb-[calc(4.5rem+env(safe-area-inset-bottom))] dark:bg-[#0D0E0D] dark:text-[#F3F4F6] md:pb-10">
      {/* Mobile Compact Brand Strip (non-sticky so sticky height stays strictly under mobile cap) */}
      <div className="flex items-center justify-between border-b border-[#E5E5E5] bg-white px-4 py-2.5 dark:border-[#262926] dark:bg-[#141614] md:hidden">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center text-left"
        >
          <span className="font-display text-base font-bold tracking-tight text-black dark:text-white">
            TuGu<span className="text-[#006D37] dark:text-[#06C167]">TuGu</span>
          </span>
        </button>

        {activeOrdersCount > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#F6F6F6] px-3 py-1 text-xs font-semibold text-[#1A1A1A] dark:bg-[#1E211E] dark:text-[#F3F4F6]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#006D37] dark:text-[#06C167]" />
            <span className="tabular-nums">{activeOrdersCount} active</span>
          </button>
        )}
      </div>

      {/* Desktop Top Navigation Bar (clean 3-zone contract) */}
      <header className="sticky top-0 z-30 hidden border-b border-[#E5E5E5] bg-white/98 dark:border-[#262926] dark:bg-[#141614]/98 md:block">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center font-display text-xl font-bold tracking-tight text-black whitespace-nowrap shrink-0 dark:text-white"
          >
            <span>
              TuGu<span className="text-[#006D37] dark:text-[#06C167]">TuGu</span>
            </span>
          </button>

          <nav className="flex items-center gap-7" aria-label="Consumer navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'font-semibold text-black after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:bg-[#06C167] dark:text-white'
                      : 'text-[#6B6B6B] hover:text-black dark:text-[#A3A8A3] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {item.badge ? ` (${item.badge})` : ''}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-black px-4 font-display text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-[transform,background-color] duration-150 ease-out hover:bg-[#1B1B1B] active:scale-[0.98] dark:bg-[#1E211E] dark:border dark:border-[#2E322E] dark:hover:bg-[#272B27]"
          >
            <ShoppingBag className="h-4 w-4 text-[#06C167]" />
            <span>Active Pickups ({activeOrdersCount})</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6">
        {activeTab === 'home' && (
          <ConsumerHome
            listings={visibleListings}
            recentlyViewedIds={recentlyViewedIds}
            selectedLocation={selectedLocation}
            notifications={notifications}
            vipMembership={vipMembership}
            vipVouchers={vipVouchers}
            onSelectLocation={setSelectedLocation}
            onMarkAllRead={handleMarkAllRead}
            onSearchSubmit={handleSearchFromHome}
            onSelectListing={handleSelectListing}
            onQuickAction={handleQuickAction}
            onOpenVipHub={handleOpenVipHub}
            onOpenImpact={() => {
              setActiveTab('impact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'search' && (
          <ConsumerSearch
            key={`${searchSeedQuery}-${searchSeedCategory}`}
            listings={visibleListings}
            initialQuery={searchSeedQuery}
            initialCategory={searchSeedCategory}
            onSelectListing={handleSelectListing}
            onQuickAction={handleQuickAction}
          />
        )}

        {activeTab === 'explore' && (
          <ConsumerExplore
            listings={visibleListings}
            orders={orders}
            onSelectListing={handleSelectListing}
            onQuickAction={handleQuickAction}
          />
        )}

        {activeTab === 'orders' && (
          <ConsumerOrders
            orders={orders}
            listings={listings}
            vipMembership={vipMembership}
            vipReceipts={vipReceipts}
            highlightedOrderId={highlightedOrderId}
            onClearHighlight={() => setHighlightedOrderId(null)}
            onCancelOrder={handleCancelOrder}
            onExploreHome={() => setActiveTab('home')}
            onSelectListing={handleSelectListing}
            onSubmitReport={handleSubmitCustomerReport}
          />
        )}

        {activeTab === 'profile' && (
          <ConsumerProfile
            profile={customerProfile}
            onUpdateProfile={setCustomerProfile}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            defaultWallet={defaultWallet}
            onSelectDefaultWallet={setDefaultWallet}
            orders={orders}
            vipMembership={vipMembership}
            vipVouchers={vipVouchers}
            vipReceipts={vipReceipts}
            onOpenVipHub={handleOpenVipHub}
            onOpenImpact={() => {
              setActiveTab('impact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            theme={theme}
            onChangeTheme={setTheme}
            onOpenMerchantLogin={handleOpenMerchantLogin}
            onOpenMerchantRegister={handleOpenMerchantRegister}
            onNavigateOrders={() => setActiveTab('orders')}
            onLogout={handleConsumerLogout}
            onResetDemoData={handleResetDemoData}
          />
        )}

        {activeTab === 'impact' && (
          <ConsumerImpact
            listings={visibleListings}
            orders={orders}
            vipMembership={vipMembership}
            vipReceipts={vipReceipts}
            onBack={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenVipHub={() => handleOpenVipHub('packages')}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation (Home, Search, Explore, Orders, Profile) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E5E5E5] bg-white/98 pb-[env(safe-area-inset-bottom)] dark:border-[#262926] dark:bg-[#141614]/98 md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-[transform,color] duration-150 ease-out active:scale-95 ${
                  active
                    ? 'text-black dark:text-white'
                    : 'text-[#6B6B6B] dark:text-[#9CA39E]'
                }`}
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#06C167] px-1 text-[10px] font-bold text-[#00210D] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#06C167]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Listing Detail Modal / Bottom Sheet */}
      <ListingDetailSheet
        listing={detailListing}
        onClose={() => setDetailListing(null)}
        onStartAction={handleQuickAction}
        onSubmitReport={handleSubmitCustomerReport}
      />

      {/* Checkout / Free Claim Flow Modal */}
      {checkoutListing && (
        <CheckoutFlow
          key={checkoutListing.id}
          listing={checkoutListing}
          customerName={customerProfile.name}
          defaultWallet={defaultWallet}
          vipMembership={vipMembership}
          vipVouchers={vipVouchers}
          onOpenVipHub={handleOpenVipHub}
          onClose={() => setCheckoutListing(null)}
          onCompleteOrder={handleCompleteOrder}
          onViewMyOrder={handleViewMyOrder}
        />
      )}

      {/* TuGuTuGu VIP Hub Modal */}
      <VipHubModal
        isOpen={vipHubOpen}
        initialTab={vipHubTab}
        vipMembership={vipMembership}
        vipVouchers={vipVouchers}
        defaultWallet={defaultWallet}
        onClose={() => setVipHubOpen(false)}
        onActivatePlan={handleActivateVipPlan}
        onCancelMembership={handleCancelVipMembership}
        onUseVoucherInSearch={(category) => {
          setCheckoutListing(null);
          setDetailListing(null);
          handleSearchFromHome('', category);
        }}
      />

      {/* Mobile-Breakpoint Launch Promo Pop-up Ad (GoPay & Shopee Collab) */}
      {showPromoPopup && !detailListing && !checkoutListing && !vipHubOpen && visibleListings.length > 0 && (
        <PromoPopupModal
          listings={visibleListings}
          onClose={() => setShowPromoPopup(false)}
          onSelectProduct={(listing) => {
            setShowPromoPopup(false);
            handleSelectListing(listing);
          }}
          onExplorePromo={() => {
            setShowPromoPopup(false);
            handleSearchFromHome('', 'All');
          }}
        />
      )}
    </div>
  );
}
