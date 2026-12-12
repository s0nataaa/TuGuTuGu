import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Database,
  Globe,
  Headphones,
  HeartHandshake,
  HelpCircle,
  Info,
  Leaf,
  Lock,
  LogOut,
  MapPin,
  Moon,
  Navigation,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  Smartphone,
  Star,
  Store,
  Sun,
  Ticket,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DietaryPrefKey,
  EWalletProvider,
  LocationOption,
  OrderRecord,
  VipMembershipState,
  VipSubscriptionReceipt,
  VipVoucher,
  WishlistAlert,
} from '../types/marketplace';
import {
  INITIAL_WISHLIST_ALERTS,
  LOCATION_OPTIONS,
  POTENTIAL_IMPACT_PARTNER,
  VIP_DONATION_RATE,
  calculateVipDonation,
  formatRupiah,
} from '../data/mockMarketplace';
import { ShareImpactModal } from './ShareImpactModal';
import { BrandLogo } from './BrandLogo';
import { VipLogo } from './VipLogo';

export interface CustomerProfileData {
  name: string;
  email: string;
  phone: string;
}

interface ConsumerProfileProps {
  profile: CustomerProfileData;
  onUpdateProfile: (next: CustomerProfileData) => void;
  selectedLocation: LocationOption;
  onSelectLocation: (loc: LocationOption) => void;
  defaultWallet: EWalletProvider;
  onSelectDefaultWallet: (wallet: EWalletProvider) => void;
  orders: OrderRecord[];
  vipMembership: VipMembershipState;
  vipVouchers: VipVoucher[];
  vipReceipts?: VipSubscriptionReceipt[];
  onOpenVipHub: (tab?: 'packages' | 'vouchers') => void;
  onOpenImpact?: () => void;
  onOpenMerchantLogin: () => void;
  onOpenMerchantRegister: () => void;
  onNavigateOrders: () => void;
  onLogout: () => void;
  onResetDemoData?: () => void;
  theme: 'light' | 'dark';
  onChangeTheme: (next: 'light' | 'dark') => void;
}

type ProfileModalType =
  | 'locations'
  | 'wallets'
  | 'dietary'
  | 'alerts'
  | 'security'
  | 'settings'
  | 'help'
  | 'about'
  | null;

interface WalletItemState {
  id: EWalletProvider;
  label: string;
  linked: boolean;
  accountHint: string;
  balanceLabel: string;
  badgeColor: string;
}

interface AlertSettingsState {
  midnightDrops: boolean;
  freeFoodNearby: boolean;
  pickupReminder: boolean;
  weekendSpecials: boolean;
}

interface SecuritySettingsState {
  twoFactorOtp: boolean;
  pinOnCancel: boolean;
  biometricLogin: boolean;
}

const STORAGE_LOCATIONS_KEY = 'tugutugu_saved_locations';
const STORAGE_WALLETS_KEY = 'tugutugu_wallets';
const STORAGE_DIETARY_KEY = 'tugutugu_dietary_prefs';
const STORAGE_ALERT_SETTINGS_KEY = 'tugutugu_alert_settings';
const STORAGE_WISHLIST_ALERTS_KEY = 'tugutugu_wishlist_alerts';
const STORAGE_SECURITY_KEY = 'tugutugu_security_settings';

const DEFAULT_WALLETS: WalletItemState[] = [
  {
    id: 'GoPay',
    label: 'GoPay',
    linked: true,
    accountHint: '+62 812-••••-4890',
    balanceLabel: 'Rp 245.000',
    badgeColor: 'bg-[#00AED6] text-white',
  },
  {
    id: 'ShopeePay',
    label: 'ShopeePay',
    linked: true,
    accountHint: '+62 812-••••-4890',
    balanceLabel: 'Rp 160.000',
    badgeColor: 'bg-[#EE4D2D] text-white',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Apa itu Surprise Bag di TuGuTuGu?',
    a: 'Surprise Bag adalah paket makanan layak santap berlebih dari bakery, restoran, atau toko bahan pangan yang dijual diskon hingga 90% atau gratis menjelang tutup toko.',
  },
  {
    q: 'Bagaimana cara bayar Cash on Pickup (COD)?',
    a: 'Pilih metode Cash on Pickup saat checkout. Pesananmu akan berstatus Payment Pending hingga kamu datang mengambil makanan dan membayar langsung di kasir toko.',
  },
  {
    q: 'Bagaimana alur klaim makanan Gratis (Rp 0)?',
    a: 'Makanan gratis tidak memerlukan metode pembayaran. Cukup tekan Claim for Free, konfirmasi klaim, lalu tunjukkan QR Claim ID ke kasir saat jam pickup.',
  },
  {
    q: 'Apakah makanan yang diselamatkan dijamin masih layak konsumsi?',
    a: 'Ya. Semua mitra TuGuTuGu hanya mengunggah stok berlebih harian yang masih segar dan aman dikonsumsi sesuai standar kebersihan toko.',
  },
];

