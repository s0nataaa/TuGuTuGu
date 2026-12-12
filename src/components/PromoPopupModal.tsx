import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { FoodListing } from '../types/marketplace';
import { HERO_BANNER_IMAGE, MIDNIGHT_BANNER_IMAGE, formatRupiah } from '../data/mockMarketplace';
import { BrandLogo, PartnerBrand } from './BrandLogo';

interface PromoPopupModalProps {
  listings: FoodListing[];
  onClose: () => void;
  onSelectProduct: (listing: FoodListing) => void;
  onExplorePromo: () => void;
}

interface CarouselCardSpec {
  id: 'gopay' | 'shopeepay';
  brand: PartnerBrand;
  title: string;
  badgeText: string;
  headline: string;
  subtitle: string;
  heroImage: string;
  headerGradient: string;
  accentPillClass: string;
  ctaClass: string;
  ctaLabel: string;
  products: FoodListing[];
}

export const PromoPopupModal: React.FC<PromoPopupModalProps> = ({
  listings,
  onClose,
  onSelectProduct,
  onExplorePromo,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const cards = useMemo<CarouselCardSpec[]>(() => {
    const available = listings.filter((l) => l.stock > 0 && l.discountedPrice > 0);
    const pickProducts = (preferredIds: string[], excludeIds: string[] = []): FoodListing[] => {
      const picked: FoodListing[] = [];
      for (const id of preferredIds) {
        if (excludeIds.includes(id)) continue;
        const match = available.find((l) => l.id === id);
        if (match && !picked.some((p) => p.id === match.id)) {
          picked.push(match);
        }
        if (picked.length === 2) break;
      }
      if (picked.length < 2) {
        const remaining = available
          .filter((l) => !excludeIds.includes(l.id) && !picked.some((p) => p.id === l.id))
          .sort((a, b) => b.discountPercent - a.discountPercent);
        picked.push(...remaining.slice(0, 2 - picked.length));
      }
      return picked;
    };

    const gopayProducts = pickProducts(['bag-01', 'bag-19', 'bag-04']);
    const shopeePayProducts = pickProducts(
      ['bag-04', 'bag-17', 'bag-05'],
      gopayProducts.map((p) => p.id)
    );

    return [
      {
        id: 'gopay',
        brand: 'gopay',
        title: 'Promo GoPay',
        badgeText: 'Promo GoPay',
        headline: 'Bayar Pakai GoPay, Surplus Food Hemat s/d 90%!',
        subtitle:
          'Checkout instan tanpa antre pakai saldo GoPay. Khusus promo VIP, selisih diskon ditanggung mitra GoPay.',
        heroImage: HERO_BANNER_IMAGE,
        headerGradient: 'from-[#071D26]/90 via-[#082A36]/92 to-[#054032]/95',
        accentPillClass: 'bg-[#00AED6] text-white',
        ctaClass: 'bg-[#00AED6] text-white hover:bg-[#0099bd]',
        ctaLabel: 'Jelajahi Promo GoPay',
        products: gopayProducts,
      },
      {
        id: 'shopeepay',
        brand: 'shopeepay',
        title: 'Promo ShopeePay',
        badgeText: 'Promo ShopeePay',
        headline: 'Diskon Ekstra & Tebus Hemat via ShopeePay!',
        subtitle:
          'Selamatkan Surprise Bag favorit pakai ShopeePay dan nikmati potongan promo kolaborasi langsung di TuGuTuGu.',
        heroImage: MIDNIGHT_BANNER_IMAGE,
        headerGradient: 'from-[#230E0A]/90 via-[#38140C]/92 to-[#591F11]/95',
        accentPillClass: 'bg-[#EE4D2D] text-white',
        ctaClass: 'bg-[#EE4D2D] text-white hover:bg-[#d94122]',
        ctaLabel: 'Jelajahi Promo ShopeePay',
        products: shopeePayProducts,
      },
    ];
  }, [listings]);

  const goToSlide = (index: 0 | 1) => {
    setActiveIndex(index);
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({
      left: index * el.clientWidth,
      behavior: 'smooth',
    });
  };

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = el.scrollLeft >= el.clientWidth * 0.5 ? 1 : 0;
    if (nextIdx !== activeIndex) {
      setActiveIndex(nextIdx);
    }
  };

  return (
    <div
      className="animate-overlay-fade fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 pt-14 pb-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Carousel Promo GoPay dan ShopeePay"
    >
      {/* Strictly Mobile-Breakpoint Poster Container on all viewports (mobile & desktop web) */}
      <div
        className="animate-modal-pop relative w-full max-w-[336px]"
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

        {/* Horizontal Swipeable 2-Card Carousel */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => (
            <div
              key={card.id}
              className="w-full shrink-0 snap-center overflow-hidden rounded-3xl bg-white dark:border dark:border-[#2A2D2A] dark:bg-[#161816]"
            >
              <div className="max-h-[72dvh] overflow-y-auto">
                {/* Top Hero Poster */}
                <div className="relative overflow-hidden bg-[#0F1412] px-4 pt-4 pb-4 text-white">
                  <img
                    src={card.heroImage}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-b ${card.headerGradient}`} />

                  <div className="relative z-10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${card.accentPillClass}`}
                      >
                        <Sparkles className="h-3 w-3" />
                        {card.badgeText}
                      </span>
                      <span className="text-[10px] font-medium text-white/75">
                        Geser kartu →
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 pt-0.5">
                      <BrandLogo brand={card.brand} size="md" />
                      <h2 className="font-display text-base font-extrabold leading-tight tracking-tight text-white">
                        {card.headline}
                      </h2>
                    </div>

                    <p className="text-[11px] leading-relaxed text-white/85">{card.subtitle}</p>
                  </div>
                </div>

                {/* Direct Product Entry Section */}
                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                      <Tag className="h-3.5 w-3.5 text-[#006D37] dark:text-[#06C167]" />
                      Produk Pilihan {card.title}
                    </span>
                    <span className="text-[10px] font-semibold text-[#006D37] dark:text-[#06C167]">
                      Self-Pickup
                    </span>
                  </div>

                  <div className="space-y-2">
                    {card.products.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        className="group flex w-full items-center gap-2.5 rounded-2xl border border-[#E5E5E5] bg-[#F8F8F8] p-2.5 text-left transition-[transform,background-color,border-color] duration-150 ease-out hover:border-[#06C167] hover:bg-white active:scale-[0.99] dark:border-[#2A2D2A] dark:bg-[#1E211E] dark:hover:border-[#06C167] dark:hover:bg-[#272B27]"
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
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4C4546] dark:text-[#C8CDC8]">
                            <BrandLogo brand={card.brand} size="xs" className="h-3.5 w-3.5" />
                            <span>{card.title}</span>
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
                    ))}
                  </div>

                  {/* Primary CTA into TuGuTuGu Products */}
                  <button
                    type="button"
                    onClick={onExplorePromo}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 font-display text-xs font-bold shadow-sm transition-[transform,background-color] duration-150 ease-out active:scale-[0.98] ${card.ctaClass}`}
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Carousel Switcher Controls Below Cards */}
        <div className="mt-3 flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => goToSlide(0)}
            disabled={activeIndex === 0}
            aria-label="Kartu Promo GoPay"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white transition-opacity disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5 rounded-full bg-black/85 p-1">
            <button
              type="button"
              onClick={() => goToSlide(0)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                activeIndex === 0
                  ? 'bg-[#00AED6] text-white'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <BrandLogo brand="gopay" size="xs" className="h-3.5 w-3.5" />
              <span>GoPay</span>
            </button>
            <button
              type="button"
              onClick={() => goToSlide(1)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                activeIndex === 1
                  ? 'bg-[#EE4D2D] text-white'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <BrandLogo brand="shopeepay" size="xs" className="h-3.5 w-3.5" />
              <span>ShopeePay</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => goToSlide(1)}
            disabled={activeIndex === 1}
            aria-label="Kartu Promo ShopeePay"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white transition-opacity disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
