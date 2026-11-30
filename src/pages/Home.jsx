import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  ChevronRight
} from 'lucide-react';
import { fetchCategories, fetchProducts, fetchFeaturedProducts } from '../services/api';
import CategoryCard from '../components/home/CategoryCard';
import CategorySkeletonCard from '../components/home/CategorySkeletonCard';
import ProductCard from '../components/products/ProductCard';
import ProductCardSkeleton from '../components/products/ProductCardSkeleton';
import ExploreAllProducts from '../components/home/ExploreAllProducts';
import PromotionalBanner from '../components/home/PromotionalBanner';
import CustomerReviews from '../components/home/CustomerReviews';
import BackToTop from '../components/common/BackToTop';
import ScrollReveal from '../components/common/ScrollReveal';
import StaggerContainer from '../components/common/StaggerContainer';
import heroImage from '../assets/hero.png';
import mobileHeroImage from '../assets/mobile hero.png';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bestSellersLoading, setBestSellersLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, prodsData, featured] = await Promise.all([
          fetchCategories(),
          fetchProducts({ limit: 500 }),
          fetchFeaturedProducts()
        ]);
        const productList = Array.isArray(prodsData)
          ? prodsData
          : (prodsData?.products || []);
        const rawFeaturedList = Array.isArray(featured)
          ? featured
          : (featured?.products || []);
        // Only include products that strictly have isBestSeller === true
        const bestSellerList = rawFeaturedList.filter(p => p.isBestSeller === true);

        setCategories(Array.isArray(cats) ? cats : (cats?.categories || []));
        setAllProducts(productList);

        if (bestSellerList.length > 0) {
          // Products are confirmed to exist. Set confirmed products and trigger card loading state briefly
          setFeaturedProducts(bestSellerList);
          setBestSellersLoading(true);
          // Allow skeleton placeholders for confirmed products to show smoothly before final card reveal
          setTimeout(() => {
            setBestSellersLoading(false);
          }, 300);
        } else {
          setFeaturedProducts([]);
          setBestSellersLoading(false);
        }
      } catch (err) {
        setLoadError(err.message || 'Store data is currently unavailable.');
        console.error('Error loading home data:', err);
        setFeaturedProducts([]);
        setBestSellersLoading(false);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="bg-[#f9f9f7] min-h-screen overflow-x-hidden">
      
      {/* =========================================================================
          SECTION 1: HERO PROMOTIONAL BANNER SECTION
          Mobile-first responsive architecture:
          - Mobile: Stacked content with dedicated product image card or dark gradient container
          - Tablet/Desktop: Wide cinematic landscape with crisp text overlay
          ========================================================================= */}
      <section className="site-container pt-3 sm:pt-6 pb-4 sm:pb-6">
        <ScrollReveal direction="fade" duration={700}>
          <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md sm:shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-neutral-800 bg-[#0d0f12]">
            
            {/* Desktop / Tablet Background Image */}
            <div
              className="hidden md:block absolute inset-0 bg-cover bg-no-repeat bg-right"
              style={{
                backgroundImage: `url(${heroImage})`
              }}
            >
              {/* Desktop readability gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/75 to-transparent pointer-events-none" />
            </div>

            {/* Mobile Hero Content Layout (< 768px): Vertical banner with text overlay in upper area */}
            <div
              className="md:hidden relative w-full flex flex-col justify-between overflow-hidden bg-cover bg-bottom bg-no-repeat rounded-2xl"
              style={{
                backgroundImage: `url(${mobileHeroImage})`,
                minHeight: '520px',
                aspectRatio: '1086 / 1448'
              }}
            >
              {/* Subtle gradient in top area for crystal clear text readability over upper dark marble */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/45 to-transparent pointer-events-none" />

              {/* Upper Text Content Section */}
              <div className="relative z-10 p-5 xs:p-6 text-white space-y-3 pt-6 xs:pt-7">
                <span className="inline-flex items-center gap-1.5 bg-[#171717]/90 text-[#ffdf9c] border border-neutral-700/80 px-3 py-1 rounded-full font-['Inter'] text-[10px] font-bold tracking-widest uppercase shadow-xs backdrop-blur-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ffdf9c] animate-pulse" />
                  PREMIUM STONE CARE PRODUCTS
                </span>

                <h1 className="font-['Manrope'] font-bold text-[22px] xs:text-2xl text-white tracking-tight leading-[1.2]">
                  Premium Stone Care &amp; Surface Solutions
                </h1>

                <p className="font-['Inter'] text-xs text-neutral-300 leading-relaxed max-w-sm">
                  Explore premium marble and granite polishing materials, adhesives, sealers, cleaners and professional tools from trusted brands.
                </p>

                <div className="flex flex-col xs:flex-row gap-2.5 pt-1.5">
                  <a
                    href="#all-products-section"
                    className="w-full xs:w-auto text-center bg-black hover:bg-neutral-900 text-[#ffdf9c] border border-neutral-700 font-['Inter'] font-semibold text-xs px-5 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 shadow-sm active:scale-98"
                  >
                    <span>Shop All Products</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href="#shop-by-category-section"
                    className="w-full xs:w-auto text-center bg-white/10 hover:bg-white/20 text-white border border-white/20 font-['Inter'] font-medium text-xs px-4 py-2.5 rounded-xl backdrop-blur-xs transition-colors"
                  >
                    Explore Categories
                  </a>
                </div>
              </div>

              {/* Spacer so bottom product arrangement is completely clear and unoccluded */}
              <div className="relative z-10 p-3 flex justify-end">
                <span className="text-[10px] font-mono font-semibold text-neutral-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
                  Official Direct Store
                </span>
              </div>
            </div>

            {/* Tablet & Desktop Content Overlay (>= 768px) */}
            <div className="hidden md:flex relative z-10 w-full p-8 lg:p-14 min-h-[440px] lg:min-h-[500px] items-center">
              <div className="max-w-lg lg:max-w-[540px] flex flex-col justify-center space-y-4 lg:space-y-5">
                
                {/* Badge */}
                <ScrollReveal direction="up" delay={100} duration={600} distance={15}>
                  <span className="inline-flex items-center gap-1.5 bg-[#171717]/90 text-[#ffdf9c] border border-neutral-700/80 px-3.5 py-1.5 rounded-full font-['Inter'] text-[11px] font-bold tracking-widest uppercase shadow-xs backdrop-blur-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ffdf9c] animate-pulse" />
                    PREMIUM STONE CARE PRODUCTS
                  </span>
                </ScrollReveal>

                {/* Heading */}
                <ScrollReveal direction="up" delay={200} duration={600} distance={20}>
                  <h1 className="font-['Manrope'] font-bold text-3xl lg:text-[44px] text-white tracking-tight leading-[1.14]">
                    Premium Stone Care &amp; Surface Solutions
                  </h1>
                </ScrollReveal>

                {/* Description */}
                <ScrollReveal direction="up" delay={300} duration={600} distance={20}>
                  <p className="font-['Inter'] text-sm sm:text-base text-neutral-300 leading-relaxed max-w-lg">
                    Explore premium marble and granite polishing materials, adhesives, sealers, cleaners and professional tools from trusted brands.
                  </p>
                </ScrollReveal>

                {/* CTA Buttons */}
                <ScrollReveal direction="up" delay={400} duration={600} distance={20}>
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                    <a
                      href="#all-products-section"
                      className="bg-black hover:bg-neutral-900 text-[#ffdf9c] border border-neutral-700 hover:border-[#ffdf9c]/50 font-['Inter'] font-semibold text-xs sm:text-sm px-6 py-3.5 rounded-xl inline-flex items-center gap-2 shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
                    >
                      <span>Shop All Products</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    <a
                      href="#shop-by-category-section"
                      className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-['Inter'] font-medium text-xs sm:text-sm px-5 py-3.5 rounded-xl backdrop-blur-xs transition-colors"
                    >
                      Explore Categories
                    </a>
                  </div>
                </ScrollReveal>

              </div>
            </div>

          </div>
        </ScrollReveal>
      </section>

      {/* CUSTOMER TRUST BENEFITS BAR */}
      <section className="site-container pb-6 sm:pb-12">
        <ScrollReveal direction="up" delay={150} duration={600} distance={20}>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#e2e3e1] shadow-2xs">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              
              <div className="flex items-center gap-2.5 sm:gap-3 p-1">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center flex-shrink-0 text-emerald-700">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-['Manrope'] font-bold text-xs sm:text-sm text-black leading-tight truncate">
                    Genuine Products
                  </span>
                  <span className="text-[10px] text-neutral-500 block leading-tight mt-0.5 truncate">
                    100% Authentic
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 p-1">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center flex-shrink-0 text-neutral-800">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-['Manrope'] font-bold text-xs sm:text-sm text-black leading-tight truncate">
                    Secure Payments
                  </span>
                  <span className="text-[10px] text-neutral-500 block leading-tight mt-0.5 truncate">
                    UPI, Cards &amp; NetBanking
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 p-1">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center flex-shrink-0 text-neutral-800">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-['Manrope'] font-bold text-xs sm:text-sm text-black leading-tight truncate">
                    Express Shipping
                  </span>
                  <span className="text-[10px] text-neutral-500 block leading-tight mt-0.5 truncate">
                    Pan-India Delivery
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 p-1">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0 text-amber-700">
                  <Headphones className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-['Manrope'] font-bold text-xs sm:text-sm text-black leading-tight truncate">
                    Support
                  </span>
                  <span className="text-[10px] text-neutral-500 block leading-tight mt-0.5 truncate">
                    Expert Guidance
                  </span>
                </div>
              </div>

            </div>
          </div>
        </ScrollReveal>
      </section>

      {loadError && (
        <div className="site-container py-3">
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            Store data could not be loaded: {loadError}
          </p>
        </div>
      )}

      {/* =========================================================================
          SECTION 2: SHOP BY CATEGORY
          ========================================================================= */}
      <section id="shop-by-category-section" className="py-6 sm:py-12">
        <div className="site-container">
          <ScrollReveal direction="up" duration={600} distance={20}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-2 sm:gap-3">
              <div>
                <span className="font-['Inter'] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-700 block mb-1">
                  Store Catalog
                </span>
                <h2 className="font-['Manrope'] font-bold text-xl sm:text-3xl lg:text-4xl text-black tracking-tight">
                  Shop by Category
                </h2>
                <p className="font-['Inter'] text-xs sm:text-sm text-neutral-600 mt-1 max-w-lg">
                  Specialized materials, diamond tools, and chemicals tailored for stone surface care.
                </p>
              </div>
              <Link
                to="/products"
                className="text-xs font-semibold text-black hover:text-amber-700 inline-flex items-center gap-1 uppercase tracking-wider font-['Inter'] transition-colors group self-start sm:self-auto pt-1 sm:pt-0"
              >
                <span>View All Categories</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Category Grid: Responsive 2-col on small mobile, 3-col on desktop (6 items total) */}
          <div className="max-w-4xl mx-auto">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-6 md:gap-8 justify-center items-start">
                {[0, 1, 2, 3, 4, 5].map(idx => (
                  <CategorySkeletonCard key={idx} keyIndex={idx} />
                ))}
              </div>
            ) : (
              <StaggerContainer
                staggerDelay={50}
                className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-6 md:gap-8 justify-center items-start"
              >
                {categories.slice(0, 6).map(cat => (
                  <CategoryCard key={cat.id || cat.slug || cat._id} category={cat} />
                ))}
              </StaggerContainer>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: CUSTOMER BEST SELLERS
          Render ONLY when Best Seller products are confirmed to exist.
          Never display initial skeleton cards, section heading, or container
          when 0 eligible products exist.
          ========================================================================= */}
      {featuredProducts.length > 0 && (
        <section className="py-8 sm:py-16 bg-[#ffffff] border-y border-[#e2e3e1]">
          <div className="site-container">
            <ScrollReveal direction="up" duration={600} distance={20}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 sm:mb-8 gap-2 sm:gap-3">
                <div>
                  <span className="font-['Inter'] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-700 block mb-1">
                    Highest Rated &amp; Frequently Bought
                  </span>
                  <h2 className="font-['Manrope'] font-bold text-xl sm:text-3xl lg:text-4xl text-black tracking-tight">
                    Customer Best Sellers
                  </h2>
                  <p className="font-['Inter'] text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
                    Popular products customers choose for stone care, polishing and installation.
                  </p>
                </div>
                <Link
                  to="/products"
                  className="text-xs font-semibold text-black hover:text-amber-700 inline-flex items-center gap-1 uppercase tracking-wider font-['Inter'] transition-colors group self-start sm:self-auto"
                >
                  <span>View All Products</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </ScrollReveal>

            {/* Product Cards Grid: Show skeletons only for confirmed products while data/images finalize, otherwise render actual cards */}
            {bestSellersLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {featuredProducts.slice(0, 8).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : (
              <StaggerContainer
                staggerDelay={70}
                className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
              >
                {featuredProducts.slice(0, 8).map(product => (
                  <ProductCard key={product.id || product._id} product={product} />
                ))}
              </StaggerContainer>
            )}

            <ScrollReveal direction="up" delay={200} duration={600} distance={15}>
              <div className="mt-8 sm:mt-10 text-center">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-[#ffdf9c] font-['Inter'] font-semibold text-xs sm:text-sm px-6 py-3 sm:py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
                >
                  <span>Explore Complete Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION 4: TWO PROMOTIONAL CATEGORY CARDS
          ========================================================================= */}
      <section className="py-8 sm:py-16">
        <div className="site-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Banner 1: Stone Polishing Solutions */}
            <ScrollReveal direction="left" duration={650} distance={25}>
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1c1c1c] via-[#141414] to-black text-white p-6 sm:p-9 flex flex-col justify-between min-h-[240px] sm:min-h-[260px] border border-neutral-800 shadow-md group hover:border-neutral-700 transition-colors">
                <div className="relative z-10 max-w-md">
                  <span className="inline-block bg-[#ffdf9c]/15 text-[#ffdf9c] border border-[#ffdf9c]/30 text-[10px] font-bold font-['Inter'] px-2.5 py-1 rounded-full uppercase tracking-wider mb-2.5">
                    Mirror Shine Restoration
                  </span>
                  <h3 className="font-['Manrope'] font-bold text-lg sm:text-2xl text-white tracking-tight leading-snug">
                    Marble &amp; Granite Care Solutions
                  </h3>
                  <p className="font-['Inter'] text-xs sm:text-sm text-neutral-300 mt-2 leading-relaxed">
                    Restore natural gloss, remove stubborn stains, and protect granite countertops and marble floors with authentic Tenax, Akemi, and Surie crystal shines.
                  </p>
                </div>
                <div className="relative z-10 pt-5 sm:pt-6">
                  <Link
                    to="/products?category=Marble+and+Granite+Polishing+Materials"
                    className="inline-flex items-center gap-2 bg-[#ffdf9c] text-black hover:bg-amber-400 font-semibold font-['Inter'] text-xs uppercase tracking-wider px-5 py-2.5 sm:py-3 rounded-xl shadow-xs transition-colors"
                  >
                    <span>Shop Stone Care</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            {/* Banner 2: Tile Adhesives & Grouts */}
            <ScrollReveal direction="right" duration={650} distance={25}>
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#2a1e06] via-[#1c1404] to-[#120d02] text-white p-6 sm:p-9 flex flex-col justify-between min-h-[240px] sm:min-h-[260px] border border-amber-900/60 shadow-md group hover:border-amber-800 transition-colors">
                <div className="relative z-10 max-w-md">
                  <span className="inline-block bg-white/10 text-amber-200 border border-amber-400/30 text-[10px] font-bold font-['Inter'] px-2.5 py-1 rounded-full uppercase tracking-wider mb-2.5">
                    Durable Surface Bonding
                  </span>
                  <h3 className="font-['Manrope'] font-bold text-lg sm:text-2xl text-white tracking-tight leading-snug">
                    Tile Adhesives &amp; Epoxy Grouts
                  </h3>
                  <p className="font-['Inter'] text-xs sm:text-sm text-amber-200/90 mt-2 leading-relaxed">
                    Waterproof Kerakoll Bioflex adhesives, high-strength Mapei mortars, and stain-resistant MYK Laticrete epoxy grouts for home and project renovations.
                  </p>
                </div>
                <div className="relative z-10 pt-5 sm:pt-6">
                  <Link
                    to="/products?category=Tile+Adhesives+and+Epoxy+Grouts"
                    className="inline-flex items-center gap-2 bg-white text-black hover:bg-neutral-100 font-semibold font-['Inter'] text-xs uppercase tracking-wider px-5 py-2.5 sm:py-3 rounded-xl shadow-xs transition-colors"
                  >
                    <span>Shop Adhesives</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: EXPLORE ALL PRODUCTS (ON HOMEPAGE)
          ========================================================================= */}
      <ExploreAllProducts products={allProducts} categories={categories} loading={loading} />

      {/* =========================================================================
          SECTION 6: NEW PROMOTIONAL BANNER (BEFORE CUSTOMER REVIEWS)
          ========================================================================= */}
      <PromotionalBanner />

      {/* =========================================================================
          SECTION 7: CUSTOMER REVIEWS & RATINGS (BEFORE FOOTER)
          ========================================================================= */}
      <CustomerReviews />

      {/* Floating Back to Top Button */}
      <BackToTop />

    </div>
  );
}