export const ConsumerProfile: React.FC<ConsumerProfileProps> = ({
  profile,
  onUpdateProfile,
  selectedLocation,
  onSelectLocation,
  defaultWallet,
  onSelectDefaultWallet,
  orders,
  vipMembership,
  vipVouchers,
  vipReceipts = [],
  onOpenVipHub,
  onOpenImpact,
  onOpenMerchantLogin,
  onOpenMerchantRegister,
  onNavigateOrders,
  onLogout,
  onResetDemoData,
  theme,
  onChangeTheme,
}) => {
  const [activeModal, setActiveModal] = useState<ProfileModalType>(null);
  const [showThemeSheet, setShowThemeSheet] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // 1. Saved Locations State
  const [savedLocations, setSavedLocations] = useState<LocationOption[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOCATIONS_KEY);
      if (saved) return JSON.parse(saved) as LocationOption[];
    } catch {
      // ignore
    }
    return LOCATION_OPTIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOCATIONS_KEY, JSON.stringify(savedLocations));
    } catch {
      // ignore
    }
  }, [savedLocations]);

  const [newLocLabel, setNewLocLabel] = useState('');
  const [newLocArea, setNewLocArea] = useState('');

  // 2. Linked E-Wallets State
  const [wallets, setWallets] = useState<WalletItemState[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_WALLETS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WalletItemState[];
        const valid = parsed.filter(
          (w) => w.id === 'GoPay' || w.id === 'ShopeePay'
        );
        if (valid.length === 2) return valid;
      }
    } catch {
      // ignore
    }
    return DEFAULT_WALLETS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WALLETS_KEY, JSON.stringify(wallets));
    } catch {
      // ignore
    }
  }, [wallets]);

  // 3. Dietary Preferences State (disinkronkan dengan Explore)
  const [dietaryPrefs, setDietaryPrefs] = useState<Record<DietaryPrefKey, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DIETARY_KEY);
      if (saved) return JSON.parse(saved) as Record<DietaryPrefKey, boolean>;
    } catch {
      // ignore
    }
    return { halal: false, vegetarian: false, nutFree: false };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DIETARY_KEY, JSON.stringify(dietaryPrefs));
    } catch {
      // ignore
    }
  }, [dietaryPrefs]);

  // 4. Alert Settings & Wishlist Alerts State
  const [alertSettings, setAlertSettings] = useState<AlertSettingsState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ALERT_SETTINGS_KEY);
      if (saved) return JSON.parse(saved) as AlertSettingsState;
    } catch {
      // ignore
    }
    return {
      midnightDrops: true,
      freeFoodNearby: true,
      pickupReminder: true,
      weekendSpecials: false,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ALERT_SETTINGS_KEY, JSON.stringify(alertSettings));
    } catch {
      // ignore
    }
  }, [alertSettings]);

  const [wishlistAlerts, setWishlistAlerts] = useState<WishlistAlert[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_WISHLIST_ALERTS_KEY);
      if (saved) return JSON.parse(saved) as WishlistAlert[];
    } catch {
      // ignore
    }
    return INITIAL_WISHLIST_ALERTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WISHLIST_ALERTS_KEY, JSON.stringify(wishlistAlerts));
    } catch {
      // ignore
    }
  }, [wishlistAlerts]);

  // 5. Profile & Security State
  const [security, setSecurity] = useState<SecuritySettingsState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SECURITY_KEY);
      if (saved) return JSON.parse(saved) as SecuritySettingsState;
    } catch {
      // ignore
    }
    return {
      twoFactorOtp: true,
      pinOnCancel: false,
      biometricLogin: true,
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SECURITY_KEY, JSON.stringify(security));
    } catch {
      // ignore
    }
  }, [security]);

  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    setDraftName(profile.name);
    setDraftEmail(profile.email);
    setDraftPhone(profile.phone);
  }, [profile]);

  // Dynamic Impact Metrics
  const totalSaved = orders
    .filter((o) => o.pickupStatus !== 'Cancelled')
    .reduce((acc, o) => acc + o.totalSavings, 0);
  const rescuedBags = orders
    .filter((o) => o.pickupStatus !== 'Cancelled')
    .reduce((acc, o) => acc + o.quantity, 0);
  const co2SavedKg = (rescuedBags * 2.5).toFixed(1);
  const storesExploredCount = new Set(
    orders.filter((o) => o.pickupStatus !== 'Cancelled').map((o) => o.merchantId)
  ).size;

  // Dynamic Subtitles for Settings Rows
  const linkedWalletNames = wallets.filter((w) => w.linked).map((w) => w.id);
  const walletSubtitle =
    linkedWalletNames.length > 0
      ? `Default: ${defaultWallet} · ${linkedWalletNames.length} terhubung`
      : 'Belum ada e-wallet terhubung';

  const activeDietLabels = [
    dietaryPrefs.halal ? 'Halal' : null,
    dietaryPrefs.vegetarian ? 'Vegetarian' : null,
    dietaryPrefs.nutFree ? 'Bebas Kacang' : null,
  ].filter(Boolean) as string[];
  const dietarySubtitle =
    activeDietLabels.length > 0 ? activeDietLabels.join(', ') : 'All surplus bags';

  const activeAlertCount =
    Object.values(alertSettings).filter(Boolean).length +
    wishlistAlerts.filter((w) => w.active).length;
  const alertsSubtitle = alertSettings.midnightDrops
    ? `Midnight 21:00 aktif · ${activeAlertCount} pengingat`
    : `${activeAlertCount} pengingat aktif`;

  const locationSubtitle = `Aktif: ${selectedLocation.label} · ${savedLocations.length} tersimpan`;
  const securitySubtitle = security.twoFactorOtp
    ? 'Verified account · 2FA OTP aktif'
    : 'Verified consumer account';

  const handleShareImpact = () => {
    setShareModalOpen(true);
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocLabel.trim() || !newLocArea.trim()) return;
    const created: LocationOption = {
      id: `loc-custom-${Date.now()}`,
      label: newLocLabel.trim(),
      area: newLocArea.trim(),
      city: 'Jakarta',
    };
    setSavedLocations((prev) => [created, ...prev]);
    onSelectLocation(created);
    setNewLocLabel('');
    setNewLocArea('');
    showToast(`Lokasi "${created.label}" ditambahkan & diaktifkan`);
  };

  const handleToggleWallet = (walletId: EWalletProvider) => {
    setWallets((prev) =>
      prev.map((w) => {
        if (w.id !== walletId) return w;
        const nextLinked = !w.linked;
        return {
          ...w,
          linked: nextLinked,
          accountHint: nextLinked ? profile.phone : 'Belum terhubung',
          balanceLabel: nextLinked ? 'Rp 50.000' : '—',
        };
      })
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftEmail.trim()) return;
    onUpdateProfile({
      name: draftName.trim(),
      email: draftEmail.trim(),
      phone: draftPhone.trim() || '+62 812-8842-4890',
    });
    showToast('Profil akun berhasil diperbarui');
  };

  return (
    <div className="space-y-5 pt-3 pb-10 sm:space-y-6">
      {/* Feedback Toast */}
      {toastMsg && (
        <div className="fixed top-4 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-black px-4 py-2 text-xs font-semibold text-white shadow-lg dark:border dark:border-[#2E322E] dark:bg-[#1E211E]">
          {toastMsg}
        </div>
      )}

      {/* Consumer Identity Card */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E5E5] bg-[#F6F6F6] p-4 sm:flex-row sm:items-center sm:p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-black font-display text-lg font-bold text-white sm:h-14 sm:w-14 dark:bg-[#06C167] dark:text-[#00210D]">
            {profile.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-lg font-bold text-[#1A1A1A] sm:text-xl dark:text-[#F5F5F5]">
                {profile.name}
              </h1>
              <button
                type="button"
                onClick={() => setActiveModal('security')}
                aria-label="Edit profil"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#4C4546] hover:text-black dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#A3A8A3] dark:hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="truncate text-xs text-[#6B6B6B] sm:text-sm dark:text-[#A3A8A3]">
              {profile.email} · {storesExploredCount} Toko Dijelajahi
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateOrders}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E5E5E5] bg-white px-4 text-xs font-semibold text-[#1A1A1A] hover:bg-[#EAE7E7] sm:w-auto dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:hover:bg-[#272B27]"
        >
          View My Orders ({orders.length})
        </button>
      </section>

      {/* TuGuTuGu VIP Membership Status Card */}
      {(() => {
        const usableVouchers = vipMembership.isActive
          ? vipVouchers.filter(
              (v) => !v.used && (v.requiredTier === 'regular' || vipMembership.tier === 'plus')
            ).length
          : 0;
        return (
          <section
            aria-label="Status TuGuTuGu VIP"
            className="relative overflow-hidden rounded-2xl border border-[#06C167]/50 bg-gradient-to-r from-[#041A0F] via-[#08301B] to-[#041A0F] p-4 text-white shadow-[0_0_24px_rgba(6,193,103,0.14)] sm:p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,193,103,0.24),transparent_60%)]"
            />
            <div className="relative z-10 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="min-w-0 flex-1 space-y-2 sm:flex sm:items-center sm:gap-4 sm:space-y-0">
                <div className="flex items-center gap-3 sm:block sm:shrink-0">
                  <VipLogo size="md" />
                  <div className="min-w-0 flex-1 sm:hidden">
                    <p className="truncate text-[11px] font-semibold text-[#06C167]">
                      {vipMembership.isActive
                        ? `${vipMembership.tier === 'plus' ? 'VIP+ (Plus)' : 'VIP Reguler'} · s/d ${vipMembership.expiresLabel}`
                        : 'Mulai Rp 14.900/bln · GoPay & ShopeePay'}
                    </p>
                    <h2 className="mt-0.5 truncate font-display text-sm font-bold text-white">
                      {vipMembership.isActive
                        ? `${vipMembership.planLabel}`
                        : 'Gabung TuGuTuGu VIP'}
                    </h2>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="hidden text-xs font-semibold text-[#06C167] sm:block">
                    {vipMembership.isActive
                      ? `${vipMembership.tier === 'plus' ? 'VIP+ (Plus)' : 'VIP Reguler'} · Aktif s/d ${vipMembership.expiresLabel}`
                      : 'Non-VIP · Mulai Rp 14.900/bulan via GoPay / ShopeePay'}
                  </p>
                  <h2 className="mt-0.5 hidden font-display text-base font-bold text-white sm:block">
                    {vipMembership.isActive
                      ? `${vipMembership.planLabel} (${usableVouchers} Voucher Tersedia)`
                      : 'Gabung TuGuTuGu VIP'}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#C5D1CA] sm:mt-0.5">
                    {vipMembership.isActive
                      ? `${usableVouchers} voucher siap pakai · Pembayaran ${vipMembership.paymentProvider} · CS Prioritas 24/7 aktif`
                      : 'Dapatkan Diskon 20%, Tebus Murah Rp 1 saat pickup & VIP Day tanggal 15.'}
                  </p>
                </div>
              </div>

              <div
                className={`grid shrink-0 gap-2 sm:flex sm:flex-wrap sm:items-center ${
                  vipMembership.isActive ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {vipMembership.isActive && (
                  <button
                    type="button"
                    onClick={() => onOpenVipHub('vouchers')}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 font-display text-xs font-semibold text-white whitespace-nowrap transition-[transform,background-color] duration-150 ease-out hover:bg-white/15 active:scale-[0.98] sm:w-auto sm:px-3.5"
                  >
                    <Ticket className="h-3.5 w-3.5 shrink-0 text-[#06C167]" />
                    <span className="truncate">Voucher ({usableVouchers})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenVipHub('packages')}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#06C167] px-4 font-display text-xs font-bold text-[#00210D] whitespace-nowrap transition-[transform,background-color] duration-150 ease-out hover:bg-[#05b05d] active:scale-[0.98] sm:w-auto"
                >
                  <span>{vipMembership.isActive ? 'Kelola Paket' : 'Lihat Paket VIP'}</span>
                </button>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Food Rescue Impact */}
      <section aria-labelledby="impact-heading">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 id="impact-heading" className="font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
            Your Food Rescue Impact
          </h2>
          <button
            type="button"
            onClick={handleShareImpact}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#CCCCCC] hover:bg-[#EAE7E7] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:hover:border-[#3E433E] dark:hover:bg-[#272B27]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#006D37] dark:text-[#06C167]" />
            <span>Share</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-3.5 sm:p-4 dark:border-[#2A2D2A] dark:bg-[#161816]">
            <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">Meals Rescued</p>
            <p className="mt-1 font-display text-xl font-bold text-[#1A1A1A] tabular-nums sm:text-2xl dark:text-[#F5F5F5]">
              {rescuedBags}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-3.5 sm:p-4 dark:border-[#2A2D2A] dark:bg-[#161816]">
            <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">CO₂e Avoided</p>
            <p className="mt-1 font-display text-xl font-bold text-[#006D37] tabular-nums sm:text-2xl dark:text-[#06C167]">
              {co2SavedKg} kg
            </p>
          </div>
          <div className="col-span-2 rounded-xl border border-[#E5E5E5] bg-white p-3.5 sm:col-span-1 sm:p-4 dark:border-[#2A2D2A] dark:bg-[#161816]">
            <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">Money Saved</p>
            <p className="mt-1 font-display text-xl font-bold text-[#1A1A1A] tabular-nums sm:text-2xl dark:text-[#F5F5F5]">
              {formatRupiah(totalSaved)}
            </p>
          </div>
        </div>

        {/* Kartu Kontribusimu (Total donasi dari langganan VIP) */}
        {(() => {
          const totalVipDonation =
            vipReceipts.length > 0
              ? vipReceipts.reduce((sum, r) => sum + r.donationAmount, 0)
              : vipMembership.isActive
                ? calculateVipDonation(vipMembership.pricePaid)
                : 0;
          return (
            <div className="mt-3 flex flex-col justify-between gap-3 rounded-2xl border border-[#06C167]/40 bg-[#06C167]/[0.07] p-4 sm:flex-row sm:items-center dark:border-[#06C167]/35 dark:bg-[#06C167]/12">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#06C167] text-[#00210D]">
                  <HeartHandshake className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                    Kontribusimu
                  </p>
                  <p className="mt-0.5 font-display text-lg font-bold text-[#006D37] tabular-nums dark:text-[#06C167]">
                    {formatRupiah(totalVipDonation)}
                  </p>
                  <p className="text-[11px] text-[#4C4546] dark:text-[#C8CDC8]">
                    Total donasi ({Math.round(VIP_DONATION_RATE * 100)}% pendapatan langganan VIPmu) ·{' '}
                    {POTENTIAL_IMPACT_PARTNER.roleLabel}: {POTENTIAL_IMPACT_PARTNER.name}
                  </p>
                </div>
              </div>

              {onOpenImpact && (
                <button
                  type="button"
                  onClick={onOpenImpact}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#06C167]/50 bg-white px-3.5 text-xs font-bold text-[#006D37] transition-[transform,background-color] duration-150 ease-out hover:bg-[#06C167]/10 active:scale-[0.98] dark:bg-[#161816] dark:text-[#06C167] dark:hover:bg-[#1E211E]"
                >
                  <span>Halaman Impact</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })()}
      </section>

      {/* PROMINENT MERCHANT ACCESS CTA — Directly inside Profile Screen */}
      <section
        aria-labelledby="merchant-access-heading"
        className="overflow-hidden rounded-2xl border border-black bg-[#141414] p-4 text-white sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#06C167]">
              <Store className="h-4 w-4" />
              <span>TuGuTuGu Partner Portal</span>
            </div>
            <h2
              id="merchant-access-heading"
              className="mt-1.5 font-display text-lg font-bold text-white sm:text-xl"
            >
              Manage Your Restaurant or Bakery Surplus
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#A6A6A6] sm:text-sm">
              Publish surprise bags, verify consumer QR codes, and confirm Cash on Pickup payments
              from your Merchant Dashboard.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:min-w-[230px]">
            <button
              type="button"
              onClick={onOpenMerchantLogin}
              className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#06C167] px-5 font-display text-base font-bold text-[#00210D] shadow-sm transition-[transform,background-color] duration-150 ease-out hover:bg-[#05b05d] active:scale-[0.98]"
            >
              <Store className="h-5 w-5 shrink-0" />
              <span>Login as a Merchant</span>
            </button>

            <button
              type="button"
              onClick={onOpenMerchantRegister}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              Register as a Merchant
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Account Settings List */}
      <section aria-label="Account Settings">
        <h2 className="mb-2.5 font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
          Account &amp; Preferences
        </h2>
        <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white dark:border-[#2A2D2A] dark:bg-[#161816]">
          {(
            [
              {
                id: 'locations',
                icon: MapPin,
                label: 'Saved Pickup Locations',
                detail: locationSubtitle,
              },
              {
                id: 'wallets',
                icon: CreditCard,
                label: 'Linked E-Wallets',
                detail: walletSubtitle,
              },
              {
                id: 'dietary',
                icon: Leaf,
                label: 'Dietary Preferences',
                detail: dietarySubtitle,
              },
              {
                id: 'alerts',
                icon: Bell,
                label: 'Midnight Deal & Pickup Alerts',
                detail: alertsSubtitle,
              },
              {
                id: 'security',
                icon: ShieldCheck,
                label: 'Account & Security',
                detail: securitySubtitle,
              },
              {
                id: 'settings',
                icon: Settings,
                label: 'Settings',
                detail: `Theme: ${theme === 'dark' ? 'Dark' : 'Light'} · Bahasa & preferensi aplikasi`,
              },
            ] as const
          ).map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModal(item.id)}
                className={`flex min-h-[64px] w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-[#F6F6F6] sm:px-5 dark:hover:bg-[#1E211E] ${
                  idx !== 0 ? 'border-t border-[#E5E5E5] dark:border-[#2A2D2A]' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F6F6] text-[#1A1A1A] dark:bg-[#1E211E] dark:text-[#F5F5F5]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                      {item.label}
                    </p>
                    <p className="truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">{item.detail}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#6B6B6B] dark:text-[#A3A8A3]" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Support & App Info */}
      <section aria-label="Support and Information">
        <h2 className="mb-2.5 font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
          Support &amp; Info
        </h2>
        <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white dark:border-[#2A2D2A] dark:bg-[#161816]">
          <button
            type="button"
            onClick={() => setActiveModal('help')}
            className="flex min-h-[60px] w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-[#F6F6F6] sm:px-5 dark:hover:bg-[#1E211E]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F6F6] text-[#1A1A1A] dark:bg-[#1E211E] dark:text-[#F5F5F5]">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  Help Center &amp; FAQ
                </p>
                <p className="truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Cara kerja Surprise Bag, COD, &amp; Klaim Gratis
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#6B6B6B] dark:text-[#A3A8A3]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('about')}
            className="flex min-h-[60px] w-full items-center justify-between border-t border-[#E5E5E5] px-4 py-3.5 text-left transition-colors hover:bg-[#F6F6F6] sm:px-5 dark:border-[#2A2D2A] dark:hover:bg-[#1E211E]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F6F6] text-[#1A1A1A] dark:bg-[#1E211E] dark:text-[#F5F5F5]">
                <Info className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  About TuGuTuGu &amp; Privacy
                </p>
                <p className="truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Versi v1.0 · Penyimpanan lokal aktif
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#6B6B6B] dark:text-[#A3A8A3]" />
          </button>
        </div>
      </section>

      {/* Danger Log Out Action */}
      <section aria-label="Session Actions">
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F9C6BE] bg-[#FFF0ED] px-4 font-display text-sm font-bold text-[#B42318] transition-colors hover:bg-[#FFE3DE] active:scale-[0.99] dark:border-[#5C231D] dark:bg-[#2B1412] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </section>

      <p className="flex items-center justify-center gap-1.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
        <UserCheck className="h-3.5 w-3.5" />
        Signed in as {profile.name} · TuGuTuGu
      </p>

      {/* ==================== MODAL SHELL FOR PROFILE MENUS ==================== */}
      {activeModal && (
        <div
          className="animate-overlay-fade fixed inset-0 z-50 flex items-end justify-center bg-black/65 sm:items-center sm:p-4 dark:bg-black/80"
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="animate-sheet-up flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-2xl dark:border dark:border-[#2A2D2A] dark:bg-[#161816]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile drag pill */}
            <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
              <div className="h-1.5 w-10 rounded-full bg-[#DCD9D9] dark:bg-[#3A3E3A]" />
            </div>

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-3.5 dark:border-[#2A2D2A]">
              <h2 className="font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                {activeModal === 'locations' && 'Saved Pickup Locations'}
                {activeModal === 'wallets' && 'Linked E-Wallets'}
                {activeModal === 'dietary' && 'Dietary Preferences'}
                {activeModal === 'alerts' && 'Midnight Deal & Pickup Alerts'}
                {activeModal === 'security' && 'Account & Security'}
                {activeModal === 'settings' && 'Settings'}
                {activeModal === 'help' && 'Help Center & FAQ'}
                {activeModal === 'about' && 'About TuGuTuGu & Privacy'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B6B6B] hover:bg-[#F6F6F6] dark:text-[#A3A8A3] dark:hover:bg-[#1E211E] dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {/* 1. SAVED PICKUP LOCATIONS */}
              {activeModal === 'locations' && (
                <>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                    Pilih area utama untuk menampilkan toko dan penawaran terdekat di layar Home.
                  </p>

                  <div className="space-y-2">
                    {savedLocations.map((loc) => {
                      const isActive = selectedLocation.id === loc.id;
                      const isCustom = loc.id.startsWith('loc-custom-');
                      return (
                        <div
                          key={loc.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-3.5 ${
                            isActive
                              ? 'border-[#06C167] bg-[#06C167]/10'
                              : 'border-[#E5E5E5] bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSelectLocation(loc);
                              showToast(`Lokasi Home diubah ke ${loc.label}`);
                            }}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                isActive
                                  ? 'bg-[#06C167] text-[#00210D]'
                                  : 'bg-white text-[#1A1A1A] dark:bg-[#272B27] dark:text-[#F5F5F5]'
                              }`}
                            >
                              {isActive ? (
                                <Check className="h-4 w-4 stroke-[3]" />
                              ) : (
                                <MapPin className="h-4 w-4" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                                {loc.label}
                              </p>
                              <p className="truncate text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                                {loc.area}, {loc.city}
                              </p>
                            </div>
                          </button>

                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => {
                                setSavedLocations((prev) => prev.filter((item) => item.id !== loc.id));
                                if (isActive) onSelectLocation(LOCATION_OPTIONS[0]);
                                showToast('Lokasi dihapus');
                              }}
                              aria-label="Hapus lokasi"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6B6B6B] hover:bg-white hover:text-[#B42318] dark:text-[#A3A8A3] dark:hover:bg-[#272B27] dark:hover:text-[#FCA5A5]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleAddLocation}
                    className="space-y-2.5 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3.5 dark:border-[#2E322E] dark:bg-[#1E211E]"
                  >
                    <p className="text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                      Tambah Lokasi Baru
                    </p>
                    <input
                      type="text"
                      value={newLocLabel}
                      onChange={(e) => setNewLocLabel(e.target.value)}
                      placeholder="Label (mis. Kos Setiabudi / Kantor Kuningan)"
                      className="min-h-[42px] w-full rounded-lg border border-[#E5E5E5] bg-white px-3 text-xs text-[#1A1A1A] outline-none focus:border-black dark:border-[#2E322E] dark:bg-[#141614] dark:text-[#F5F5F5] dark:placeholder:text-[#787F78] dark:focus:border-[#06C167]"
                    />
                    <input
                      type="text"
                      value={newLocArea}
                      onChange={(e) => setNewLocArea(e.target.value)}
                      placeholder="Alamat / Kecamatan"
                      className="min-h-[42px] w-full rounded-lg border border-[#E5E5E5] bg-white px-3 text-xs text-[#1A1A1A] outline-none focus:border-black dark:border-[#2E322E] dark:bg-[#141614] dark:text-[#F5F5F5] dark:placeholder:text-[#787F78] dark:focus:border-[#06C167]"
                    />
                    <button
                      type="submit"
                      className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-black font-display text-xs font-semibold text-white hover:bg-[#1B1B1B] dark:bg-[#06C167] dark:text-[#00210D] dark:hover:bg-[#05b05d]"
                    >
                      <Plus className="h-4 w-4" />
                      Simpan &amp; Aktifkan Lokasi
                    </button>
                  </form>
                </>
              )}

              {/* 2. LINKED E-WALLETS */}
              {activeModal === 'wallets' && (
                <>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                    Atur e-wallet terhubung dan pilih metode default saat checkout berbayar.
                  </p>
                  <div className="space-y-2.5">
                    {wallets.map((w) => {
                      const isDefault = defaultWallet === w.id && w.linked;
                      return (
                        <div
                          key={w.id}
                          className={`rounded-xl border p-3.5 ${
                            isDefault
                              ? 'border-[#06C167] bg-[#06C167]/10'
                              : 'border-[#E5E5E5] bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <BrandLogo
                                brand={w.id === 'GoPay' ? 'gopay' : 'shopeepay'}
                                size="lg"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                                    {w.label}
                                  </span>
                                  <span className="text-[11px] font-semibold text-[#006D37] dark:text-[#06C167]">
                                    · {w.linked ? w.balanceLabel : 'Belum Terhubung'}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                                  {w.accountHint}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                handleToggleWallet(w.id);
                                showToast(
                                  w.linked
                                    ? `${w.label} diputus sementara`
                                    : `${w.label} berhasil dihubungkan`
                                );
                              }}
                              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                                w.linked
                                  ? 'border-[#E5E5E5] bg-white text-[#1A1A1A] dark:border-[#3A3E3A] dark:bg-[#272B27] dark:text-[#F5F5F5]'
                                  : 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-[#0D0E0D]'
                              }`}
                            >
                              {w.linked ? 'Putuskan' : 'Hubungkan'}
                            </button>
                          </div>

                          {w.linked && (
                            <div className="mt-2.5 flex items-center justify-between border-t border-black/10 pt-2 dark:border-white/10">
                              <span className="text-[11px] text-[#4C4546] dark:text-[#A3A8A3]">
                                {isDefault ? 'Dipakai otomatis saat checkout' : 'Tersedia di checkout'}
                              </span>
                              {isDefault ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#06C167] px-2.5 py-0.5 text-[10px] font-bold text-[#00210D]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Default
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectDefaultWallet(w.id);
                                    showToast(`${w.label} diset sebagai default checkout`);
                                  }}
                                  className="text-xs font-bold text-[#006D37] hover:underline dark:text-[#06C167]"
                                >
                                  Jadikan Default
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* 3. DIETARY PREFERENCES */}
              {activeModal === 'dietary' && (
                <>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                    Preferensi ini tersimpan dan otomatis tersinkron dengan filter di tab Explore.
                  </p>
                  <div className="space-y-2.5">
                    {(
                      [
                        {
                          key: 'halal',
                          title: 'Halal Only',
                          desc: 'Hanya tampilkan toko & menu ramah halal / bersertifikat halal',
                        },
                        {
                          key: 'vegetarian',
                          title: 'Vegetarian Friendly',
                          desc: 'Prioritaskan paket roti, sayur, buah, dan makanan bebas daging',
                        },
                        {
                          key: 'nutFree',
                          title: 'Bebas Kacang (Nut-Free)',
                          desc: 'Sembunyikan menu yang berisiko mengandung kacang',
                        },
                      ] as { key: DietaryPrefKey; title: string; desc: string }[]
                    ).map((pref) => (
                      <label
                        key={pref.key}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3.5 dark:border-[#2E322E] dark:bg-[#1E211E]"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                            {pref.title}
                          </p>
                          <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">{pref.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={dietaryPrefs[pref.key]}
                          onChange={() => {
                            setDietaryPrefs((prev) => ({
                              ...prev,
                              [pref.key]: !prev[pref.key],
                            }));
                            showToast('Preferensi diet diperbarui');
                          }}
                          className="h-5 w-5 shrink-0 accent-[#06C167]"
                        />
                      </label>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDietaryPrefs({ halal: false, vegetarian: false, nutFree: false });
                      showToast('Semua filter diet direset (All surplus bags)');
                    }}
                    className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-white text-xs font-semibold text-[#1A1A1A] hover:bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:hover:bg-[#272B27]"
                  >
                    Tampilkan Semua Makanan (Reset)
                  </button>
                </>
              )}

              {/* 4. MIDNIGHT DEAL & PICKUP ALERTS */}
              {activeModal === 'alerts' && (
                <>
                  <div className="space-y-2.5">
                    {[
                      {
                        key: 'midnightDrops' as const,
                        title: 'Midnight Deal Drops (21:00+)',
                        desc: 'Kabari saat promo larut malam dibuka',
                      },
                      {
                        key: 'freeFoodNearby' as const,
                        title: 'Free Food Nearby',
                        desc: 'Notifikasi instan saat ada makanan Rp 0 di sekitarmu',
                      },
                      {
                        key: 'pickupReminder' as const,
                        title: 'Pickup Window Reminder',
                        desc: 'Pengingat 30 menit sebelum jam ambil pesanan dimulai',
                      },
                      {
                        key: 'weekendSpecials' as const,
                        title: 'Weekend Specials',
                        desc: 'Rekomendasi paket keluarga setiap akhir pekan',
                      },
                    ].map((row) => (
                      <label
                        key={row.key}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3.5 dark:border-[#2E322E] dark:bg-[#1E211E]"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                            {row.title}
                          </p>
                          <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">{row.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={alertSettings[row.key]}
                          onChange={() =>
                            setAlertSettings((prev) => ({
                              ...prev,
                              [row.key]: !prev[row.key],
                            }))
                          }
                          className="h-5 w-5 shrink-0 accent-[#06C167]"
                        />
                      </label>
                    ))}
                  </div>

                  {wishlistAlerts.length > 0 && (
                    <div className="space-y-2 border-t border-[#E5E5E5] pt-3 dark:border-[#2A2D2A]">
                      <p className="text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        Wishlist Area &amp; Rute Tersimpan
                      </p>
                      {wishlistAlerts.map((wl) => (
                        <label
                          key={wl.id}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-white p-3 dark:border-[#2E322E] dark:bg-[#1E211E]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                              {wl.title}
                            </p>
                            <p className="truncate text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                              {wl.criteria}
                            </p>
                          </div>
                          <input
                            type="checkbox"
                            checked={wl.active}
                            onChange={() =>
                              setWishlistAlerts((prev) =>
                                prev.map((a) =>
                                  a.id === wl.id ? { ...a, active: !a.active } : a
                                )
                              )
                            }
                            className="h-4 w-4 shrink-0 accent-[#06C167]"
                          />
                        </label>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      showToast('Notifikasi alert terkirim: Kuro Midnight Kitchen baru drop 2 bag!')
                    }
                    className="min-h-[44px] w-full rounded-xl bg-black font-display text-xs font-semibold text-white hover:bg-[#1B1B1B] dark:bg-[#06C167] dark:text-[#00210D] dark:hover:bg-[#05b05d]"
                  >
                    Kirim Notifikasi Alert
                  </button>
                </>
              )}

              {/* 5. ACCOUNT & SECURITY */}
              {activeModal === 'security' && (
                <>
                  <form onSubmit={handleSaveProfile} className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-sm text-[#1A1A1A] outline-none focus:border-black focus:bg-white dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:focus:border-[#06C167] dark:focus:bg-[#141614]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        Email Terverifikasi
                      </label>
                      <input
                        type="email"
                        value={draftEmail}
                        onChange={(e) => setDraftEmail(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-sm text-[#1A1A1A] outline-none focus:border-black focus:bg-white dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:focus:border-[#06C167] dark:focus:bg-[#141614]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        Nomor HP
                      </label>
                      <input
                        type="tel"
                        value={draftPhone}
                        onChange={(e) => setDraftPhone(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-3 text-sm text-[#1A1A1A] outline-none focus:border-black focus:bg-white dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:focus:border-[#06C167] dark:focus:bg-[#141614]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[44px] w-full rounded-xl bg-[#06C167] font-display text-xs font-bold text-[#00210D] hover:bg-[#05b05d]"
                    >
                      Simpan Perubahan Profil
                    </button>
                  </form>

                  <div className="space-y-2.5 border-t border-[#E5E5E5] pt-4 dark:border-[#2A2D2A]">
                    <p className="text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                      Keamanan Akun
                    </p>
                    {[
                      {
                        key: 'twoFactorOtp' as const,
                        title: 'Two-Step Verification (OTP)',
                        desc: 'Minta kode OTP saat login di perangkat baru',
                      },
                      {
                        key: 'pinOnCancel' as const,
                        title: 'Konfirmasi PIN Saat Batalkan Order',
                        desc: 'Cegah pembatalan pesanan secara tidak sengaja',
                      },
                    ].map((sec) => (
                      <label
                        key={sec.key}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 dark:border-[#2E322E] dark:bg-[#1E211E]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                            {sec.title}
                          </p>
                          <p className="text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                            {sec.desc}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={security[sec.key]}
                          onChange={() =>
                            setSecurity((prev) => ({
                              ...prev,
                              [sec.key]: !prev[sec.key],
                            }))
                          }
                          className="h-4 w-4 shrink-0 accent-[#06C167]"
                        />
                      </label>
                    ))}

                    <button
                      type="button"
                      onClick={() => setShowPasswordForm((v) => !v)}
                      className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-white text-xs font-semibold text-[#1A1A1A] hover:bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:hover:bg-[#272B27]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      {showPasswordForm ? 'Tutup Ubah Kata Sandi' : 'Ubah Kata Sandi'}
                    </button>

                    {showPasswordForm && (
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Kata sandi baru (min. 6 karakter)"
                          className="min-h-[40px] flex-1 rounded-lg border border-[#E5E5E5] px-3 text-xs outline-none focus:border-black dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:focus:border-[#06C167]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newPassword.length < 6) {
                              showToast('Minimal 6 karakter');
                              return;
                            }
                            setNewPassword('');
                            setShowPasswordForm(false);
                            showToast('Kata sandi berhasil diperbarui');
                          }}
                          className="min-h-[40px] rounded-lg bg-black px-3 text-xs font-semibold text-white dark:bg-[#06C167] dark:text-[#00210D]"
                        >
                          Simpan
                        </button>
                      </div>
                    )}

                    {onResetDemoData && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetDemoData();
                          setActiveModal(null);
                          showToast('Data akun berhasil direset');
                        }}
                        className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#F9C6BE] bg-[#FFF0ED] text-xs font-semibold text-[#B42318] dark:border-[#5C231D] dark:bg-[#2B1412] dark:text-[#FCA5A5]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Reset Data ke Awal
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* 6. SETTINGS MENU (Change Theme works + standard mockup rows) */}
              {activeModal === 'settings' && (
                <div className="space-y-4">
                  {/* Working Theme Row */}
                  <div>
                    <p className="mb-2 text-[11px] font-bold tracking-wide text-[#6B6B6B] uppercase dark:text-[#A3A8A3]">
                      Appearance
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowThemeSheet(true)}
                      className="flex min-h-[58px] w-full items-center justify-between rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-4 py-3 text-left transition-colors hover:border-[#CCCCCC] hover:bg-[#EAE7E7] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:border-[#3E433E] dark:hover:bg-[#272B27]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1A1A1A] dark:bg-[#272B27] dark:text-[#06C167]">
                          {theme === 'dark' ? (
                            <Moon className="h-4 w-4" />
                          ) : (
                            <Sun className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                            Change Theme
                          </p>
                          <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                            Pilih tampilan Light atau Dark
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#1A1A1A] dark:bg-[#141614] dark:text-[#06C167]">
                          {theme === 'dark' ? 'Dark' : 'Light'}
                        </span>
                        <ChevronRight className="h-4 w-4 text-[#6B6B6B] dark:text-[#A3A8A3]" />
                      </div>
                    </button>
                  </div>

                  {/* Typical App Setting Mockup Rows */}
                  <div>
                    <p className="mb-2 text-[11px] font-bold tracking-wide text-[#6B6B6B] uppercase dark:text-[#A3A8A3]">
                      General &amp; System
                    </p>
                    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E]">
                      {[
                        {
                          icon: Globe,
                          label: 'Language',
                          value: 'Bahasa Indonesia',
                        },
                        {
                          icon: Smartphone,
                          label: 'Sound & Haptics',
                          value: 'Default',
                        },
                        {
                          icon: Navigation,
                          label: 'Location Services',
                          value: 'While Using App',
                        },
                        {
                          icon: Database,
                          label: 'Data Saver',
                          value: 'Off',
                        },
                        {
                          icon: Trash2,
                          label: 'Clear Cache',
                          value: '18.4 MB',
                        },
                        {
                          icon: Star,
                          label: 'Rate TuGuTuGu',
                          value: 'v1.0',
                        },
                      ].map((row, idx) => {
                        const RowIcon = row.icon;
                        return (
                          <button
                            key={row.label}
                            type="button"
                            onClick={() =>
                              showToast(`${row.label} (${row.value}) · Preview menu`)
                            }
                            className={`flex min-h-[54px] w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#EAE7E7] dark:hover:bg-[#272B27] ${
                              idx !== 0 ? 'border-t border-[#E5E5E5] dark:border-[#2A2D2A]' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <RowIcon className="h-4 w-4 shrink-0 text-[#4C4546] dark:text-[#A3A8A3]" />
                              <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#F5F5F5]">
                                {row.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                                {row.value}
                              </span>
                              <ChevronRight className="h-4 w-4 text-[#6B6B6B] dark:text-[#A3A8A3]" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 7. HELP CENTER & FAQ */}
              {activeModal === 'help' && (
                <div className="space-y-3">
                  <div
                    className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                      vipMembership.isActive
                        ? 'border-[#06C167]/50 bg-[#06C167]/12 dark:bg-[#06C167]/15'
                        : 'border-[#E5E5E5] bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E]'
                    }`}
                  >
                    <Headphones
                      className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${
                        vipMembership.isActive
                          ? 'text-[#006D37] dark:text-[#06C167]'
                          : 'text-[#6B6B6B] dark:text-[#A3A8A3]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        {vipMembership.isActive
                          ? 'Jalur CS Prioritas 24/7 VIP Aktif'
                          : 'Customer Service Prioritas 24/7 (Khusus Member VIP)'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4C4546] dark:text-[#C8CDC8]">
                        {vipMembership.isActive
                          ? 'Kendala pickup atau refund GoPay/ShopeePay milikmu diprioritaskan maksimal 5 menit respons.'
                          : 'Aktifkan TuGuTuGu VIP untuk mendapatkan jalur bantuan prioritas 24 jam.'}
                      </p>
                    </div>
                  </div>
                  {FAQ_ITEMS.map((faq, i) => {
                    const open = openFaqIndex === i;
                    return (
                      <div
                        key={faq.q}
                        className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E]"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(open ? null : i)}
                          className="flex w-full items-center justify-between gap-2 p-3.5 text-left"
                        >
                          <span className="font-display text-xs font-bold text-[#1A1A1A] sm:text-sm dark:text-[#F5F5F5]">
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#6B6B6B] transition-transform dark:text-[#A3A8A3] ${
                              open ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {open && (
                          <div className="border-t border-[#E5E5E5] bg-white px-3.5 py-3 text-xs leading-relaxed text-[#4C4546] dark:border-[#2E322E] dark:bg-[#161816] dark:text-[#C8CDC8]">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 8. ABOUT & PRIVACY */}
              {activeModal === 'about' && (
                <div className="space-y-3 text-xs leading-relaxed text-[#4C4546] dark:text-[#C8CDC8]">
                  <div className="rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-4 dark:border-[#2E322E] dark:bg-[#1E211E]">
                    <p className="font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                      TuGuTuGu Food Rescue Marketplace
                    </p>
                    <p className="mt-1">
                      Membantu konsumen menyelamatkan makanan surplus berkualitas dari toko &amp;
                      restoran lokal dengan harga terjangkau atau gratis.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E5E5] bg-white p-4 dark:border-[#2E322E] dark:bg-[#1E211E]">
                    <p className="font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                      Privasi &amp; Penyimpanan Lokal
                    </p>
                    <p className="mt-1">
                      Seluruh perubahan profil, lokasi, e-wallet default, preferensi diet, dan
                      pengaturan alert disimpan secara lokal di perangkatmu (
                      <code className="font-mono">localStorage</code>).
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== BOTTOM SHEET THEME PICKER ==================== */}
      {showThemeSheet && (
        <div
          className="animate-overlay-fade fixed inset-0 z-[60] flex items-end justify-center bg-black/65 dark:bg-black/80"
          onClick={() => setShowThemeSheet(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Choose App Theme"
        >
          <div
            className="animate-sheet-up w-full max-w-lg rounded-t-3xl bg-white p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_36px_rgba(0,0,0,0.2)] dark:border-t dark:border-[#2A2D2A] dark:bg-[#161816]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Bottom Sheet Drag Handle */}
            <div className="mb-3 flex justify-center">
              <div className="h-1.5 w-10 rounded-full bg-[#DCD9D9] dark:bg-[#3A3E3A]" />
            </div>

            <div className="flex items-center justify-between pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  Choose Theme
                </h3>
                <p className="text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Sesuaikan tampilan TuGuTuGu dengan kenyamanan matamu
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowThemeSheet(false)}
                aria-label="Tutup pilihan tema"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B6B6B] hover:bg-[#F6F6F6] dark:text-[#A3A8A3] dark:hover:bg-[#1E211E] dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onChangeTheme('light');
                  setShowThemeSheet(false);
                  showToast('Tema diubah ke Light');
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.98] ${
                  theme === 'light'
                    ? 'border-[#06C167] bg-[#06C167]/10 ring-1 ring-[#06C167]'
                    : 'border-[#E5E5E5] bg-[#F6F6F6] hover:border-[#CCCCCC] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:border-[#3E433E]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1A1A1A] shadow-xs">
                    <Sun className="h-5 w-5 text-[#F59E0B]" />
                  </span>
                  {theme === 'light' && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#06C167] text-[#00210D]">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="mt-3 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  Light
                </p>
                <p className="mt-0.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Cerah &amp; bersih untuk siang hari
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChangeTheme('dark');
                  setShowThemeSheet(false);
                  showToast('Tema diubah ke Dark');
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.98] ${
                  theme === 'dark'
                    ? 'border-[#06C167] bg-[#06C167]/12 ring-1 ring-[#06C167]'
                    : 'border-[#E5E5E5] bg-[#F6F6F6] hover:border-[#CCCCCC] dark:border-[#2E322E] dark:bg-[#1E211E] dark:hover:border-[#3E433E]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#141614] text-[#06C167] shadow-xs">
                    <Moon className="h-5 w-5" />
                  </span>
                  {theme === 'dark' && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#06C167] text-[#00210D]">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="mt-3 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  Dark
                </p>
                <p className="mt-0.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Gelap &amp; nyaman di malam hari
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareImpactModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        userName={profile.name}
        rescuedBags={rescuedBags}
        co2SavedKg={co2SavedKg}
        totalSaved={totalSaved}
        storesExploredCount={storesExploredCount}
        onNotify={showToast}
      />
    </div>
  );
};
