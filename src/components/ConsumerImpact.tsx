import React from 'react';
import { ArrowLeft, ArrowRight, HeartHandshake, Leaf, Scale } from 'lucide-react';
import { FoodListing, OrderRecord, VipMembershipState, VipSubscriptionReceipt } from '../types/marketplace';
import {
  POTENTIAL_IMPACT_PARTNER,
  SIMULATED_COMMUNITY_VIP_DONATION,
  VIP_DONATION_RATE,
  calculateVipDonation,
  formatRupiah,
} from '../data/mockMarketplace';
import { VipLogo } from './VipLogo';

interface ConsumerImpactProps {
  listings: FoodListing[];
  orders: OrderRecord[];
  vipMembership: VipMembershipState;
  vipReceipts: VipSubscriptionReceipt[];
  onBack: () => void;
  onOpenVipHub: () => void;
}

export const ConsumerImpact: React.FC<ConsumerImpactProps> = ({
  listings,
  orders,
  vipMembership,
  vipReceipts,
  onBack,
  onOpenVipHub,
}) => {
  const personalDonation =
    vipReceipts.length > 0
      ? vipReceipts.reduce((sum, r) => sum + r.donationAmount, 0)
      : vipMembership.isActive
        ? calculateVipDonation(vipMembership.pricePaid)
        : 0;

  const totalSimulatedDonation = SIMULATED_COMMUNITY_VIP_DONATION + personalDonation;

  const communityKgSaved = listings.reduce(
    (sum, item) => sum + item.rescuedCount * (item.weightKg ?? 0.9),
    0
  );
  const personalKgSaved = orders
    .filter((o) => o.pickupStatus !== 'Cancelled')
    .reduce((sum, o) => {
      const matched = listings.find((l) => l.id === o.listingId);
      return sum + o.quantity * (matched?.weightKg ?? 0.9);
    }, 0);
  const totalKgSaved = communityKgSaved + personalKgSaved;

  const donationRatePct = Math.round(VIP_DONATION_RATE * 100);

  return (
    <div className="space-y-5 pt-3 pb-10 sm:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] px-3.5 text-xs font-semibold text-[#1A1A1A] transition-[transform,background-color] duration-150 ease-out hover:bg-[#EAE7E7] active:scale-[0.98] dark:border-[#2A2D2A] dark:bg-[#161816] dark:text-[#F5F5F5] dark:hover:bg-[#1E211E]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </button>
      </div>

      {/* Hero Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#06C167]/50 bg-gradient-to-r from-[#041A0F] via-[#08301B] to-[#041A0F] p-5 text-white shadow-[0_0_24px_rgba(6,193,103,0.16)] sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,193,103,0.22),transparent_60%)]"
        />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <VipLogo size="lg" />
            <div>
              <p className="text-xs font-semibold text-[#06C167]">
                TuGuTuGu Impact · {donationRatePct}% Pendapatan Langganan VIP
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                Dampak Penyelamatan &amp; Donasi Makanan
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#C5D1CA] sm:text-sm">
                Sebagian dari setiap pendapatan langganan TuGuTuGu VIP ({donationRatePct}%)
                disisihkan untuk mendukung penyaluran pangan layak santap melalui{' '}
                {POTENTIAL_IMPACT_PARTNER.roleLabel}.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenVipHub}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#06C167] px-4 font-display text-xs font-bold text-[#00210D] transition-[transform,background-color] duration-150 ease-out hover:bg-[#05b05d] active:scale-[0.98]"
          >
            <span>Lihat Paket VIP</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Core Metrics */}
      <section aria-label="Ringkasan Impact" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#006D37] dark:text-[#06C167]">
            <HeartHandshake className="h-4 w-4" />
            <span>Total Donasi VIP</span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#1A1A1A] tabular-nums sm:text-3xl dark:text-[#F5F5F5]">
            {formatRupiah(totalSimulatedDonation)}
          </p>
          <p className="mt-1.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
            Kontribusimu:{' '}
            <strong className="text-[#1A1A1A] tabular-nums dark:text-[#F5F5F5]">
              {formatRupiah(personalDonation)}
            </strong>{' '}
            · Komunitas TuGuTuGu:{' '}
            <span className="tabular-nums">{formatRupiah(SIMULATED_COMMUNITY_VIP_DONATION)}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5 dark:border-[#2A2D2A] dark:bg-[#161816]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#006D37] dark:text-[#06C167]">
            <Scale className="h-4 w-4" />
            <span>Jumlah Makanan Terselamatkan</span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#1A1A1A] tabular-nums sm:text-3xl dark:text-[#F5F5F5]">
            {totalKgSaved.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg
          </p>
          <p className="mt-1.5 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
            Kontribusimu:{' '}
            <strong className="text-[#1A1A1A] tabular-nums dark:text-[#F5F5F5]">
              {personalKgSaved.toFixed(1)} kg
            </strong>{' '}
            · Akumulasi surplus layak konsumsi di platform
          </p>
        </div>
      </section>

      {/* Our Impact Partner Card */}
      <section
        aria-label="Our Impact Partner"
        className="rounded-2xl border border-[#E5E5E5] bg-[#F6F6F6] p-5 dark:border-[#2A2D2A] dark:bg-[#161816]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <img
              src="/assets/aistudio/image_d844cf4f.png"
              alt={POTENTIAL_IMPACT_PARTNER.name}
              className="h-16 w-auto shrink-0 rounded-xl bg-[#0E5B60] px-3 py-2 shadow-xs sm:h-20"
            />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#06C167]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#006D37] dark:text-[#06C167]">
                <Leaf className="h-3 w-3" />
                {POTENTIAL_IMPACT_PARTNER.roleLabel}
              </span>
              <h2 className="mt-1.5 font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                {POTENTIAL_IMPACT_PARTNER.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6B6B6B] dark:text-[#A3A8A3]">
                {POTENTIAL_IMPACT_PARTNER.name} sebagai{' '}
                <strong>{POTENTIAL_IMPACT_PARTNER.roleLabel}</strong> menerima alokasi donasi
                sebesar {donationRatePct}% dari pendapatan kotor langganan TuGuTuGu VIP untuk
                membantu penyaluran pangan ke komunitas yang membutuhkan.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
