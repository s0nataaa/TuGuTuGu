import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Headphones,
  HeartHandshake,
  Loader2,
  Lock,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import {
  EWalletProvider,
  FoodCategory,
  VipMembershipState,
  VipPlanId,
  VipVoucher,
} from '../types/marketplace';
import {
  POTENTIAL_IMPACT_PARTNER,
  VIP_DONATION_RATE,
  VIP_PLANS,
  calculateVipDonation,
  formatRupiah,
} from '../data/mockMarketplace';
import { BrandLogo } from './BrandLogo';
import { VipLogo } from './VipLogo';

export type VipHubTab = 'packages' | 'vouchers';

interface VipHubModalProps {
  isOpen: boolean;
  initialTab?: VipHubTab;
  vipMembership: VipMembershipState;
  vipVouchers: VipVoucher[];
  defaultWallet: EWalletProvider;
  onClose: () => void;
  onActivatePlan: (planId: VipPlanId, provider: EWalletProvider) => void;
  onCancelMembership: () => void;
  onUseVoucherInSearch: (category: FoodCategory | 'All') => void;
}

export const VipHubModal: React.FC<VipHubModalProps> = ({
  isOpen,
  initialTab = 'packages',
  vipMembership,
  vipVouchers,
  defaultWallet,
  onClose,
  onActivatePlan,
  onCancelMembership,
  onUseVoucherInSearch,
}) => {
  const getDefaultPlanId = (): VipPlanId => {
    if (vipMembership.isActive) return vipMembership.planId;
    return vipMembership.hasUsedNewMemberPromo ? 'reg-3m' : 'reg-3m-new';
  };

  const [activeTab, setActiveTab] = useState<VipHubTab>(initialTab);
  const [selectedPlanId, setSelectedPlanId] = useState<VipPlanId>(getDefaultPlanId);
  const [selectedWallet, setSelectedWallet] = useState<EWalletProvider>(defaultWallet);
  const [activating, setActivating] = useState(false);
  const [justActivatedMsg, setJustActivatedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setSelectedPlanId(
        vipMembership.isActive
          ? vipMembership.planId
          : vipMembership.hasUsedNewMemberPromo
            ? 'reg-3m'
            : 'reg-3m-new'
      );
      setSelectedWallet(defaultWallet);
      setActivating(false);
      setJustActivatedMsg(null);
    }
  }, [
    isOpen,
    initialTab,
    vipMembership.isActive,
    vipMembership.planId,
    vipMembership.hasUsedNewMemberPromo,
    defaultWallet,
  ]);

  if (!isOpen) return null;

  const selectedPlan = VIP_PLANS.find((p) => p.id === selectedPlanId) ?? VIP_PLANS[0];

  const usableVouchersCount = vipMembership.isActive
    ? vipVouchers.filter(
        (v) => !v.used && (v.requiredTier === 'regular' || vipMembership.tier === 'plus')
      ).length
    : 0;

  const handleSubscribe = () => {
    setActivating(true);
    setJustActivatedMsg(null);
    window.setTimeout(() => {
      onActivatePlan(selectedPlan.id, selectedWallet);
      setActivating(false);
      setJustActivatedMsg(
        `${selectedPlan.name} (${selectedPlan.durationLabel}) aktif via ${selectedWallet}! Voucher siap dipakai.`
      );
      setActiveTab('vouchers');
    }, 800);
  };

  return (
    <div
      className="animate-overlay-fade fixed inset-0 z-[60] flex items-end justify-center bg-black/65 sm:items-center sm:p-4 dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="TuGuTuGu VIP Hub"
    >
      <div
        className="animate-sheet-up flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl dark:border dark:border-[#2A2D2A] dark:bg-[#161816]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
          <div className="h-1.5 w-10 rounded-full bg-[#DCD9D9] dark:bg-[#3A3E3A]" />
        </div>

        {/* Header */}
        <div className="relative overflow-hidden border-b border-[#06C167]/30 bg-[#0A0E0B] px-5 py-4 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,193,103,0.28),transparent_60%)]"
          />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <VipLogo size="md" />
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  TuGuTuGu VIP
                </h2>
                <p className="text-xs text-[#C5D1CA]">
                  {vipMembership.isActive
                    ? `${vipMembership.planLabel} · Berlaku s/d ${vipMembership.expiresLabel}`
                    : 'Hemat ekstra dengan voucher harian, Tebus Rp 1 & VIP Day'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup TuGuTuGu VIP"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="relative z-10 mt-3.5 grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('packages')}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'packages'
                  ? 'bg-[#06C167] text-[#00210D] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Paket &amp; Benefit
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vouchers')}
              className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'vouchers'
                  ? 'bg-[#06C167] text-[#00210D] shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Dompet Voucher VIP ({vipMembership.isActive ? usableVouchersCount : vipVouchers.length})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {justActivatedMsg && (
            <div className="animate-modal-pop flex items-start gap-2.5 rounded-xl bg-[#06C167]/15 p-3.5 text-xs text-[#005228] dark:bg-[#06C167]/20 dark:text-[#6EE7B7]">
              <CheckCircle2 className="animate-success-pop mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-semibold">{justActivatedMsg}</span>
            </div>
          )}

          {/* TAB 1: PACKAGES & BENEFITS */}
          {activeTab === 'packages' && (
            <>
              {vipMembership.isActive && (
                <div className="rounded-xl border border-[#06C167]/50 bg-[#06C167]/10 p-4 dark:border-[#06C167]/40 dark:bg-[#06C167]/12">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#006D37] dark:text-[#06C167]">
                        Membership Aktif · Auto-renew {vipMembership.autoRenew ? 'On' : 'Off'}
                      </p>
                      <h3 className="mt-0.5 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        {vipMembership.planLabel}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#4C4546] dark:text-[#C8CDC8]">
                        <BrandLogo
                          brand={vipMembership.paymentProvider === 'GoPay' ? 'gopay' : 'shopeepay'}
                          size="xs"
                        />
                        <span>
                          Dibayar via {vipMembership.paymentProvider} · Aktif s/d{' '}
                          {vipMembership.expiresLabel}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onCancelMembership();
                        setJustActivatedMsg(null);
                      }}
                      className="min-h-[38px] rounded-lg border border-[#E5E5E5] bg-white px-3 text-xs font-semibold text-[#E11900] hover:bg-[#FFDAD6]/40 dark:border-[#3A3E3A] dark:bg-[#1E211E] dark:text-[#FCA5A5] dark:hover:bg-[#3A1B18]"
                    >
                      Berhenti Langganan
                    </button>
                  </div>
                </div>
              )}

              {/* Plan Cards */}
              <div>
                <h3 className="mb-2.5 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  Pilih Paket Langganan
                </h3>
                <div className="space-y-2.5">
                  {VIP_PLANS.map((plan) => {
                    const selected = selectedPlanId === plan.id;
                    const isCurrentPlan = vipMembership.isActive && vipMembership.planId === plan.id;
                    const newMemberBlocked =
                      Boolean(plan.isNewMemberOnly) && Boolean(vipMembership.hasUsedNewMemberPromo);
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        disabled={newMemberBlocked}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`w-full rounded-xl border p-4 text-left transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.99] ${
                          newMemberBlocked
                            ? 'cursor-not-allowed border-[#E5E5E5] bg-[#F6F6F6] opacity-55 dark:border-[#262926] dark:bg-[#141614]'
                            : selected
                              ? 'border-[#006D37] bg-[#06C167]/8 ring-1 ring-[#006D37] dark:border-[#06C167] dark:bg-[#06C167]/12 dark:ring-[#06C167]'
                              : 'border-[#E5E5E5] bg-white hover:bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#161816] dark:hover:bg-[#1E211E]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                              {plan.tier === 'plus' ? 'VIP+ (Plus)' : 'VIP Reguler'}
                              {' · '}
                              {plan.durationLabel}
                              {plan.promoLabel ? ` · ${plan.promoLabel}` : ''}
                              {isCurrentPlan ? ' · Paket Saat Ini' : ''}
                              {newMemberBlocked ? ' · Sudah Terpakai' : ''}
                            </p>
                            <p className="mt-0.5 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                              {plan.name} ({plan.durationLabel})
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="font-display text-base font-bold text-[#1A1A1A] tabular-nums dark:text-[#F5F5F5]">
                              {formatRupiah(plan.price)}
                            </p>
                            <p className="text-[11px] font-medium text-[#006D37] tabular-nums dark:text-[#06C167]">
                              {plan.monthlyEquivalentLabel}
                            </p>
                          </div>
                        </div>

                        <ul className="mt-2.5 space-y-1 text-xs text-[#4C4546] dark:text-[#C8CDC8]">
                          {plan.highlights.map((hl) => (
                            <li key={hl} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#006D37] dark:text-[#06C167]" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>

                {/* Satu baris info nominal donasi dari paket yang dipilih */}
                <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#06C167]/35 bg-[#06C167]/10 px-3.5 py-2.5 text-xs text-[#005228] dark:border-[#06C167]/30 dark:bg-[#06C167]/12 dark:text-[#A7F3D0]">
                  <HeartHandshake className="h-4 w-4 shrink-0 text-[#006D37] dark:text-[#06C167]" />
                  <span>
                    Donasi ke food bank ({POTENTIAL_IMPACT_PARTNER.roleLabel},{' '}
                    {Math.round(VIP_DONATION_RATE * 100)}% pendapatan):{' '}
                    <strong className="tabular-nums">
                      {formatRupiah(calculateVipDonation(selectedPlan.price))}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Payment Method (GoPay & ShopeePay only) */}
              <div>
                <h3 className="mb-2 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                  Metode Pembayaran VIP
                </h3>
                <p className="mb-2.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                  Berlangganan TuGuTuGu VIP hanya mendukung pembayaran instan GoPay dan ShopeePay.
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['GoPay', 'ShopeePay'] as EWalletProvider[]).map((provider) => {
                    const active = selectedWallet === provider;
                    return (
                      <button
                        key={provider}
                        type="button"
                        onClick={() => setSelectedWallet(provider)}
                        className={`flex min-h-[54px] items-center gap-2.5 rounded-xl border p-3 text-left transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.98] ${
                          active
                            ? 'border-black bg-[#F6F6F6] ring-1 ring-black dark:border-[#06C167] dark:bg-[#1E211E] dark:ring-[#06C167]'
                            : 'border-[#E5E5E5] bg-white hover:bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#161816] dark:hover:bg-[#1E211E]'
                        }`}
                      >
                        <BrandLogo
                          brand={provider === 'GoPay' ? 'gopay' : 'shopeepay'}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                            {provider}
                          </p>
                          <p className="truncate text-[11px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                            {active ? 'Dipilih' : 'Pilih metode'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subscribe CTA */}
              <button
                type="button"
                disabled={activating}
                onClick={handleSubscribe}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#06C167] px-5 font-display text-sm font-bold text-[#00210D] transition-[transform,background-color] duration-150 ease-out hover:bg-[#05b05d] active:scale-[0.98] disabled:opacity-60"
              >
                {activating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses {selectedWallet}...
                  </>
                ) : (
                  <>
                    {vipMembership.isActive ? 'Aktifkan / Ganti ke' : 'Langganan'}{' '}
                    {selectedPlan.tier === 'plus' ? 'VIP+' : 'VIP'} ·{' '}
                    <span className="tabular-nums">{formatRupiah(selectedPlan.price)}</span>
                  </>
                )}
              </button>
            </>
          )}

          {/* TAB 2: VOUCHER WALLET */}
          {activeTab === 'vouchers' && (
            <>
              {/* Priority CS 24/7 Highlight */}
              <div className="flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3.5 dark:border-[#2E322E] dark:bg-[#1E211E]">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    vipMembership.isActive
                      ? 'bg-[#06C167] text-[#00210D]'
                      : 'bg-[#E5E5E5] text-[#6B6B6B] dark:bg-[#2A2D2A] dark:text-[#A3A8A3]'
                  }`}
                >
                  <Headphones className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                    {vipMembership.isActive
                      ? 'Customer Service Prioritas 24/7 Aktif'
                      : 'Customer Service Prioritas 24/7 (Member VIP)'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
                    Kendala pesanan pickup atau refund e-wallet ditangani lewat antrean prioritas VIP.
                  </p>
                </div>
              </div>

              {/* Voucher List */}
              <div className="space-y-2.5">
                {vipVouchers.map((voucher) => {
                  const lockedByInactive = !vipMembership.isActive;
                  const lockedByTier =
                    vipMembership.isActive &&
                    voucher.requiredTier === 'plus' &&
                    vipMembership.tier !== 'plus';
                  const isUsable = !lockedByInactive && !lockedByTier && !voucher.used;

                  return (
                    <div
                      key={voucher.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isUsable
                          ? 'border-[#E5E5E5] bg-white dark:border-[#2E322E] dark:bg-[#1E211E]'
                          : 'border-[#E5E5E5] bg-[#F6F6F6]/80 opacity-80 dark:border-[#262926] dark:bg-[#141614]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                            <BrandLogo
                              brand={voucher.sponsorPartner === 'GoPay' ? 'gopay' : 'shopeepay'}
                              size="xs"
                              className="h-3.5 w-3.5"
                            />
                            <span>{voucher.tag}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                              {voucher.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{voucher.validityLabel}</span>
                          </div>
                          <h4 className="mt-1 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                            {voucher.title}
                          </h4>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#4C4546] dark:text-[#C8CDC8]">
                            {voucher.subtitle}
                          </p>
                        </div>

                        <div className="shrink-0">
                          {lockedByInactive ? (
                            <button
                              type="button"
                              onClick={() => setActiveTab('packages')}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#06C167] px-3 text-xs font-bold text-[#00210D] hover:bg-[#05b05d]"
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Aktifkan VIP
                            </button>
                          ) : lockedByTier ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPlanId('plus-6m');
                                setActiveTab('packages');
                              }}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#06C167] bg-[#06C167]/12 px-3 text-xs font-bold text-[#006D37] dark:text-[#06C167]"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              Upgrade VIP+
                            </button>
                          ) : voucher.used ? (
                            <span className="inline-flex min-h-[36px] items-center rounded-lg bg-[#EAE7E7] px-3 text-xs font-semibold text-[#6B6B6B] dark:bg-[#2A2D2A] dark:text-[#A3A8A3]">
                              Sudah Terpakai
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onUseVoucherInSearch(voucher.applicableCategories?.[0] ?? 'All');
                              }}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#06C167] px-3.5 font-display text-xs font-bold text-[#00210D] transition-[transform,background-color] duration-150 ease-out hover:bg-[#05b05d] active:scale-[0.98]"
                            >
                              <Ticket className="h-3.5 w-3.5" />
                              Pakai Sekarang
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
