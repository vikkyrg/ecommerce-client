import React from 'react';

export default function ProductCardSkeleton() {
  return (
    <div className="relative rounded-2xl bg-white border border-[#e2e3e1] overflow-hidden flex flex-col justify-between shadow-2xs h-full">
      {/* Top Floating Placeholders: Discount Badge & Wishlist Button */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10 pointer-events-none">
        <div className="h-5 w-14 bg-neutral-200/90 rounded-md relative overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>
        <div className="w-8 h-8 rounded-full bg-neutral-200/90 relative overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>
      </div>

      {/* Product Image Square Placeholder */}
      <div className="relative w-full aspect-square p-3 sm:p-5 flex items-center justify-center bg-neutral-100/80 overflow-hidden border-b border-neutral-100">
        <div className="w-2/3 h-2/3 bg-neutral-200/70 rounded-xl relative overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>
      </div>

      {/* Product Details Section */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between bg-white min-w-0">
        <div className="space-y-2">
          {/* Metadata Row: Brand & Stock Status */}
          <div className="flex items-center gap-2">
            <div className="h-3 w-10 bg-neutral-200/80 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
            <div className="h-3 w-14 bg-emerald-100/80 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
          </div>

          {/* Product Title (2-line placeholder) */}
          <div className="space-y-1.5 min-h-[34px] sm:min-h-[38px]">
            <div className="h-3.5 sm:h-4 w-4/5 bg-neutral-200 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
            <div className="h-3 sm:h-3.5 w-1/2 bg-neutral-200/70 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
          </div>

          {/* Short Description */}
          <div className="h-2.5 w-3/4 bg-neutral-200/60 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          </div>
        </div>

        {/* Pricing & Customer Purchase Actions */}
        <div className="pt-2 sm:pt-3 mt-2 sm:mt-3 border-t border-neutral-100 flex flex-col justify-end">
          {/* Price & Taxes */}
          <div className="flex items-center gap-2">
            <div className="h-5 w-16 bg-neutral-200 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
            <div className="h-3.5 w-10 bg-neutral-200/60 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
          </div>
          <div className="h-2 w-16 bg-neutral-200/50 rounded mt-1.5 relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
          </div>

          {/* Action Buttons: Add & Buy */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-2.5">
            <div className="h-7 sm:h-8 bg-neutral-200/90 rounded-lg relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </div>
            <div className="h-7 sm:h-8 bg-neutral-800/80 rounded-lg relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
