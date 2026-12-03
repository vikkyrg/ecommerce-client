import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  Search,
  ArrowUpDown
} from 'lucide-react';
import { fetchProducts, fetchProductsByCategory, fetchCategoryFilters, fetchCategories, fetchBrands } from '../services/api';
import ProductCard from '../components/products/ProductCard';
import ProductGridSkeleton from '../components/products/ProductGridSkeleton';
import StaggerContainer from '../components/common/StaggerContainer';
import ScrollReveal from '../components/common/ScrollReveal';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const routeParams = useParams();
  const [products, setProducts] = useState([]);
  const [dynamicFilters, setDynamicFilters] = useState({ brands: [], attributes: [] });
  const [selectedVariantFilters, setSelectedVariantFilters] = useState({});
  const [openFilterDropdown, setOpenFilterDropdown] = useState(null);
  const [categoriesList, setCategoriesList] = useState([]);
  const [brandsList, setBrandsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Filter states initialized from URL params (search params or /categories/:slug route)
  const categoryParam = searchParams.get('category') || routeParams.slug || 'All Categories';
  const subcategoryParam = searchParams.get('subcategory') || '';
  const brandParam = searchParams.get('brand') || 'All Brands';
  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'featured';
  const inStockParam = searchParams.get('inStock') === 'true';

  // Load Categories & Brands dynamically from API
  useEffect(() => {
    fetchCategories()
      .then(data => {
        if (Array.isArray(data)) setCategoriesList(data);
      })
      .catch(e => setLoadError(e.message || 'Failed to load categories'));

    fetchBrands()
      .then(data => {
        if (Array.isArray(data)) setBrandsList(data);
      })
      .catch(e => console.warn('Failed to load brands list:', e.message));
  }, []);

  // Find active category object if any
  const activeCategoryObj = useMemo(() => {
    if (!categoryParam || categoryParam === 'All Categories' || categoryParam === 'All Products' || categoryParam === 'All') {
      return null;
    }
    const cleanParam = categoryParam.toLowerCase().trim();
    return categoriesList.find(c => {
      const slug = (c.slug || '').toLowerCase().trim();
      const name = (c.name || '').toLowerCase().trim();
      const id = (c._id || c.id || '').toString();
      return (
        cleanParam === slug ||
        cleanParam === name ||
        cleanParam === id ||
        cleanParam.replace(/-/g, ' ') === name ||
        slug.replace(/-/g, ' ') === cleanParam
      );
    }) || null;
  }, [categoryParam, categoriesList]);

  // Display title for current category
  const categoryDisplayName = useMemo(() => {
    if (!categoryParam || categoryParam === 'All Categories' || categoryParam === 'All Products' || categoryParam === 'All') {
      return 'All Categories';
    }
    return activeCategoryObj ? activeCategoryObj.name : categoryParam;
  }, [categoryParam, activeCategoryObj]);

  const categories = useMemo(() => {
    return [
      { name: 'All Categories', slug: 'All Categories' },
      ...categoriesList.map(c => ({
        name: c.name,
        slug: c.slug || c.name
      }))
    ];
  }, [categoriesList]);

  // Resolve brands dynamically (from brand API or current products fallback)
  const brands = useMemo(() => {
    const list = new Set();
    brandsList.forEach(b => { if (b.name) list.add(b.name); });
    products.forEach(p => { if (p.brand) list.add(p.brand); });
    return ['All Brands', ...Array.from(list).sort()];
  }, [brandsList, products]);

  // Load products based on query params
  useEffect(() => {
    let isCancelled = false;

    const loadProducts = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const params = { limit: 500 };
        const isAllSelected = !categoryParam || categoryParam === 'All Categories' || categoryParam === 'All Products' || categoryParam === 'All';
        
        const selectedCategory = !isAllSelected
          ? activeCategoryObj?.slug || categoryParam
          : null;
        if (brandParam && brandParam !== 'All Brands') params.brand = brandParam;
        if (searchParam) params.search = searchParam;
        if (sortParam) params.sort = sortParam;
        if (inStockParam) params.inStock = 'true';
        const activeVariantEntries = Object.entries(selectedVariantFilters).filter(([, vals]) => Array.isArray(vals) && vals.length > 0);
        if (activeVariantEntries.length > 0) {
          params.variantFilters = JSON.stringify(Object.fromEntries(activeVariantEntries));
        }

        const data = selectedCategory
          ? await fetchProductsByCategory(selectedCategory, params)
          : await fetchProducts(params);
        if (!isCancelled) {
          setProducts(data.products || []);
        }
      } catch (err) {
        if (!isCancelled) {
          setLoadError(err.message || 'Failed to load products');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isCancelled = true;
    };
  }, [categoryParam, activeCategoryObj?.slug, brandParam, searchParam, sortParam, inStockParam, selectedVariantFilters]);

  // Load dynamic category filters from MongoDB product variants
  useEffect(() => {
    let isCancelled = false;
    setSelectedVariantFilters({});
    setOpenFilterDropdown(null);

    const isAllSelected = !categoryParam || categoryParam === 'All Categories' || categoryParam === 'All Products' || categoryParam === 'All';
    const selectedCategory = !isAllSelected ? (activeCategoryObj?.slug || categoryParam) : '';

    fetchCategoryFilters(selectedCategory)
      .then(data => {
        if (!isCancelled && data) {
          setDynamicFilters({
            brands: Array.isArray(data.brands) ? data.brands : [],
            attributes: Array.isArray(data.attributes) ? data.attributes : []
          });
        }
      })
      .catch(() => {
        if (!isCancelled) setDynamicFilters({ brands: [], attributes: [] });
      });

    return () => {
      isCancelled = true;
    };
  }, [categoryParam, activeCategoryObj?.slug]);

  const updateFilters = newParams => {
    const current = Object.fromEntries(searchParams.entries());
    const merged = { ...current, ...newParams };
    Object.keys(merged).forEach(k => {
      if (!merged[k] || merged[k] === 'All Categories' || merged[k] === 'All Brands' || merged[k] === 'false') {
        delete merged[k];
      }
    });
    setSearchParams(merged);
  };

  const handleResetFilters = () => {
    setSearchParams({});
    setIsMobileFilterOpen(false);
  };

  const activeFiltersCount =
    (categoryParam !== 'All Categories' ? 1 : 0) +
    (brandParam !== 'All Brands' ? 1 : 0) +
    (searchParam ? 1 : 0) +
    (inStockParam ? 1 : 0);

  return (
    <div className="bg-white min-h-screen py-4 sm:py-8">
      <div className="site-container">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-neutral-500 font-['Inter'] mb-4 select-none flex-wrap">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
          <Link to="/products" className="hover:text-black transition-colors">
            Catalog
          </Link>
          {categoryDisplayName !== 'All Categories' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
              <span className="text-black font-semibold truncate max-w-[200px]">
                {categoryDisplayName}
              </span>
            </>
          )}
        </nav>

        {/* Catalog Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 sm:pb-6 mb-4 sm:mb-6 border-b border-neutral-200 gap-3">
          <div>
            <h1 className="font-['Manrope'] font-bold text-xl sm:text-2xl lg:text-3xl text-black tracking-tight">
              {categoryDisplayName !== 'All Categories' ? categoryDisplayName : 'All Stone Care Products'}
            </h1>
            <p className="font-['Inter'] text-xs sm:text-sm text-neutral-500 mt-1">
              Showing {products.length} verified products available for direct online purchase.
            </p>
          </div>

          {loadError && (
            <div role="alert" className="mb-4 p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-sm">
              {loadError}
            </div>
          )}

          {/* Mobile Filter Toggle & Sort Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            {/* Mobile Filter Trigger Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold text-black shadow-2xs hover:border-black transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 bg-black text-[#ffdf9c] rounded-full text-[10px] flex items-center justify-center font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Sort Select */}
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sortParam}
                onChange={e => updateFilters({ sort: e.target.value })}
                className="w-full sm:w-auto px-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-xs font-semibold text-neutral-800 focus:outline-none focus:border-black cursor-pointer shadow-2xs pr-8"
              >
                <option value="featured">Featured / Best Sellers</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Pills Bar */}
        {activeFiltersCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-4 pb-3 border-b border-neutral-200 text-xs">
            <span className="text-neutral-500 font-medium">Active:</span>
            {categoryDisplayName !== 'All Categories' && (
              <span className="inline-flex items-center gap-1.5 bg-neutral-200/80 px-2.5 py-1 rounded-full font-medium text-neutral-800 text-[11px]">
                {categoryDisplayName}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-black"
                  onClick={() => updateFilters({ category: 'All Categories' })}
                />
              </span>
            )}
            {brandParam !== 'All Brands' && (
              <span className="inline-flex items-center gap-1.5 bg-neutral-200/80 px-2.5 py-1 rounded-full font-medium text-neutral-800 text-[11px]">
                {brandParam}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-black"
                  onClick={() => updateFilters({ brand: 'All Brands' })}
                />
              </span>
            )}
            {inStockParam && (
              <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-medium text-[11px]">
                In Stock Only
                <X
                  className="w-3 h-3 cursor-pointer hover:text-black"
                  onClick={() => updateFilters({ inStock: 'false' })}
                />
              </span>
            )}
            {Object.entries(selectedVariantFilters).flatMap(([attrName, vals]) =>
              (vals || []).map(val => (
                <span
                  key={`${attrName}-${val}`}
                  className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-[#16803C] px-2.5 py-1 rounded-full font-medium text-[11px]"
                >
                  {attrName}: {val}
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-black"
                    onClick={() =>
                      setSelectedVariantFilters(prev => {
                        const nextVals = (prev[attrName] || []).filter(v => v !== val);
                        const next = { ...prev };
                        if (nextVals.length > 0) next[attrName] = nextVals;
                        else delete next[attrName];
                        return next;
                      })
                    }
                  />
                </span>
              ))
            )}
            <button
              onClick={() => {
                setSelectedVariantFilters({});
                handleResetFilters();
              }}
              className="text-xs text-rose-600 hover:underline font-semibold ml-auto cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Dynamic Variant Filter Bar (HomeRun-style horizontal dropdowns) */}
        {(dynamicFilters.brands.length > 0 || dynamicFilters.attributes.length > 0) && (
          <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-semibold text-neutral-500 flex-shrink-0 mr-1">Filter:</span>

            {/* Dynamic Brand Dropdown */}
            {dynamicFilters.brands.length > 0 && (() => {
              const selectedBrands = brandParam && brandParam !== 'All Brands'
                ? brandParam.split(',').map(b => b.trim()).filter(Boolean)
                : [];
              const isBrandOpen = openFilterDropdown === '__brand__';
              return (
                <div className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setOpenFilterDropdown(isBrandOpen ? null : '__brand__')}
                    className={`px-3.5 py-2 rounded-xl border text-xs sm:text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      selectedBrands.length > 0
                        ? 'bg-emerald-50 border-[#16803C] text-[#16803C] font-semibold'
                        : 'bg-white border-neutral-200 text-[#171717] hover:border-neutral-300'
                    }`}
                  >
                    <span>Brand</span>
                    {selectedBrands.length > 0 && (
                      <span className="bg-[#16803C] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                        {selectedBrands.length}
                      </span>
                    )}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isBrandOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isBrandOpen && (
                    <div className="absolute left-0 mt-1.5 w-52 bg-white border border-neutral-200 rounded-xl shadow-lg p-2 z-30 max-h-60 overflow-y-auto space-y-1">
                      {dynamicFilters.brands.map(b => {
                        const checked = selectedBrands.includes(b);
                        return (
                          <label
                            key={b}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-neutral-50 text-xs text-[#171717] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {
                                const nextBrands = checked
                                  ? selectedBrands.filter(item => item !== b)
                                  : [...selectedBrands, b];
                                updateFilters({ brand: nextBrands.length > 0 ? nextBrands.join(',') : 'All Brands' });
                              }}
                              className="rounded border-neutral-300 text-[#16803C] focus:ring-[#16803C]"
                            />
                            <span className="truncate">{b}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {dynamicFilters.attributes.map(attr => {
              const selectedVals = selectedVariantFilters[attr.name] || [];
              const isOpen = openFilterDropdown === attr.key;
              return (
                <div key={attr.key} className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setOpenFilterDropdown(isOpen ? null : attr.key)}
                    className={`px-3.5 py-2 rounded-xl border text-xs sm:text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                      selectedVals.length > 0
                        ? 'bg-emerald-50 border-[#16803C] text-[#16803C] font-semibold'
                        : 'bg-white border-neutral-200 text-[#171717] hover:border-neutral-300'
                    }`}
                  >
                    <span>{attr.name}</span>
                    {selectedVals.length > 0 && (
                      <span className="bg-[#16803C] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                        {selectedVals.length}
                      </span>
                    )}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 mt-1.5 w-52 bg-white border border-neutral-200 rounded-xl shadow-lg p-2 z-30 max-h-60 overflow-y-auto space-y-1">
                      {attr.values.map(val => {
                        const checked = selectedVals.includes(val);
                        return (
                          <label
                            key={val}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-neutral-50 text-xs text-[#171717] cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setSelectedVariantFilters(prev => {
                                  const current = prev[attr.name] || [];
                                  const nextVals = checked
                                    ? current.filter(v => v !== val)
                                    : [...current, val];
                                  const next = { ...prev };
                                  if (nextVals.length > 0) next[attr.name] = nextVals;
                                  else delete next[attr.name];
                                  return next;
                                })
                              }
                              className="rounded border-neutral-300 text-[#16803C] focus:ring-[#16803C]"
                            />
                            <span className="truncate">{val}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {Object.keys(selectedVariantFilters).length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedVariantFilters({})}
                className="text-xs text-rose-600 hover:underline font-semibold px-2 flex-shrink-0 cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>
        )}

        {/* Main Product Grid (full width) */}
        <main className="w-full">
            {loading ? (
              <ProductGridSkeleton count={8} />
            ) : loadError ? (
              <div className="bg-white rounded-2xl border border-red-200 p-10 sm:p-14 text-center space-y-3">
                <h3 className="font-['Manrope'] font-bold text-lg text-black">Unable to Load Products</h3>
                <p className="text-xs text-neutral-600 max-w-sm mx-auto">{loadError}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-3 inline-flex items-center gap-2 bg-black text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer hover:bg-neutral-800 transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e2e3e1] p-10 sm:p-14 text-center space-y-3">
                <h3 className="font-['Manrope'] font-bold text-lg text-black">No Products Found</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Try adjusting your selected filters or clearing the search keyword.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="mt-3 inline-flex items-center gap-2 bg-black text-[#ffdf9c] text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div
                key={`${categoryParam}-${brandParam}-${sortParam}`}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5"
              >
                {products.map(product => (
                  <ProductCard key={product.id || product._id || product.sku} product={product} />
                ))}
              </div>
            )}
        </main>

      </div>

      {/* Mobile Filters Slide-in Bottom Sheet / Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileFilterOpen(false)}
          />

          {/* Bottom Drawer */}
          <div className="relative w-full max-h-[85vh] bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 shadow-2xl z-10 overflow-y-auto flex flex-col max-w-lg">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-4 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-700" />
                <h3 className="font-['Manrope'] font-bold text-base text-black">Filter Catalog</h3>
              </div>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-black rounded-lg hover:bg-neutral-100"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-xs font-['Inter'] flex-1">
              {/* Category Options */}
              <div>
                <h4 className="font-bold text-neutral-900 mb-2">Category</h4>
                <div className="space-y-1">
                  {categories.map(c => {
                    const isCatSelected =
                      (c.slug === 'All Categories' && (categoryDisplayName === 'All Categories' || !categoryParam)) ||
                      (c.slug !== 'All Categories' && (categoryParam === c.slug || categoryParam === c.name || activeCategoryObj?.slug === c.slug));

                    return (
                      <button
                        key={c.slug}
                        onClick={() => updateFilters({ category: c.slug })}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
                          isCatSelected
                            ? 'bg-black text-[#ffdf9c]'
                            : 'bg-neutral-50 text-neutral-700'
                        }`}
                      >
                        <span>{c.name}</span>
                        {isCatSelected && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brand Options */}
              <div className="pt-3 border-t border-neutral-100">
                <h4 className="font-bold text-neutral-900 mb-2">Brand</h4>
                <div className="grid grid-cols-2 gap-2">
                  {brands.map(b => (
                    <button
                      key={b}
                      onClick={() => updateFilters({ brand: b })}
                      className={`p-2.5 rounded-xl text-xs font-semibold border text-center ${
                        brandParam === b
                          ? 'bg-black text-[#ffdf9c] border-black'
                          : 'bg-neutral-50 text-neutral-700 border-neutral-200'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stock */}
              <div className="pt-3 border-t border-neutral-100">
                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 border border-neutral-200 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockParam}
                    onChange={e => updateFilters({ inStock: e.target.checked ? 'true' : 'false' })}
                    className="w-4 h-4 rounded cursor-pointer"
                  />
                  <span>Show In-Stock Products Only</span>
                </label>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-2 pt-4 mt-4 border-t border-neutral-100 sticky bottom-0 bg-white">
              <button
                onClick={handleResetFilters}
                className="w-1/3 py-3 border border-neutral-300 rounded-xl font-semibold text-neutral-700 text-xs hover:bg-neutral-100"
              >
                Reset
              </button>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-2/3 py-3 bg-black text-[#ffdf9c] rounded-xl font-bold text-xs hover:bg-neutral-800 shadow-xs"
              >
                Apply Filters ({products.length})
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
