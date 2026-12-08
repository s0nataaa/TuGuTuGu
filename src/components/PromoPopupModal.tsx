import React, { useEffect, useMemo } from 'react';
import { ArrowRight, ChevronRight, Sparkles, Tag, X } from 'lucide-react';
import { FoodListing } from '../types/marketplace';
import { HERO_BANNER_IMAGE, formatRupiah } from '../data/mockMarketplace';
import { BrandLogo, PartnerBrand } from './BrandLogo';

interface PromoPopupModalProps {
  listings: FoodListing[];
  onClose: () => void;
  onSelectProduct: (listing: FoodListing) => void;
  onExplorePromo: () => void;
}

export const PromoPopupModal: React.FC<PromoPopupModalProps> = ({
  listings,
  onClose,
  onSelectProduct,
  onExplorePromo,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const featuredProducts = useMemo(() => {
    const available = listings.filter((l) => l.stock > 0 && l.discountedPrice > 0);
    const preferredIds = ['bag-04', 'bag-01', 'bag-17', 'bag-19'];
    const picked: FoodListing[] = [];

    for (const id of preferredIds) {
      const match = available.find((l) => l.id === id);
      if (match && !picked.some((p) => p.id === match.id)) {
        picked.push(match);
      }
      if (picked.length === 2) break;
    }

    if (picked.length < 2) {
      const remaining = available
        .filter((l) => !picked.some((p) => p.id === l.id))
        .sort((a, b) => b.discountPercent - a.discountPercent);
      picked.push(...remaining.slice(0, 2 - picked.length));
    }

    return picked;
  }, [listings]);

  const partnerTags: {
    brand: PartnerBrand;
    label: string;
    textClass: string;
    bgClass: string;
  }[] = [
    {
      brand: 'gopay',
      label: 'Promo GoPay',
      textClass: 'text-[#007B9B] dark:text-[#38BDF8]',
      bgClass: 'bg-[#00AED6]/10 dark:bg-[#00AED6]/20',
    },
    {
      brand: 'shopee',
      label: 'Promo Shopee',
      textClass: 'text-[#D6391C] dark:text-[#FF8A70]',
      bgClass: 'bg-[#EE4D2D]/10 dark:bg-[#EE4D2D]/20',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 pt-14 pb-6 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Promo Kolaborasi GoPay dan Shopee"
    >
      {/* Strictly Mobile-Breakpoint Poster Container on all viewports (mobile & desktop web) */}
      <div
        className="relative w-full max-w-[336px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Prominent Circular Close "X" Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup iklan promo"
          className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/85 bg-black/85 text-white shadow-lg transition-transform hover:scale-105 hover:bg-black active:scale-95"
        >
          <X className="h-4 w-4 stroke-[2.5]" />
        </button>

        {/* Mobile Ad Card */}
        <div className="max-h-[78dvh] overflow-y-auto rounded-3xl bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] dark:border dark:border-[#2A2D2A] dark:bg-[#161816]">
          {/* Top Hero Poster */}
          <div className="relative overflow-hidden bg-[#0A2215] px-4 pt-4 pb-4 text-white">
            <img
              src={HERO_BANNER_IMAGE}
              alt="TuGuTuGu Ecosystem Promo"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#071A10]/85 via-[#0B2E1B]/88 to-[#064A27]/95" />

            <div className="relative z-10 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#06C167] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#00210D] uppercase">
                <Sparkles className="h-3 w-3" />
                TuGuTuGu Special Collab
              </div>

              <h2 className="font-display text-lg font-extrabold leading-tight tracking-tight text-white">
                Kolaborasi GoPay &amp; Shopee: Hemat s/d 90%!
              </h2>

              <p className="text-[11px] leading-relaxed text-white/85">
                Selamatkan surplus food pilihan dan bayar instan pakai GoPay atau ShopeePay
                langsung lewat TuGuTuGu.
              </p>

              {/* Partner Badges with Official Logos (GoPay + Shopee only) */}
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 backdrop-blur-xs">
                  <BrandLogo brand="gopay" size="md" />
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-white">GoPay</p>
                    <p className="truncate text-[9px] text-white/75">Instant Checkout</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 backdrop-blur-xs">
                  <BrandLogo brand="shopee" size="md" />
                  <div className="min-w-0">
                    <p className="font-display text-xs font-bold text-white">Shopee</p>
                    <p className="truncate text-[9px] text-white/75">ShopeePay Promo</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Product Entry Section */}
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                <Tag className="h-3.5 w-3.5 text-[#006D37] dark:text-[#06C167]" />
                Produk Pilihan Promo Hari Ini
              </span>
              <span className="text-[10px] font-semibold text-[#006D37] dark:text-[#06C167]">
                Self-Pickup
              </span>
            </div>

            <div className="space-y-2">
              {featuredProducts.map((item, idx) => {
                const partner = partnerTags[idx % partnerTags.length];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="group flex w-full items-center gap-2.5 rounded-2xl border border-[#E5E5E5] bg-[#F8F8F8] p-2.5 text-left transition-all hover:border-[#06C167] hover:bg-white active:scale-[0.99] dark:border-[#2A2D2A] dark:bg-[#1E211E] dark:hover:border-[#06C167]"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#EAE7E7] dark:bg-[#2A2D2A]">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute top-1 left-1 rounded-md bg-black/80 px-1 py-0.5 font-display text-[9px] font-bold text-[#06C167] tabular-nums">
                        -{item.discountPercent}%
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold ${partner.bgClass} ${partner.textClass}`}
                      >
                        <BrandLogo brand={partner.brand} size="xs" className="h-3.5 w-3.5" />
                        {partner.label}
                      </span>

                      <p className="mt-0.5 truncate font-display text-xs font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                        {item.title}
                      </p>
                      <p className="truncate text-[10px] text-[#6B6B6B] dark:text-[#A3A8A3]">
                        {item.merchantName} · {item.neighborhood}
                      </p>

                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="font-display text-xs font-bold text-[#006D37] tabular-nums dark:text-[#06C167]">
                          {formatRupiah(item.discountedPrice)}
                        </span>
                        <span className="text-[10px] text-[#6B6B6B] line-through tabular-nums dark:text-[#8E948E]">
                          {formatRupiah(item.originalPrice)}
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-[#6B6B6B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#006D37] dark:text-[#A3A8A3] dark:group-hover:text-[#06C167]" />
                  </button>
                );
              })}
            </div>

            {/* Primary CTA into TuGuTuGu Products */}
            <button
              type="button"
              onClick={onExplorePromo}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#06C167] px-4 font-display text-xs font-bold text-[#00210D] shadow-sm transition-colors hover:bg-[#05b05d]"
            >
              <span>Lihat Semua Produk Promo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
