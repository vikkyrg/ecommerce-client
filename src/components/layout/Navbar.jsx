import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useSearchParams, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { fetchCategories, fetchProducts } from '../../services/api';

export default function Navbar() {
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [openCategoryId, setOpenCategoryId] = useState(null);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navRef = useRef(null);

  const currentCategoryParam = searchParams.get('category') || '';
  const isProductsPage = location.pathname === '/products';

  useEffect(() => {
    Promise.all([
      fetchCategories(),
      fetchProducts({ limit: 500 })
    ])
      .then(([catsData, prodsData]) => {
        if (Array.isArray(catsData) && catsData.length > 0) {
          setCategories(catsData.filter(c => c.isActive !== false));
        }
        const prodsList = Array.isArray(prodsData)
          ? prodsData
          : (prodsData?.products || []);
        setAllProducts(prodsList.filter(p => p.isActive !== false));
      })
      .catch(err => console.warn('Navbar categories/products load note:', err));
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setOpenCategoryId(null);
  }, [location.pathname, location.search]);

  // Close dropdown on Escape key or outside click
  useEffect(() => {
    const handleKeyDown = e => {
      if (e.key === 'Escape') setOpenCategoryId(null);
    };
    const handleClickOutside = e => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenCategoryId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getCategoryProducts = cat => {
    if (!cat) return [];
    const catSlug = (cat.slug || '').toLowerCase().trim();
    const catName = (cat.name || '').toLowerCase().trim();
    const catId = String(cat._id || cat.id || '');

    return allProducts.filter(p => {
      const pCat = (p.category || '').toLowerCase().trim();
      const pCatName = (p.categoryName || '').toLowerCase().trim();
      const pCatRef = String(p.categoryRef?._id || p.categoryRef || '');
      return (
        (catSlug && pCat === catSlug) ||
        (catName && (pCat === catName || pCatName === catName)) ||
        (catId && pCatRef === catId)
      );
    });
  };

  // Helper to determine if a category is currently active
  const isCategoryActive = (cat) => {
    if (!isProductsPage) return false;
    if (!currentCategoryParam) return false;
    const cleanParam = currentCategoryParam.toLowerCase().trim();
    const catSlug = (cat.slug || '').toLowerCase().trim();
    const catName = (cat.name || '').toLowerCase().trim();
    const catId = (cat._id || cat.id || '').toString();

    return (
      cleanParam === catSlug ||
      cleanParam === catName ||
      cleanParam === catId ||
      cleanParam.replace(/-/g, ' ') === catName ||
      catSlug.replace(/-/g, ' ') === cleanParam
    );
  };

  const isAllProductsActive = isProductsPage && (!currentCategoryParam || currentCategoryParam === 'All' || currentCategoryParam === 'All Products' || currentCategoryParam === 'All Categories');

  return (
    <nav
      ref={navRef}
      className="sticky top-[104px] sm:top-[112px] md:top-16 lg:top-20 z-30 bg-[#F7F7F7] border-b border-[#E5E5E5] text-[#222222] text-[13px] sm:text-[14px] font-medium font-body select-none"
    >
      <div className="site-container">
        <div className="flex items-center w-full min-w-0">
          {/* Responsive Horizontal Scrollable Categories Container */}
          <div className="flex items-center space-x-1 sm:space-x-1.5 overflow-x-auto md:overflow-visible scrollbar-none py-1 w-full min-w-0">
            {/* All Products Tab */}
            <NavLink
              to="/products"
              end
              onClick={() => setOpenCategoryId(null)}
              className={() =>
                `px-3 py-2 sm:px-3.5 sm:py-2.5 transition-all border-b-2 flex items-center whitespace-nowrap flex-shrink-0 cursor-pointer ${
                  isAllProductsActive
                    ? 'border-[#2F941B] text-[#2F941B] font-bold bg-white'
                    : 'border-transparent text-[#222222] hover:text-[#2F941B] hover:border-[#CCCCCC]'
                }`
              }
            >
              <span>All Products</span>
            </NavLink>

            {/* Dynamic Categories */}
            {categories.map(cat => {
              const catKey = String(cat._id || cat.slug || cat.name);
              const active = isCategoryActive(cat);
              const targetSlug = cat.slug || encodeURIComponent(cat.name);
              const isOpen = openCategoryId === catKey;
              const catProducts = isOpen ? getCategoryProducts(cat).slice(0, 6) : [];

              return (
                <div key={catKey} className="relative flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setOpenCategoryId(prev => (prev === catKey ? null : catKey))}
                    className={`px-3 py-2 sm:px-3.5 sm:py-2.5 transition-all border-b-2 flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                      active || isOpen
                        ? 'border-[#2F941B] text-[#2F941B] font-bold bg-white'
                        : 'border-transparent text-[#222222] hover:text-[#2F941B] hover:border-[#CCCCCC]'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2F941B]' : 'text-[#777777]'
                      }`}
                    />
                  </button>

                  {/* Simple Text-Only HomeRun-Style Dropdown */}
                  {isOpen && (
                    <div className="absolute left-0 top-full mt-0.5 z-50 min-w-[260px] max-w-[340px] bg-white border border-[#E5E5E5] rounded-lg shadow-[0_6px_20px_rgba(0,0,0,0.08)] py-1.5">
                      {catProducts.length > 0 ? (
                        <ul className="flex flex-col">
                          {catProducts.map(prod => (
                            <li key={prod._id || prod.id || prod.slug}>
                              <Link
                                to={`/product/${prod.slug || prod._id || prod.id}`}
                                onClick={() => setOpenCategoryId(null)}
                                className="block px-4 py-2 text-[13px] font-medium text-[#222222] hover:text-[#2F941B] hover:bg-[#F7F7F7] transition-colors truncate"
                              >
                                {prod.name}
                              </Link>
                            </li>
                          ))}
                          <li className="border-t border-[#E5E5E5] mt-1 pt-1">
                            <Link
                              to={`/products?category=${targetSlug}`}
                              onClick={() => setOpenCategoryId(null)}
                              className="block px-4 py-2 text-[13px] font-bold text-[#2F941B] hover:bg-[#F7F7F7] transition-colors"
                            >
                              View All →
                            </Link>
                          </li>
                        </ul>
                      ) : (
                        <div className="px-4 py-2.5 text-xs text-[#777777]">
                          No products available
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Contact Us Tab */}
            <NavLink
              to="/contact"
              onClick={() => setOpenCategoryId(null)}
              className={({ isActive }) =>
                `px-3 py-2 sm:px-3.5 sm:py-2.5 transition-all border-b-2 flex items-center whitespace-nowrap flex-shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#2F941B] text-[#2F941B] font-bold bg-white'
                    : 'border-transparent text-[#222222] hover:text-[#2F941B] hover:border-[#CCCCCC]'
                }`
              }
            >
              <span>Contact Us</span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
