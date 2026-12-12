import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Moon,
  PackageCheck,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  UserCheck,
  UserX,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  CustomerReport,
  FoodListing,
  ListingModerationStatus,
  ManagedAccount,
  ManagedAccountRole,
  ManagedAccountStatus,
  OrderRecord,
  PromotionTier,
  ReportSeverity,
  ReportStatus,
} from '../types/marketplace';
import { formatRupiah } from '../data/mockMarketplace';

type AdminSection = 'overview' | 'accounts' | 'listings' | 'reports' | 'promotions';

interface AdminDashboardProps {
  adminEmail: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  accounts: ManagedAccount[];
  listings: FoodListing[];
  orders: OrderRecord[];
  reports: CustomerReport[];
  onVerifyMerchant: (accountId: string) => void;
  onToggleAccountSuspend: (accountId: string) => void;
  onModerateListing: (
    listingId: string,
    status: ListingModerationStatus,
    reason?: string
  ) => void;
  onUpdatePromotion: (listingId: string, promoted: boolean, tier?: PromotionTier) => void;
  onReorderPromotion: (listingId: string, direction: 'up' | 'down') => void;
  onUpdateReportStatus: (
    reportId: string,
    status: ReportStatus,
    resolutionNote?: string
  ) => void;
  onSignOut: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminEmail,
  theme,
  onToggleTheme,
  accounts,
  listings,
  orders,
  reports,
  onVerifyMerchant,
  onToggleAccountSuspend,
  onModerateListing,
  onUpdatePromotion,
  onReorderPromotion,
  onUpdateReportStatus,
  onSignOut,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [toast, setToast] = useState<string | null>(null);

  // 4.3.1 Accounts state
  const [accountRoleTab, setAccountRoleTab] = useState<ManagedAccountRole>('merchant');
  const [accountSearch, setAccountSearch] = useState('');
  const [accountStatusFilter, setAccountStatusFilter] = useState<'all' | ManagedAccountStatus>('all');
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  // 4.3.2 Listings monitor state
  const [listingSearch, setListingSearch] = useState('');
  const [listingFilter, setListingFilter] = useState<
    'all' | ListingModerationStatus | 'free'
  >('all');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [moderationReasonDraft, setModerationReasonDraft] = useState('');

  // 4.3.3 Reports state
  const [reportStatusFilter, setReportStatusFilter] = useState<'all' | ReportStatus>('all');
  const [reportSeverityFilter, setReportSeverityFilter] = useState<'all' | ReportSeverity>('all');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(
    reports.find((r) => r.status === 'open')?.id ?? reports[0]?.id ?? null
  );
  const [resolutionDraft, setResolutionDraft] = useState('');

  // 4.3.4 Promoted listings state
  const [promoSearch, setPromoSearch] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Aggregated overview KPIs
  const pendingVerifications = useMemo(
    () => accounts.filter((a) => a.role === 'merchant' && !a.verified),
    [accounts]
  );
  const suspendedAccountsCount = useMemo(
    () => accounts.filter((a) => a.status === 'suspended').length,
    [accounts]
  );
  const flaggedListingsCount = useMemo(
    () => listings.filter((l) => l.moderationStatus === 'flagged').length,
    [listings]
  );
  const takenDownListingsCount = useMemo(
    () => listings.filter((l) => l.moderationStatus === 'taken_down').length,
    [listings]
  );
  const openReports = useMemo(
    () => reports.filter((r) => r.status === 'open' || r.status === 'in_review'),
    [reports]
  );
  const promotedListings = useMemo(
    () =>
      listings
        .filter((l) => l.isPromoted && l.moderationStatus !== 'taken_down')
        .sort((a, b) => (a.promotionOrder ?? 99) - (b.promotionOrder ?? 99)),
    [listings]
  );

  // Aggregate & anonymous surplus trend insights (for Admin Overview)
  const surplusTrendInsights = useMemo(() => {
    const activeListings = listings.filter((l) => l.moderationStatus !== 'taken_down');
    const totalBags = Math.max(1, activeListings.length);

    const earlyCount = activeListings.filter((l) => (l.releaseHour ?? 19) < 19).length;
    const eveningCount = activeListings.filter(
      (l) => (l.releaseHour ?? 19) >= 19 && (l.releaseHour ?? 19) <= 21
    ).length;
    const lateCount = activeListings.filter((l) => (l.releaseHour ?? 19) > 21).length;

    const windows = [
      {
        label: '17:00 – 19:00 (Early Drop)',
        count: earlyCount,
        pct: Math.round((earlyCount / totalBags) * 100),
      },
      {
        label: '19:00 – 21:30 (Evening Peak)',
        count: eveningCount,
        pct: Math.round((eveningCount / totalBags) * 100),
      },
      {
        label: '21:30 – 23:45 (Midnight & Late)',
        count: lateCount,
        pct: Math.round((lateCount / totalBags) * 100),
      },
    ];

    const categoryTotals = new Map<string, { bags: number; rescued: number }>();
    activeListings.forEach((l) => {
      const current = categoryTotals.get(l.category) ?? { bags: 0, rescued: 0 };
      categoryTotals.set(l.category, {
        bags: current.bags + 1,
        rescued: current.rescued + l.rescuedCount,
      });
    });

    const categories = Array.from(categoryTotals.entries())
      .map(([category, stats]) => ({
        category,
        bags: stats.bags,
        rescued: stats.rescued,
        pct: Math.round((stats.bags / totalBags) * 100),
      }))
      .sort((a, b) => b.bags - a.bags || b.rescued - a.rescued)
      .slice(0, 4);

    return { windows, categories };
  }, [listings]);

