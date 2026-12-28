import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  PhoneCall
} from 'lucide-react';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { ScrollReveal } from '../components/ScrollReveal';
import HeroEditorial3D from '../components/HeroEditorial3D';

export const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchBrand, setSearchBrand] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.getProducts({ featured: true, status: 'available' });
        if (res && res.success && Array.isArray(res.data)) {
          setFeaturedProducts(res.data);
        } else if (res && Array.isArray(res.data)) {
          setFeaturedProducts(res.data);
        }
      } catch (err) {
        console.error('Failed to load featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (searchCategory !== 'all') query.append('category', searchCategory);
    if (searchBrand !== 'all') query.append('brand', searchBrand);
    if (searchKeyword.trim()) query.append('search', searchKeyword.trim());
    navigate(`/products?${query.toString()}`);
  };

  const safeFeatured = Array.isArray(featuredProducts) ? featuredProducts : [];
  const availableFeatured = safeFeatured.filter(p => p && (p.status === 'available' || !p.status));
  const allTractors = availableFeatured.filter(p => p && p.category === 'tractor');
  const allCars = availableFeatured.filter(p => p && p.category === 'car');

  // Featured Tractors
  const tractors = allTractors.slice(0, 3);

  // Featured Cars & Utility Vehicles
  const cars = allCars.slice(0, 3);

  return (
    <div className="space-y-10 sm:space-y-14 bg-[#F5F1EB] text-[#111111]">
      {/* 1. HERO SECTION - 3D EDITORIAL SPLIT STUDIO */}
      <HeroEditorial3D
        searchKeyword={searchKeyword}
        setSearchKeyword={setSearchKeyword}
        handleSearchSubmit={handleSearchSubmit}
      />

      {/* 2. SPLIT VIEW: TRACTORS (LEFT) & CARS (RIGHT) */}
      <section id="featured-tractors" className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* LEFT SIDE: FEATURED TRACTORS */}
          <div className="bg-white/70 rounded-3xl p-5 sm:p-6 border border-[#E3DBD0] space-y-5">
            <ScrollReveal>
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2E7D32] bg-[#EAF3EB] px-3 py-1 rounded-full mb-2 border border-[#C8E0CD]">
                    Agricultural Tractors
                  </span>
                  <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#111111]">
                    Featured Pre-Owned Tractors
                  </h2>
                  <p className="text-xs text-[#6B665F] mt-1">
                    Mahindra, Swaraj, John Deere, and Sonalika ready for field operations.
                  </p>
                </div>
                <Link
                  to="/products?category=tractor"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:bg-[#2E7D32] hover:text-white bg-white px-4 py-2 rounded-xl border border-[#E3DBD0] hover:border-[#2E7D32] transition-colors shrink-0"
                >
                  View All
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </ScrollReveal>

            {loading ? (
              <div className="h-80 bg-[#FAF8F5] rounded-2xl animate-pulse"></div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {tractors.slice(0, 1).map((item) => (
                  <ScrollReveal key={item._id}>
                    <ProductCard product={item} />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT SIDE: FEATURED CARS & UTILITY VEHICLES */}
          <div className="bg-white/70 rounded-3xl p-5 sm:p-6 border border-[#E3DBD0] space-y-5">
            <ScrollReveal>
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#111111] bg-[#EAE3D7] px-3 py-1 rounded-full mb-2 border border-[#DCD4C7]">
                    Commercial &amp; Family Utility Vehicles
                  </span>
                  <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#111111]">
                    Pre-Owned Cars &amp; Pickups
                  </h2>
                  <p className="text-xs text-[#6B665F] mt-1">
                    Bolero Maxi Truck, Swift, i20, and Nexon with certified single-owner records.
                  </p>
                </div>
                <Link
                  to="/products?category=car"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:bg-[#2E7D32] hover:text-white bg-white px-4 py-2 rounded-xl border border-[#E3DBD0] hover:border-[#2E7D32] transition-colors shrink-0"
                >
                  View All
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </ScrollReveal>

            {loading ? (
              <div className="h-80 bg-[#FAF8F5] rounded-2xl animate-pulse"></div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {cars.slice(0, 1).map((item) => (
                  <ScrollReveal key={item._id}>
                    <ProductCard product={item} />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pb-8">
        <ScrollReveal>
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-[#111111] text-center border border-[#E3DBD0]">
            <div className="max-w-2xl mx-auto space-y-4">
              <span className="text-[11px] font-semibold text-[#2E7D32] bg-[#EAF3EB] border border-[#C8E0CD] px-3.5 py-1 rounded-full inline-block">
                Get Started Today
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111]">
                Ready to Buy or Sell a Certified Vehicle?
              </h2>
              <p className="text-[#6B665F] text-xs sm:text-sm leading-relaxed">
                Connect with our vehicle consultants for an honest market valuation or yard visit across India.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/quotation"
                  className="inline-flex items-center gap-2 bg-[#2E7D32] hover:bg-[#236628] text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl transition-colors"
                >
                  <span>Request Free Quotation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="tel:+919865899228"
                  className="inline-flex items-center justify-center gap-3 bg-[#FAF8F5] hover:bg-[#EAE3D7] text-[#111111] font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl border border-[#E3DBD0] transition-colors text-center leading-snug"
                >
                  <PhoneCall className="w-4 h-4 shrink-0 text-[#2E7D32]" />
                  <span className="flex flex-col items-center sm:items-start">
                    <span>Call Yard</span>
                    <span className="notranslate flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
                      <span className="whitespace-nowrap">+91 98658 99228</span>
                      <span className="hidden sm:inline">/</span>
                      <span className="whitespace-nowrap">+91 88706 88998</span>
                    </span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

    </div>
  );
};

export default Home;