  // Filtered 4.3.1 accounts
  const filteredAccounts = useMemo(() => {
    const q = accountSearch.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (acc.role !== accountRoleTab) return false;
      if (accountStatusFilter !== 'all' && acc.status !== accountStatusFilter) return false;
      if (q) {
        const hay = `${acc.name} ${acc.email} ${acc.neighborhood} ${acc.category ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [accounts, accountRoleTab, accountStatusFilter, accountSearch]);

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) ?? null,
    [accounts, selectedAccountId]
  );

  // Filtered 4.3.2 listings
  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return listings.filter((item) => {
      const modStatus: ListingModerationStatus = item.moderationStatus ?? 'approved';
      if (listingFilter === 'free') {
        if (!(item.discountedPrice <= 0 || item.discountPercent >= 100)) return false;
      } else if (listingFilter !== 'all' && modStatus !== listingFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.id} ${item.title} ${item.merchantName} ${item.neighborhood} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, listingFilter, listingSearch]);

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedListingId) ?? null,
    [listings, selectedListingId]
  );

  // Filtered 4.3.3 reports
  const filteredReports = useMemo(() => {
    return reports.filter((rep) => {
      if (reportStatusFilter !== 'all' && rep.status !== reportStatusFilter) return false;
      if (reportSeverityFilter !== 'all' && rep.severity !== reportSeverityFilter) return false;
      return true;
    });
  }, [reports, reportStatusFilter, reportSeverityFilter]);

  const activeReport = useMemo(
    () =>
      reports.find((r) => r.id === selectedReportId) ??
      filteredReports[0] ??
      null,
    [reports, selectedReportId, filteredReports]
  );

  // Eligible listings for 4.3.4 promotion
  const eligiblePromoListings = useMemo(() => {
    const q = promoSearch.trim().toLowerCase();
    return listings.filter((item) => {
      if (item.isPromoted) return false;
      if (item.moderationStatus === 'taken_down') return false;
      if (q) {
        const hay = `${item.title} ${item.merchantName} ${item.neighborhood} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, promoSearch]);

  const navItems: {
    id: AdminSection;
    label: string;
    code: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', code: '4.3', icon: LayoutDashboard },
    {
      id: 'accounts',
      label: 'Accounts',
      code: '4.3.1',
      icon: Users,
      badge: pendingVerifications.length || undefined,
    },
    {
      id: 'listings',
      label: 'Food Listings',
      code: '4.3.2',
      icon: PackageCheck,
      badge: flaggedListingsCount || undefined,
    },
    {
      id: 'reports',
      label: 'Customer Reports',
      code: '4.3.3',
      icon: Flag,
      badge: openReports.length || undefined,
    },
    {
      id: 'promotions',
      label: 'Promoted Listings',
      code: '4.3.4',
      icon: Megaphone,
      badge: promotedListings.length || undefined,
    },
  ];

  const sectionTitleMap: Record<AdminSection, { title: string; subtitle: string }> = {
    overview: {
      title: 'Platform Overview',
      subtitle: 'Real-time marketplace health, moderation queues, and campaign slots',
    },
    accounts: {
      title: 'Manage Customer & Merchant Accounts',
      subtitle: 'Verify onboarding partners, suspend policy violators, and inspect activity',
    },
    listings: {
      title: 'Monitor Food Listings',
      subtitle: 'Audit active surprise bags, review flagged items, and enforce takedowns',
    },
    reports: {
      title: 'Handle Customer Reports',
      subtitle: 'Triage user-submitted quality, pricing, and pickup incidents',
    },
    promotions: {
      title: 'Manage Promoted Listings',
      subtitle: 'Curate Featured & Spotlight surplus bags visible on Consumer Home',
    },
  };

  const renderAccountStatusBadge = (status: ManagedAccountStatus, verified: boolean, role: ManagedAccountRole) => {
    if (status === 'suspended') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFDAD6] px-2 py-0.5 text-[11px] font-semibold text-[#B42318] dark:bg-[#3A1B18] dark:text-[#FCA5A5]">
          <UserX className="h-3 w-3" />
          Suspended
        </span>
      );
    }
    if (role === 'merchant' && (!verified || status === 'pending_verification')) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFB020]/20 px-2 py-0.5 text-[11px] font-semibold text-[#9A5B00] dark:bg-[#FFB020]/15 dark:text-[#FFB020]">
          <Clock className="h-3 w-3" />
          Pending Verification
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#06C167]/15 px-2 py-0.5 text-[11px] font-semibold text-[#006D37] dark:bg-[#06C167]/20 dark:text-[#06C167]">
        <CheckCircle2 className="h-3 w-3" />
        Active
      </span>
    );
  };

  const renderModerationBadge = (status: ListingModerationStatus = 'approved') => {
    if (status === 'taken_down') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFDAD6] px-2 py-0.5 text-[11px] font-semibold text-[#B42318] dark:bg-[#3A1B18] dark:text-[#FCA5A5]">
          <XCircle className="h-3 w-3" />
          Taken Down
        </span>
      );
    }
    if (status === 'flagged') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFB020]/20 px-2 py-0.5 text-[11px] font-semibold text-[#9A5B00] dark:bg-[#FFB020]/15 dark:text-[#FFB020]">
          <AlertTriangle className="h-3 w-3" />
          Flagged
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#06C167]/15 px-2 py-0.5 text-[11px] font-semibold text-[#006D37] dark:bg-[#06C167]/20 dark:text-[#06C167]">
        <CheckCircle2 className="h-3 w-3" />
        Approved
      </span>
    );
  };

  const renderReportStatusBadge = (status: ReportStatus) => {
    if (status === 'open') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFDAD6] px-2 py-0.5 text-[11px] font-semibold text-[#B42318] dark:bg-[#3A1B18] dark:text-[#FCA5A5]">
          Open
        </span>
      );
    }
    if (status === 'in_review') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#FFB020]/20 px-2 py-0.5 text-[11px] font-semibold text-[#9A5B00] dark:bg-[#FFB020]/15 dark:text-[#FFB020]">
          In Review
        </span>
      );
    }
    if (status === 'resolved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#06C167]/15 px-2 py-0.5 text-[11px] font-semibold text-[#006D37] dark:bg-[#06C167]/20 dark:text-[#06C167]">
          Resolved
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-[#E5E5E5] px-2 py-0.5 text-[11px] font-semibold text-[#6B6B6B] dark:bg-[#272B27] dark:text-[#A3A8A3]">
        Dismissed
      </span>
    );
  };

  const renderSeverityLabel = (severity: ReportSeverity) => {
    if (severity === 'high') {
      return (
        <span className="text-[11px] font-bold text-[#E11900] dark:text-[#FCA5A5]">
          High Priority
        </span>
      );
    }
    if (severity === 'medium') {
      return (
        <span className="text-[11px] font-bold text-[#9A5B00] dark:text-[#FFB020]">
          Medium
        </span>
      );
    }
    return <span className="text-[11px] font-semibold text-[#6B6B6B] dark:text-[#A3A8A3]">Low</span>;
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#1A1A1A] dark:bg-[#0D0E0D] dark:text-[#F3F4F6]">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-5 z-[70] flex items-center gap-2 rounded-xl border border-[#2A2D2A] bg-[#141614] px-4 py-2.5 text-xs font-semibold text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#06C167]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E5E5E5] bg-white p-4 lg:flex dark:border-[#2A2D2A] dark:bg-[#161816]">
          <div>
            <div className="border-b border-[#E5E5E5] px-2 pb-4 dark:border-[#2A2D2A]">
              <span className="font-display text-xl font-bold tracking-tight text-black dark:text-white">
                TuGu<span className="text-[#006D37] dark:text-[#06C167]">TuGu</span>
              </span>
              <p className="mt-0.5 text-xs font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                Platform Administration
              </p>
            </div>

            <nav className="mt-4 space-y-1" aria-label="Admin navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-black text-white dark:bg-[#06C167] dark:text-[#00210D]'
                        : 'text-[#4C4546] hover:bg-[#F6F6F6] hover:text-[#1A1A1A] dark:text-[#C8CDC8] dark:hover:bg-[#1E211E] dark:hover:text-white'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          active
                            ? 'bg-white/20 text-white dark:bg-black/20 dark:text-[#00210D]'
                            : 'bg-[#F6F6F6] text-[#1A1A1A] dark:bg-[#272B27] dark:text-[#F5F5F5]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-[#E5E5E5] pt-4 dark:border-[#2A2D2A]">
            <div className="px-2">
              <p className="text-[11px] font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                Signed in as
              </p>
              <p className="truncate font-mono text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                {adminEmail}
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="flex min-h-[38px] w-full items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-xs font-semibold text-[#1A1A1A] hover:bg-[#EAEAEA] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:hover:bg-[#272B27]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#FFB020]" />
                  <span>Switch to Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#4C4546]" />
                  <span>Switch to Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="flex min-h-[38px] w-full items-center gap-2 rounded-xl border border-[#E5E5E5] px-3 text-xs font-semibold text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-20 border-b border-[#E5E5E5] bg-white/98 px-4 py-3 sm:px-6 dark:border-[#2A2D2A] dark:bg-[#161816]/98">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  <span className="font-display font-bold text-black lg:hidden dark:text-white">
                    TuGuTuGu
                  </span>
                  <span className="lg:hidden" aria-hidden="true">
                    /
                  </span>
                  <span>Admin</span>
                  <span aria-hidden="true">/</span>
                  <span className="truncate font-semibold text-[#006D37] dark:text-[#06C167]">
                    {sectionTitleMap[section].title}
                  </span>
                </div>
                <p className="mt-0.5 hidden truncate text-xs text-[#6B6B6B] sm:block dark:text-[#A3A8A3]">
                  {sectionTitleMap[section].subtitle}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label="Toggle theme"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] text-[#1A1A1A] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5]"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E5E5] px-2.5 text-xs font-semibold text-[#B42318] dark:border-[#5C231D] dark:text-[#FCA5A5]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Out</span>
                </button>
              </div>
            </div>

            {/* Mobile Horizontal Nav */}
            <nav
              className="no-scrollbar -mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-0.5 lg:hidden"
              aria-label="Mobile admin navigation"
            >
              {navItems.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-black text-white dark:bg-[#06C167] dark:text-[#00210D]'
                        : 'border border-[#E5E5E5] bg-[#F6F6F6] text-[#4C4546] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#C8CDC8]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="font-mono text-[10px] opacity-80 tabular-nums">
                        ({item.badge})
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Main Section Content */}
          <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6">
            {/* ================= OVERVIEW ================= */}
            {section === 'overview' && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => setSection('accounts')}
                    className="rounded-xl border border-[#E5E5E5] bg-white p-4 text-left transition-colors hover:border-[#1A1A1A]/30 dark:border-[#2A2D2A] dark:bg-[#161816] dark:hover:border-[#454A45]"
                  >
                    <p className="text-xs font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                      Accounts &amp; Verifications
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-bold tabular-nums">
                      {accounts.length}
                    </p>
                    <p className="mt-1 text-xs text-[#9A5B00] tabular-nums dark:text-[#FFB020]">
                      {pendingVerifications.length} pending · {suspendedAccountsCount} suspended
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection('listings')}
                    className="rounded-xl border border-[#E5E5E5] bg-white p-4 text-left transition-colors hover:border-[#1A1A1A]/30 dark:border-[#2A2D2A] dark:bg-[#161816] dark:hover:border-[#454A45]"
                  >
                    <p className="text-xs font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                      Monitored Food Bags
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-bold tabular-nums">
                      {listings.length}
                    </p>
                    <p className="mt-1 text-xs text-[#6B6B6B] tabular-nums dark:text-[#A3A8A3]">
                      {flaggedListingsCount} flagged · {takenDownListingsCount} taken down
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection('reports')}
                    className="rounded-xl border border-[#E5E5E5] bg-white p-4 text-left transition-colors hover:border-[#1A1A1A]/30 dark:border-[#2A2D2A] dark:bg-[#161816] dark:hover:border-[#454A45]"
                  >
                    <p className="text-xs font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                      Open Customer Reports
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-bold text-[#E11900] tabular-nums dark:text-[#FCA5A5]">
                      {openReports.length}
                    </p>
                    <p className="mt-1 text-xs text-[#6B6B6B] tabular-nums dark:text-[#A3A8A3]">
                      {reports.length} total incidents logged
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSection('promotions')}
                    className="rounded-xl border border-[#E5E5E5] bg-white p-4 text-left transition-colors hover:border-[#1A1A1A]/30 dark:border-[#2A2D2A] dark:bg-[#161816] dark:hover:border-[#454A45]"
                  >
                    <p className="text-xs font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                      Promoted Placements
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-bold text-[#006D37] tabular-nums dark:text-[#06C167]">
                      {promotedListings.length}
                    </p>
                    <p className="mt-1 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                      Live on Consumer Home &amp; Search
                    </p>
                  </button>
                </div>

                {/* Priority Action Queues */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* Pending Merchant Verifications */}
                  <section className="rounded-xl border border-[#E5E5E5] bg-white p-4 sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
                    <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 dark:border-[#2A2D2A]">
                      <div>
                        <h2 className="font-display text-sm font-bold">
                          Merchant Verification Queue
                        </h2>
                        <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                          4.3.1 · Unverified stores waiting approval
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountRoleTab('merchant');
                          setSection('accounts');
                        }}
                        className="text-xs font-semibold text-[#006D37] hover:underline dark:text-[#06C167]"
                      >
                        Manage all
                      </button>
                    </div>

                    {pendingVerifications.length > 0 ? (
                      <div className="mt-3 divide-y divide-[#E5E5E5] dark:divide-[#2A2D2A]">
                        {pendingVerifications.map((acc) => (
                          <div
                            key={acc.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold">{acc.name}</p>
                              <p className="truncate text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                {acc.category} · {acc.neighborhood} · {acc.email}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onVerifyMerchant(acc.id);
                                showToast(`${acc.name} verified`);
                              }}
                              className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#06C167] px-3 text-xs font-bold text-[#00210D] hover:bg-[#05b05d]"
                            >
                              <BadgeCheck className="h-3.5 w-3.5" />
                              Verify
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="py-6 text-center text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                        All merchants are verified.
                      </p>
                    )}
                  </section>

                  {/* Open Reports Snapshot */}
                  <section className="rounded-xl border border-[#E5E5E5] bg-white p-4 sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
                    <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 dark:border-[#2A2D2A]">
                      <div>
                        <h2 className="font-display text-sm font-bold">
                          Incoming Customer Reports
                        </h2>
                        <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                          4.3.3 · Active quality and pickup reports
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection('reports')}
                        className="text-xs font-semibold text-[#006D37] hover:underline dark:text-[#06C167]"
                      >
                        Open queue
                      </button>
                    </div>

                    {openReports.length > 0 ? (
                      <div className="mt-3 divide-y divide-[#E5E5E5] dark:divide-[#2A2D2A]">
                        {openReports.slice(0, 4).map((rep) => (
                          <button
                            key={rep.id}
                            type="button"
                            onClick={() => {
                              setSelectedReportId(rep.id);
                              setSection('reports');
                            }}
                            className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:opacity-85"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] font-bold">{rep.id}</span>
                                {renderSeverityLabel(rep.severity)}
                              </div>
                              <p className="mt-0.5 truncate text-xs font-semibold">
                                {rep.category} · {rep.merchantName}
                              </p>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-[#6B6B6B] dark:text-[#A3A8A3]" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="py-6 text-center text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                        No open customer reports.
                      </p>
                    )}
                  </section>
                </div>

                {/* Lightweight Aggregate Surplus Trends (Anonymous) */}
                <section className="rounded-xl border border-[#E5E5E5] bg-white p-4 sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3 dark:border-[#2A2D2A]">
                    <div>
                      <h2 className="font-display text-sm font-bold">
                        Aggregate Surplus Trends
                      </h2>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                        Anonymous platform-wide peak release hours &amp; surplus category share
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#006D37] dark:text-[#06C167]">
                      Anonymized Ecosystem Summary
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        Peak Surplus Release Windows
                      </p>
                      {surplusTrendInsights.windows.map((win) => (
                        <div key={win.label} className="text-xs">
                          <div className="mb-1 flex justify-between gap-2">
                            <span className="text-[#4C4546] dark:text-[#C8CDC8]">{win.label}</span>
                            <span className="font-mono font-semibold tabular-nums">
                              {win.count} bags ({win.pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F6F6F6] dark:bg-[#222522]">
                            <div
                              className="h-full rounded-full bg-[#06C167]"
                              style={{ width: `${win.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        Top Surplus Food Categories
                      </p>
                      {surplusTrendInsights.categories.map((cat) => (
                        <div key={cat.category} className="text-xs">
                          <div className="mb-1 flex justify-between gap-2">
                            <span className="text-[#4C4546] dark:text-[#C8CDC8]">
                              {cat.category}
                            </span>
                            <span className="font-mono font-semibold tabular-nums">
                              {cat.bags} bags · {cat.rescued.toLocaleString()} rescued
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F6F6F6] dark:bg-[#222522]">
                            <div
                              className="h-full rounded-full bg-black dark:bg-white"
                              style={{ width: `${cat.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* ================= 4.3.1 ACCOUNTS ================= */}
            {section === 'accounts' && (
              <section className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {/* Role Switcher */}
                  <div className="inline-grid grid-cols-2 gap-1 rounded-xl border border-[#E5E5E5] bg-white p-1 dark:border-[#2A2D2A] dark:bg-[#161816]">
                    <button
                      type="button"
                      onClick={() => setAccountRoleTab('merchant')}
                      className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors ${
                        accountRoleTab === 'merchant'
                          ? 'bg-black text-white dark:bg-[#06C167] dark:text-[#00210D]'
                          : 'text-[#6B6B6B] hover:text-[#1A1A1A] dark:text-[#A3A8A3] dark:hover:text-white'
                      }`}
                    >
                      Merchants ({accounts.filter((a) => a.role === 'merchant').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAccountRoleTab('customer')}
                      className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors ${
                        accountRoleTab === 'customer'
                          ? 'bg-black text-white dark:bg-[#06C167] dark:text-[#00210D]'
                          : 'text-[#6B6B6B] hover:text-[#1A1A1A] dark:text-[#A3A8A3] dark:hover:text-white'
                      }`}
                    >
                      Customers ({accounts.filter((a) => a.role === 'customer').length})
                    </button>
                  </div>

                  {/* Search & Status Filter */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B] dark:text-[#A3A8A3]" />
                      <input
                        type="search"
                        value={accountSearch}
                        onChange={(e) => setAccountSearch(e.target.value)}
                        placeholder={`Search ${accountRoleTab}s...`}
                        className="h-10 w-full rounded-xl border border-[#E5E5E5] bg-white pr-3 pl-9 text-xs focus:border-black focus:outline-none sm:w-56 dark:border-[#2A2D2A] dark:bg-[#161816] dark:focus:border-[#06C167]"
                      />
                    </div>
                    <select
                      aria-label="Filter accounts by status"
                      value={accountStatusFilter}
                      onChange={(e) =>
                        setAccountStatusFilter(e.target.value as 'all' | ManagedAccountStatus)
                      }
                      className="h-10 rounded-xl border border-[#E5E5E5] bg-white px-3 text-xs font-semibold focus:border-black focus:outline-none dark:border-[#2A2D2A] dark:bg-[#161816] dark:focus:border-[#06C167]"
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="pending_verification">Pending Verification</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                {/* Accounts Table */}
                <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white dark:border-[#2A2D2A] dark:bg-[#161816]">
                  {filteredAccounts.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5E5E5] bg-[#F6F6F6] text-[11px] font-semibold text-[#6B6B6B] dark:border-[#2A2D2A] dark:bg-[#1E211E] dark:text-[#A3A8A3]">
                            <th className="px-4 py-3">Account</th>
                            <th className="px-4 py-3">Area</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Activity</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#2A2D2A]">
                          {filteredAccounts.map((acc) => {
                            const storeBagCount =
                              acc.role === 'merchant'
                                ? listings.filter((l) => l.merchantId === acc.id).length
                                : 0;
                            return (
                              <tr
                                key={acc.id}
                                className="transition-colors hover:bg-[#F6F6F6]/70 dark:hover:bg-[#1E211E]/60"
                              >
                                <td className="px-4 py-3">
                                  <p className="font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                                    {acc.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                    {acc.email} · {acc.phone}
                                  </p>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-[#4C4546] dark:text-[#C8CDC8]">
                                  {acc.neighborhood}
                                  {acc.category ? ` · ${acc.category}` : ''}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {renderAccountStatusBadge(acc.status, acc.verified, acc.role)}
                                </td>
                                <td className="px-4 py-3 text-right font-mono whitespace-nowrap tabular-nums">
                                  {acc.role === 'merchant' ? (
                                    <span>
                                      {storeBagCount} bags · {acc.totalOrdersCount ?? 0} rescues
                                    </span>
                                  ) : (
                                    <span>
                                      {acc.totalOrdersCount ?? 0} orders ·{' '}
                                      {formatRupiah(acc.totalSavingsAmount ?? 0)}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    {acc.role === 'merchant' && !acc.verified && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onVerifyMerchant(acc.id);
                                          showToast(`${acc.name} verified`);
                                        }}
                                        className="min-h-[34px] rounded-lg bg-[#06C167] px-2.5 text-[11px] font-bold text-[#00210D] hover:bg-[#05b05d]"
                                      >
                                        Verify
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onToggleAccountSuspend(acc.id);
                                        showToast(
                                          acc.status === 'suspended'
                                            ? `${acc.name} reactivated`
                                            : `${acc.name} suspended`
                                        );
                                      }}
                                      className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-semibold ${
                                        acc.status === 'suspended'
                                          ? 'border-[#06C167] text-[#006D37] hover:bg-[#06C167]/10 dark:text-[#06C167]'
                                          : 'border-[#E5E5E5] text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]'
                                      }`}
                                    >
                                      {acc.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedAccountId(acc.id)}
                                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] px-2.5 text-[11px] font-semibold hover:bg-[#EAEAEA] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:bg-[#272B27]"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      Activity
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-10 text-center">
                      <p className="font-display text-sm font-bold">No matching accounts</p>
                      <p className="mt-1 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                        Try clearing your search query or switching account filters.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountSearch('');
                          setAccountStatusFilter('all');
                        }}
                        className="mt-3 rounded-lg bg-black px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#06C167] dark:text-[#00210D]"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ================= 4.3.2 MONITOR FOOD LISTINGS ================= */}
            {section === 'listings' && (
              <section className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: `All (${listings.length})` },
                        {
                          id: 'approved',
                          label: `Approved (${listings.filter((l) => (l.moderationStatus ?? 'approved') === 'approved').length})`,
                        },
                        { id: 'flagged', label: `Flagged (${flaggedListingsCount})` },
                        { id: 'taken_down', label: `Taken Down (${takenDownListingsCount})` },
                        {
                          id: 'free',
                          label: `Free Shares (${listings.filter((l) => l.discountedPrice <= 0).length})`,
                        },
                      ] as const
                    ).map((tab) => {
                      const active = listingFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setListingFilter(tab.id)}
                          className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold tabular-nums transition-colors ${
                            active
                              ? 'bg-black text-white dark:bg-[#06C167] dark:text-[#00210D]'
                              : 'border border-[#E5E5E5] bg-white text-[#4C4546] hover:bg-[#F6F6F6] dark:border-[#2A2D2A] dark:bg-[#161816] dark:text-[#C8CDC8] dark:hover:bg-[#1E211E]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B] dark:text-[#A3A8A3]" />
                    <input
                      type="search"
                      value={listingSearch}
                      onChange={(e) => setListingSearch(e.target.value)}
                      placeholder="Search bag, merchant, area..."
                      className="h-10 w-full rounded-xl border border-[#E5E5E5] bg-white pr-3 pl-9 text-xs focus:border-black focus:outline-none sm:w-64 dark:border-[#2A2D2A] dark:bg-[#161816] dark:focus:border-[#06C167]"
                    />
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white dark:border-[#2A2D2A] dark:bg-[#161816]">
                  {filteredListings.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5E5E5] bg-[#F6F6F6] text-[11px] font-semibold text-[#6B6B6B] dark:border-[#2A2D2A] dark:bg-[#1E211E] dark:text-[#A3A8A3]">
                            <th className="px-4 py-3">Listing</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3 text-right">Stock</th>
                            <th className="px-4 py-3">Moderation</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#2A2D2A]">
                          {filteredListings.map((item) => {
                            const modStatus: ListingModerationStatus =
                              item.moderationStatus ?? 'approved';
                            return (
                              <tr
                                key={item.id}
                                className="transition-colors hover:bg-[#F6F6F6]/70 dark:hover:bg-[#1E211E]/60"
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={item.image}
                                      alt={item.title}
                                      referrerPolicy="no-referrer"
                                      className="h-11 w-11 shrink-0 rounded-lg object-cover"
                                    />
                                    <div className="min-w-0">
                                      <p className="truncate font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                                        {item.title}
                                      </p>
                                      <p className="truncate text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                        {item.merchantName} · {item.neighborhood} · {item.pickupWindow}
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 font-mono whitespace-nowrap tabular-nums">
                                  <span className="font-bold text-[#006D37] dark:text-[#06C167]">
                                    {formatRupiah(item.discountedPrice)}
                                  </span>
                                  {item.discountedPrice > 0 && (
                                    <span className="ml-1.5 text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                      (-{item.discountPercent}%)
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-right font-mono font-semibold whitespace-nowrap tabular-nums">
                                  {item.stock}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {renderModerationBadge(modStatus)}
                                </td>
                                <td className="px-4 py-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedListingId(item.id);
                                        setModerationReasonDraft(item.moderationReason ?? '');
                                      }}
                                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] px-2.5 text-[11px] font-semibold hover:bg-[#EAEAEA] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:bg-[#272B27]"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                      Inspect
                                    </button>
                                    {modStatus === 'taken_down' ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onModerateListing(item.id, 'approved');
                                          showToast(`Restored "${item.title}" to consumer app`);
                                        }}
                                        className="min-h-[34px] rounded-lg bg-[#06C167] px-2.5 text-[11px] font-bold text-[#00210D] hover:bg-[#05b05d]"
                                      >
                                        Restore
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onModerateListing(
                                            item.id,
                                            'taken_down',
                                            'Removed by Admin moderation review'
                                          );
                                          showToast(`Took down "${item.title}" from consumer app`);
                                        }}
                                        className="min-h-[34px] rounded-lg border border-[#E5E5E5] px-2.5 text-[11px] font-semibold text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
                                      >
                                        Take Down
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-10 text-center">
                      <p className="font-display text-sm font-bold">No listings match filters</p>
                      <button
                        type="button"
                        onClick={() => {
                          setListingSearch('');
                          setListingFilter('all');
                        }}
                        className="mt-3 rounded-lg bg-black px-3.5 py-2 text-xs font-semibold text-white dark:bg-[#06C167] dark:text-[#00210D]"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ================= 4.3.3 CUSTOMER REPORTS ================= */}
            {section === 'reports' && (
              <section className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {(['all', 'open', 'in_review', 'resolved', 'dismissed'] as const).map((st) => {
                      const active = reportStatusFilter === st;
                      const label =
                        st === 'all'
                          ? 'All'
                          : st === 'in_review'
                            ? 'In Review'
                            : st.charAt(0).toUpperCase() + st.slice(1);
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setReportStatusFilter(st)}
                          className={`min-h-[36px] rounded-xl px-3 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-black text-white dark:bg-[#06C167] dark:text-[#00210D]'
                              : 'border border-[#E5E5E5] bg-white text-[#4C4546] hover:bg-[#F6F6F6] dark:border-[#2A2D2A] dark:bg-[#161816] dark:text-[#C8CDC8] dark:hover:bg-[#1E211E]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <select
                    aria-label="Filter reports by severity"
                    value={reportSeverityFilter}
                    onChange={(e) =>
                      setReportSeverityFilter(e.target.value as 'all' | ReportSeverity)
                    }
                    className="h-10 rounded-xl border border-[#E5E5E5] bg-white px-3 text-xs font-semibold focus:border-black focus:outline-none dark:border-[#2A2D2A] dark:bg-[#161816] dark:focus:border-[#06C167]"
                  >
                    <option value="all">All Severities</option>
                    <option value="high">High Priority</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Reports List */}
                  <div className="space-y-2.5 lg:col-span-6">
                    {filteredReports.length > 0 ? (
                      filteredReports.map((rep) => {
                        const selected = activeReport?.id === rep.id;
                        return (
                          <button
                            key={rep.id}
                            type="button"
                            onClick={() => {
                              setSelectedReportId(rep.id);
                              setResolutionDraft(rep.resolutionNote ?? '');
                            }}
                            className={`w-full rounded-xl border bg-white p-3.5 text-left transition-colors dark:bg-[#161816] ${
                              selected
                                ? 'border-black ring-2 ring-black/10 dark:border-[#06C167] dark:ring-[#06C167]/25'
                                : 'border-[#E5E5E5] hover:border-[#1A1A1A]/30 dark:border-[#2A2D2A] dark:hover:border-[#454A45]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold">{rep.id}</span>
                                {renderSeverityLabel(rep.severity)}
                              </div>
                              {renderReportStatusBadge(rep.status)}
                            </div>
                            <p className="mt-1.5 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                              {rep.category}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                              {rep.merchantName} · {rep.targetTitle}
                            </p>
                            <p className="mt-1.5 line-clamp-2 text-xs text-[#4C4546] dark:text-[#C8CDC8]">
                              {rep.description}
                            </p>
                            <p className="mt-2 text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                              Reported by {rep.reporterName} · {rep.createdAt}
                            </p>
                          </button>
                        );
                      })
                    ) : (
                      <div className="rounded-xl border border-[#E5E5E5] bg-white p-8 text-center dark:border-[#2A2D2A] dark:bg-[#161816]">
                        <p className="font-display text-sm font-bold">No reports in this filter</p>
                      </div>
                    )}
                  </div>

                  {/* Report Resolution Workspace */}
                  <div className="lg:col-span-6">
                    {activeReport ? (
                      <div className="sticky top-24 rounded-xl border border-[#E5E5E5] bg-white p-4 sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
                        <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E5] pb-3 dark:border-[#2A2D2A]">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold">{activeReport.id}</span>
                              {renderReportStatusBadge(activeReport.status)}
                            </div>
                            <h3 className="mt-1 font-display text-base font-bold">
                              {activeReport.category}
                            </h3>
                          </div>
                          {renderSeverityLabel(activeReport.severity)}
                        </div>

                        <div className="mt-3.5 space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 dark:border-[#2E322E] dark:bg-[#1E211E]">
                            <div>
                              <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                Target ({activeReport.targetType})
                              </p>
                              <p className="mt-0.5 font-semibold">{activeReport.targetTitle}</p>
                              <p className="font-mono text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                {activeReport.targetId}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                Merchant &amp; Reporter
                              </p>
                              <p className="mt-0.5 font-semibold">{activeReport.merchantName}</p>
                              <p className="truncate text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                By {activeReport.reporterName}
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="text-[11px] font-semibold text-[#6B6B6B] dark:text-[#A3A8A3]">
                              Customer Statement
                            </p>
                            <p className="mt-1 rounded-xl border border-[#E5E5E5] p-3 leading-relaxed text-[#1A1A1A] dark:border-[#2E322E] dark:text-[#E5E7EB]">
                              {activeReport.description}
                            </p>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[11px] font-semibold text-[#6B6B6B] dark:text-[#A3A8A3]">
                              Admin Resolution Note
                            </label>
                            <textarea
                              rows={3}
                              value={resolutionDraft || activeReport.resolutionNote || ''}
                              onChange={(e) => setResolutionDraft(e.target.value)}
                              placeholder="Document action taken, merchant warning, or refund guidance..."
                              className="w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 text-xs focus:border-black focus:bg-white focus:outline-none dark:border-[#2E322E] dark:bg-[#1E211E] dark:focus:border-[#06C167] dark:focus:bg-[#141614]"
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateReportStatus(
                                  activeReport.id,
                                  'in_review',
                                  resolutionDraft || activeReport.resolutionNote
                                );
                                showToast(`${activeReport.id} marked In Review`);
                              }}
                              className="min-h-[40px] rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-xs font-semibold hover:bg-[#EAEAEA] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:bg-[#272B27]"
                            >
                              Mark In Review
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateReportStatus(
                                  activeReport.id,
                                  'resolved',
                                  resolutionDraft || 'Resolved by platform moderation'
                                );
                                showToast(`${activeReport.id} resolved`);
                              }}
                              className="min-h-[40px] rounded-lg bg-[#06C167] px-3 text-xs font-bold text-[#00210D] hover:bg-[#05b05d]"
                            >
                              Mark Resolved
                            </button>

                            {activeReport.targetType === 'listing' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onModerateListing(
                                    activeReport.targetId,
                                    'taken_down',
                                    `Taken down following report ${activeReport.id}: ${activeReport.category}`
                                  );
                                  onUpdateReportStatus(
                                    activeReport.id,
                                    'resolved',
                                    resolutionDraft ||
                                      `Listing ${activeReport.targetId} taken down after review.`
                                  );
                                  showToast(`Listing removed & ${activeReport.id} resolved`);
                                }}
                                className="min-h-[40px] rounded-lg border border-[#E11900]/40 bg-[#FFDAD6]/40 px-3 text-xs font-semibold text-[#B42318] hover:bg-[#FFDAD6] dark:border-[#5C231D] dark:bg-[#3A1B18] dark:text-[#FCA5A5] dark:hover:bg-[#4A221E]"
                              >
                                Resolve &amp; Take Down Listing
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                const targetMerchant = accounts.find(
                                  (a) => a.id === activeReport.merchantId
                                );
                                if (targetMerchant && targetMerchant.status !== 'suspended') {
                                  onToggleAccountSuspend(targetMerchant.id);
                                }
                                onUpdateReportStatus(
                                  activeReport.id,
                                  'resolved',
                                  resolutionDraft ||
                                    `Merchant ${activeReport.merchantName} suspended following report ${activeReport.id}.`
                                );
                                showToast(`${activeReport.merchantName} suspended & report resolved`);
                              }}
                              className="min-h-[40px] rounded-lg border border-[#E5E5E5] px-3 text-xs font-semibold text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
                            >
                              Resolve &amp; Suspend Merchant
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onUpdateReportStatus(
                                  activeReport.id,
                                  'dismissed',
                                  resolutionDraft || 'No policy violation found.'
                                );
                                showToast(`${activeReport.id} dismissed`);
                              }}
                              className="min-h-[38px] rounded-lg border border-[#E5E5E5] px-3 text-xs font-semibold text-[#6B6B6B] hover:bg-[#F6F6F6] sm:col-span-2 dark:border-[#2E322E] dark:text-[#A3A8A3] dark:hover:bg-[#1E211E]"
                            >
                              Dismiss Report
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[#E5E5E5] bg-white p-10 text-center text-xs text-[#6B6B6B] dark:border-[#2A2D2A] dark:bg-[#161816] dark:text-[#A3A8A3]">
                        Select a customer report to inspect and resolve.
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ================= 4.3.4 PROMOTED LISTINGS ================= */}
            {section === 'promotions' && (
              <section className="space-y-6">
                {/* Active Promoted Campaigns */}
                <div className="rounded-xl border border-[#E5E5E5] bg-white p-4 sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3 dark:border-[#2A2D2A]">
                    <div>
                      <h2 className="font-display text-sm font-bold">
                        Active Promoted Campaigns ({promotedListings.length})
                      </h2>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                        Shown in Featured &amp; Promoted Picks on Consumer Home and ranked first in Search
                      </p>
                    </div>
                  </div>

                  {promotedListings.length > 0 ? (
                    <div className="mt-3 divide-y divide-[#E5E5E5] dark:divide-[#2A2D2A]">
                      {promotedListings.map((item, index) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F6F6F6] font-mono text-xs font-bold tabular-nums dark:bg-[#1E211E]">
                              #{index + 1}
                            </span>
                            <img
                              src={item.image}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-bold">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                                {item.merchantName} · {formatRupiah(item.discountedPrice)} ·{' '}
                                {item.stock} left
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                            <select
                              aria-label={`Promotion tier for ${item.title}`}
                              value={item.promotionTier ?? 'featured'}
                              onChange={(e) => {
                                onUpdatePromotion(
                                  item.id,
                                  true,
                                  e.target.value as PromotionTier
                                );
                                showToast(`Updated tier for "${item.title}"`);
                              }}
                              className="h-9 rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] px-2.5 text-xs font-semibold dark:border-[#2E322E] dark:bg-[#1E211E]"
                            >
                              <option value="spotlight">Spotlight Hero</option>
                              <option value="featured">Featured Carousel</option>
                            </select>

                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => onReorderPromotion(item.id, 'up')}
                              aria-label="Move priority up"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] disabled:opacity-40 dark:border-[#2E322E]"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={index === promotedListings.length - 1}
                              onClick={() => onReorderPromotion(item.id, 'down')}
                              aria-label="Move priority down"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E5E5] disabled:opacity-40 dark:border-[#2E322E]"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onUpdatePromotion(item.id, false);
                                showToast(`Removed promotion for "${item.title}"`);
                              }}
                              className="min-h-[36px] rounded-lg border border-[#E5E5E5] px-3 text-xs font-semibold text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
                            >
                              Unpromote
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="py-8 text-center text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                      No active promoted listings. Promote an eligible surplus bag below.
                    </p>
                  )}
                </div>

                {/* Eligible Approved Listings */}
                <div className="rounded-xl border border-[#E5E5E5] bg-white p-4 sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
                  <div className="flex flex-col gap-3 border-b border-[#E5E5E5] pb-3 sm:flex-row sm:items-center sm:justify-between dark:border-[#2A2D2A]">
                    <div>
                      <h2 className="font-display text-sm font-bold">
                        Eligible Approved Listings ({eligiblePromoListings.length})
                      </h2>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                        Boost high-margin or surplus stock bags immediately
                      </p>
                    </div>
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B6B6B] dark:text-[#A3A8A3]" />
                      <input
                        type="search"
                        value={promoSearch}
                        onChange={(e) => setPromoSearch(e.target.value)}
                        placeholder="Search eligible bags..."
                        className="h-9 w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] pr-3 pl-9 text-xs focus:border-black focus:bg-white focus:outline-none sm:w-56 dark:border-[#2E322E] dark:bg-[#1E211E] dark:focus:border-[#06C167]"
                      />
                    </div>
                  </div>

                  <div className="mt-3 divide-y divide-[#E5E5E5] dark:divide-[#2A2D2A]">
                    {eligiblePromoListings.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold">{item.title}</p>
                            <p className="truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                              {item.merchantName} · {formatRupiah(item.discountedPrice)} ·{' '}
                              {item.stock} left
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdatePromotion(item.id, true, 'featured');
                              showToast(`Promoted "${item.title}" to Featured`);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-xs font-semibold hover:bg-[#EAEAEA] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:bg-[#272B27]"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-[#006D37] dark:text-[#06C167]" />
                            Featured
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdatePromotion(item.id, true, 'spotlight');
                              showToast(`Promoted "${item.title}" to Spotlight`);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-black px-3 text-xs font-semibold text-white hover:bg-[#1B1B1B] dark:bg-[#06C167] dark:text-[#00210D] dark:hover:bg-[#05b05d]"
                          >
                            <Megaphone className="h-3.5 w-3.5" />
                            Spotlight
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      {/* ================= SLIDE-OVER: ACCOUNT ACTIVITY DRAWER (4.3.1) ================= */}
      {selectedAccount && (
        <div
          className="animate-overlay-fade fixed inset-0 z-50 flex justify-end bg-black/65 dark:bg-black/80"
          onClick={() => setSelectedAccountId(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Account Activity Detail"
        >
          <div
            className="animate-drawer-slide flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl dark:border-l dark:border-[#2A2D2A] dark:bg-[#161816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 dark:border-[#2A2D2A]">
              <div>
                <p className="text-xs font-semibold text-[#006D37] capitalize dark:text-[#06C167]">
                  {selectedAccount.role} Activity
                </p>
                <h2 className="font-display text-base font-bold">{selectedAccount.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAccountId(null)}
                aria-label="Close drawer"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B6B6B] hover:bg-[#F6F6F6] dark:text-[#A3A8A3] dark:hover:bg-[#1E211E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3.5 dark:border-[#2E322E] dark:bg-[#1E211E]">
                <div>
                  <p className="font-mono font-semibold">{selectedAccount.email}</p>
                  <p className="mt-0.5 text-[#6B6B6B] dark:text-[#A3A8A3]">
                    {selectedAccount.phone} · Joined {selectedAccount.joinedAt}
                  </p>
                </div>
                {renderAccountStatusBadge(
                  selectedAccount.status,
                  selectedAccount.verified,
                  selectedAccount.role
                )}
              </div>

              <div className="flex gap-2">
                {selectedAccount.role === 'merchant' && !selectedAccount.verified && (
                  <button
                    type="button"
                    onClick={() => {
                      onVerifyMerchant(selectedAccount.id);
                      showToast(`${selectedAccount.name} verified`);
                    }}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#06C167] font-display font-bold text-[#00210D]"
                  >
                    <UserCheck className="h-4 w-4" />
                    Verify Merchant
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onToggleAccountSuspend(selectedAccount.id);
                    showToast(
                      selectedAccount.status === 'suspended'
                        ? `${selectedAccount.name} reactivated`
                        : `${selectedAccount.name} suspended`
                    );
                  }}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border font-semibold ${
                    selectedAccount.status === 'suspended'
                      ? 'border-[#06C167] text-[#006D37] dark:text-[#06C167]'
                      : 'border-[#E5E5E5] text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]'
                  }`}
                >
                  {selectedAccount.status === 'suspended' ? (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      Reactivate Account
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-4 w-4" />
                      Suspend Account
                    </>
                  )}
                </button>
              </div>

              {/* Related Store Bags */}
              {selectedAccount.role === 'merchant' && (
                <div>
                  <h3 className="mb-2 font-display text-xs font-bold text-[#6B6B6B] uppercase dark:text-[#A3A8A3]">
                    Active Listings
                  </h3>
                  <div className="space-y-2">
                    {listings
                      .filter((l) => l.merchantId === selectedAccount.id)
                      .map((bag) => (
                        <div
                          key={bag.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] p-2.5 dark:border-[#2E322E]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{bag.title}</p>
                            <p className="font-mono text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                              {formatRupiah(bag.discountedPrice)} · {bag.stock} left
                            </p>
                          </div>
                          {renderModerationBadge(bag.moderationStatus)}
                        </div>
                      ))}
                    {listings.filter((l) => l.merchantId === selectedAccount.id).length === 0 && (
                      <p className="text-[#6B6B6B] dark:text-[#A3A8A3]">No active surplus bags.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Related Orders */}
              <div>
                <h3 className="mb-2 font-display text-xs font-bold text-[#6B6B6B] uppercase dark:text-[#A3A8A3]">
                  Recent Order Activity
                </h3>
                <div className="space-y-2">
                  {orders
                    .filter((o) =>
                      selectedAccount.role === 'merchant'
                        ? o.merchantId === selectedAccount.id
                        : o.customerName.toLowerCase() === selectedAccount.name.toLowerCase()
                    )
                    .map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] p-2.5 dark:border-[#2E322E]"
                      >
                        <div className="min-w-0">
                          <p className="font-mono font-bold">{ord.id}</p>
                          <p className="truncate text-[#6B6B6B] dark:text-[#A3A8A3]">
                            {ord.listingTitle} · {ord.createdAt}
                          </p>
                        </div>
                        <span className="shrink-0 font-semibold">{ord.pickupStatus}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Related Reports */}
              <div>
                <h3 className="mb-2 font-display text-xs font-bold text-[#6B6B6B] uppercase dark:text-[#A3A8A3]">
                  Reports Logged
                </h3>
                <div className="space-y-2">
                  {reports
                    .filter((r) =>
                      selectedAccount.role === 'merchant'
                        ? r.merchantId === selectedAccount.id
                        : r.reporterEmail.toLowerCase() === selectedAccount.email.toLowerCase()
                    )
                    .map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-[#E5E5E5] p-2.5 dark:border-[#2E322E]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold">{rep.id}</span>
                          {renderReportStatusBadge(rep.status)}
                        </div>
                        <p className="mt-1 font-semibold">{rep.category}</p>
                        <p className="mt-0.5 text-[#6B6B6B] dark:text-[#A3A8A3]">
                          {rep.description}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER: LISTING MODERATION DRAWER (4.3.2) ================= */}
      {selectedListing && (
        <div
          className="animate-overlay-fade fixed inset-0 z-50 flex justify-end bg-black/65 dark:bg-black/80"
          onClick={() => setSelectedListingId(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Inspect Food Listing"
        >
          <div
            className="animate-drawer-slide flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl dark:border-l dark:border-[#2A2D2A] dark:bg-[#161816]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4 dark:border-[#2A2D2A]">
              <div>
                <p className="text-xs font-semibold text-[#006D37] dark:text-[#06C167]">
                  Listing Moderation
                </p>
                <h2 className="font-display text-base font-bold">{selectedListing.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedListingId(null)}
                aria-label="Close drawer"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B6B6B] hover:bg-[#F6F6F6] dark:text-[#A3A8A3] dark:hover:bg-[#1E211E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 p-5 text-xs">
              <img
                src={selectedListing.image}
                alt={selectedListing.title}
                referrerPolicy="no-referrer"
                className="h-44 w-full rounded-xl object-cover"
              />

              <div className="flex items-center justify-between rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 dark:border-[#2E322E] dark:bg-[#1E211E]">
                <div>
                  <p className="flex items-center gap-1.5 font-semibold">
                    <Store className="h-3.5 w-3.5" />
                    {selectedListing.merchantName}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[#6B6B6B] dark:text-[#A3A8A3]">
                    <MapPin className="h-3.5 w-3.5" />
                    {selectedListing.pickupAddress}
                  </p>
                </div>
                {renderModerationBadge(selectedListing.moderationStatus)}
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E5E5E5] p-3 text-center dark:border-[#2E322E]">
                <div>
                  <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">Price</p>
                  <p className="mt-0.5 font-mono font-bold text-[#006D37] dark:text-[#06C167]">
                    {formatRupiah(selectedListing.discountedPrice)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">Stock</p>
                  <p className="mt-0.5 font-mono font-bold tabular-nums">
                    {selectedListing.stock}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">Window</p>
                  <p className="mt-0.5 font-mono font-bold tabular-nums">
                    {selectedListing.pickupWindow}
                  </p>
                </div>
              </div>

              <div>
                <p className="font-semibold">Contents &amp; Description</p>
                <p className="mt-1 text-[#4C4546] dark:text-[#C8CDC8]">
                  {selectedListing.description}
                </p>
                <p className="mt-1.5 text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Items: {selectedListing.whatsInside.join(' · ')}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block font-semibold">
                  Moderation Note / Takedown Reason
                </label>
                <textarea
                  rows={3}
                  value={moderationReasonDraft}
                  onChange={(e) => setModerationReasonDraft(e.target.value)}
                  placeholder="Optional reason for flagging or taking down this listing..."
                  className="w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 text-xs focus:border-black focus:bg-white focus:outline-none dark:border-[#2E322E] dark:bg-[#1E211E] dark:focus:border-[#06C167]"
                />
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onModerateListing(selectedListing.id, 'approved', undefined);
                    showToast(`Approved "${selectedListing.title}"`);
                    setSelectedListingId(null);
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#06C167] font-display font-bold text-[#00210D] hover:bg-[#05b05d]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve / Publish to Marketplace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onModerateListing(
                      selectedListing.id,
                      'flagged',
                      moderationReasonDraft.trim() || 'Flagged for quality inspection'
                    );
                    showToast(`Flagged "${selectedListing.title}"`);
                    setSelectedListingId(null);
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#FFB020] bg-[#FFB020]/15 font-semibold text-[#9A5B00] dark:text-[#FFB020]"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Flag for Quality Audit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onModerateListing(
                      selectedListing.id,
                      'taken_down',
                      moderationReasonDraft.trim() || 'Removed by Admin moderation'
                    );
                    showToast(`Took down "${selectedListing.title}"`);
                    setSelectedListingId(null);
                  }}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E5] font-semibold text-[#B42318] hover:bg-[#FFDAD6]/40 dark:border-[#5C231D] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Take Down from Consumer App
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
