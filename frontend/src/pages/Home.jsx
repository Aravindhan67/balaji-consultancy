import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  PhoneCall,
  BadgePercent,
  Star,
  FileCheck,
  Check,
  X,
  Plus,
  CheckCircle
} from 'lucide-react';
import { api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { ScrollReveal } from '../components/ScrollReveal';
import BrandMarquee from '../components/BrandMarquee';
import HeroEditorial3D from '../components/HeroEditorial3D';

const defaultReviews = [
  {
    _id: 'rev_1',
    name: 'Senthil Saravanan',
    role: 'Sugarcane Farmer',
    location: 'Salem (Tamil Nadu)',
    vehicleOrService: 'Swaraj 855 FE',
    rating: 5,
    comment: 'I was looking for a pre-owned Swaraj 855 for my 15-acre sugarcane farm. Balaji Consultancy gave me a certified tractor with genuine hours and handled all the RTO transfer from Punjab to Tamil Nadu smoothly. Very honest service!',
    verified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
  },
  {
    _id: 'rev_2',
    name: 'Rajeshwar Patil',
    role: 'Transport Fleet Owner',
    location: 'Pune (Maharashtra)',
    vehicleOrService: 'Mahindra Bolero Maxi Truck',
    rating: 5,
    comment: 'Sold my 2018 Mahindra Bolero through Balaji Consultancy. Within 3 days they found a buyer at my expected valuation and the payment was credited to my bank instantly. Highly recommended.',
    verified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString()
  },
  {
    _id: 'rev_3',
    name: 'Manpreet Singh Kahlon',
    role: 'Agricultural Contractor',
    location: 'Ludhiana (Punjab)',
    vehicleOrService: 'John Deere 5050 D',
    rating: 5,
    comment: 'Bought a certified John Deere 5050 D for our contract farming work. Engine compression and hydraulic lift were tested right in front of us, and the interstate RTO NOC arrived on time without any hassle!',
    verified: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20).toISOString()
  }
];

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'CU';
};

const avatarColors = [
  'bg-orange-100 text-orange-700 border-orange-200',
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-purple-100 text-purple-700 border-purple-200',
  'bg-amber-100 text-amber-700 border-amber-200'
];

export const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchBrand, setSearchBrand] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [reviews, setReviews] = useState(defaultReviews);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');
  const [newReviewId, setNewReviewId] = useState(null);

  const [reviewForm, setReviewForm] = useState({
    name: '',
    role: '',
    location: '',
    vehicleOrService: '',
    rating: 5,
    comment: ''
  });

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

  // Load verified customer reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.getReviews();
        if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setReviews(res.data);
        } else {
          const local = localStorage.getItem('balaji_customer_reviews');
          if (local) {
            const parsed = JSON.parse(local);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setReviews(parsed);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to fetch reviews:', err);
      }
    };
    fetchReviews();
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) {
      alert('Please enter your name and review experience.');
      return;
    }

    setReviewSubmitting(true);
    try {
      const reviewPayload = {
        name: reviewForm.name.trim(),
        role: reviewForm.role.trim() || 'Verified Customer',
        location: reviewForm.location.trim(),
        vehicleOrService: reviewForm.vehicleOrService.trim(),
        rating: Number(reviewForm.rating) || 5,
        comment: reviewForm.comment.trim(),
        verified: true,
        createdAt: new Date().toISOString()
      };

      const res = await api.createReview(reviewPayload);
      const addedReview = (res && res.success && res.data) ? res.data : {
        _id: `rev_${Date.now()}`,
        ...reviewPayload
      };

      const updated = [addedReview, ...reviews];
      setReviews(updated);
      try {
        localStorage.setItem('balaji_customer_reviews', JSON.stringify(updated));
      } catch (_) {}

      setNewReviewId(addedReview._id);
      setIsReviewModalOpen(false);
      setReviewSuccessMsg(`Thank you, ${reviewPayload.name}! Your review has been added to our live customer wall.`);
      setReviewForm({
        name: '',
        role: '',
        location: '',
        vehicleOrService: '',
        rating: 5,
        comment: ''
      });

      setTimeout(() => {
        setReviewSuccessMsg('');
      }, 7000);
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Failed to submit review. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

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
    <div className="space-y-16 sm:space-y-24 bg-[#F5F1EB] text-[#111111]">
      {/* 1. HERO SECTION - 3D EDITORIAL SPLIT STUDIO */}
      <HeroEditorial3D
        searchKeyword={searchKeyword}
        setSearchKeyword={setSearchKeyword}
        handleSearchSubmit={handleSearchSubmit}
      />

      {/* Brand Partner Marquee from 21st.dev / React Bits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <BrandMarquee speed={32} />
      </section>

      {/* 2. WHY BALAJI VEHICLE CONSULTANCY - 4 CLEAN PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block text-[11px] font-semibold tracking-wide text-[#2E7D32] bg-[#EAF3EB] px-3.5 py-1 rounded-full mb-2.5 border border-[#C8E0CD]">
              Zero Fraud • Verified Consulting
            </span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111] tracking-tight">
              Why Indian Farmers &amp; Drivers Trust Balaji
            </h2>
            <p className="text-[#6B665F] text-sm mt-2 leading-relaxed">
              Buying or selling a pre-owned tractor or vehicle shouldn't feel like a gamble. We protect your money with mechanical checks and clear legal documentation.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <ScrollReveal delay={50}>
            <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] h-full flex flex-col justify-between hover:border-[#2E7D32]/60 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] text-[#2E7D32] flex items-center justify-center mb-4 border border-[#E3DBD0]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-[#111111] text-base mb-1.5">
                  120-Point Inspection
                </h3>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Every engine compression, hydraulic draft lift, PTO spline, car chassis, and meter reading is tested by our mechanics.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#F0EBE3] text-xs font-medium text-[#111111] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E7D32]" />
                Field-tested guarantee
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] h-full flex flex-col justify-between hover:border-[#2E7D32]/60 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] text-[#2E7D32] flex items-center justify-center mb-4 border border-[#E3DBD0]">
                  <FileCheck className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-[#111111] text-base mb-1.5">Guaranteed RC &amp; NOC</h3>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  We check Vahan records, clear bank hypothecation, and handle all Form 29/30 and interstate NOC transfer paperwork.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#F0EBE3] text-xs font-medium text-[#111111] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E7D32]" />
                100% legal ownership
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] h-full flex flex-col justify-between hover:border-[#2E7D32]/60 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] text-[#2E7D32] flex items-center justify-center mb-4 border border-[#E3DBD0]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-[#111111] text-base mb-1.5">Field-Tested Trials</h3>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Bring your own mechanic to test-drive any tractor or commercial vehicle at our Salem-Coimbatore NH yard under real load.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#F0EBE3] text-xs font-medium text-[#111111] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E7D32]" />
                Full transparency
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={200}>
            <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] h-full flex flex-col justify-between hover:border-[#2E7D32]/60 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] text-[#2E7D32] flex items-center justify-center mb-4 border border-[#E3DBD0]">
                  <BadgePercent className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-[#111111] text-base mb-1.5">Instant Spot Cash</h3>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Selling your tractor or utility vehicle? Receive immediate bank transfer on verification with zero middleman broker fees.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#F0EBE3] text-xs font-medium text-[#111111] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E7D32]" />
                Same-day settlement
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. FEATURED TRACTORS */}
      <section id="featured-tractors" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2E7D32] bg-[#EAF3EB] px-3 py-1 rounded-full mb-2 border border-[#C8E0CD]">
                Agricultural Tractors
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111]">
                Featured Verified Pre-Owned Tractors
              </h2>
              <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
                Popular Indian models from Mahindra, Swaraj, John Deere, and Sonalika tested and ready for agricultural operations.
              </p>
            </div>
            <Link
              to="/products?category=tractor"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:bg-[#2E7D32] hover:text-white bg-white px-5 py-2.5 rounded-xl border border-[#E3DBD0] hover:border-[#2E7D32] transition-colors shrink-0"
            >
              View All Tractors
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-[#FAF8F5] rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tractors.map((item, idx) => (
              <ScrollReveal key={item._id} delay={idx * 80}>
                <ProductCard product={item} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* 4. FEATURED CARS & UTILITY VEHICLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#111111] bg-[#EAE3D7] px-3 py-1 rounded-full mb-2 border border-[#DCD4C7]">
                Commercial &amp; Family Utility Vehicles
              </span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111]">
                Verified Pre-Owned Cars &amp; Bolero Pickups
              </h2>
              <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
                Top models like Bolero Maxi Truck, Swift, i20, and Nexon with certified single-owner records and clean titles.
              </p>
            </div>
            <Link
              to="/products?category=car"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:bg-[#2E7D32] hover:text-white bg-white px-5 py-2.5 rounded-xl border border-[#E3DBD0] hover:border-[#2E7D32] transition-colors shrink-0"
            >
              View All Utility Cars
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-[#FAF8F5] rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((item, idx) => (
              <ScrollReveal key={item._id} delay={idx * 80}>
                <ProductCard product={item} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* 5. 4-STEP VEHICLE CONSULTING PROCESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-semibold text-[#111111] bg-[#EAE3D7] px-3.5 py-1 rounded-full border border-[#DCD4C7]">
              4-Step Process
            </span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111] mt-2.5">
              How Balaji Vehicle Consultancy Works
            </h2>
            <p className="text-xs sm:text-sm text-[#6B665F] mt-2">
              Whether you are buying or selling, we protect your time and money with complete transparency.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {[
            {
              num: '1',
              title: 'Browse or Submit',
              desc: 'Explore certified stock online or submit your vehicle details for a free market valuation.'
            },
            {
              num: '2',
              title: '120-Point Physical Check',
              desc: 'Test-drive at our yard or have our consultant inspect the vehicle on your farm or doorstep.'
            },
            {
              num: '3',
              title: 'Guaranteed RTO NOC',
              desc: 'We clear bank hypothecation, handle Form 29/30, and secure legal interstate NOCs.'
            },
            {
              num: '4',
              title: 'Secure Delivery & Support',
              desc: 'Take delivery with full peace of mind, verified RC papers, and dedicated post-sale yard support.'
            }
          ].map((step, idx) => (
            <ScrollReveal key={step.num} delay={idx * 70}>
              <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] text-center h-full flex flex-col justify-between">
                <div>
                  <div className="w-9 h-9 rounded-full bg-[#2E7D32] text-white font-heading font-bold text-sm flex items-center justify-center mx-auto mb-4">
                    {step.num}
                  </div>
                  <h3 className="font-heading font-semibold text-[#111111] text-base mb-1.5">{step.title}</h3>
                  <p className="text-xs text-[#6B665F] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 6. REAL CUSTOMER EXPERIENCES */}
      <section id="customer-reviews" className="bg-[#EFE9DF] py-16 border-y border-[#E3DBD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <span className="text-[11px] font-semibold text-[#111111] bg-[#FAF8F5] px-3.5 py-1 rounded-full border border-[#E3DBD0]">
                  Customer Testimonials
                </span>
                <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111] mt-2.5">
                  Trusted by 5,800+ Farmers &amp; Vehicle Owners
                </h2>
                <p className="text-xs sm:text-sm text-[#6B665F] mt-1 max-w-xl">
                  Real feedback from farmers, transport operators, and families who bought or sold vehicles with Balaji Consultancy.
                </p>
              </div>

              {/* Action Button: Write a Review */}
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(true)}
                  className="inline-flex items-center gap-2 bg-[#2E7D32] hover:bg-[#236628] text-white font-semibold text-xs px-5 py-3 rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Write a Customer Review</span>
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Toast Notification when a review is added */}
          {reviewSuccessMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-white border border-[#E3DBD0] text-[#111111] text-xs sm:text-sm font-semibold flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-[#2E7D32] shrink-0" />
                <span>{reviewSuccessMsg}</span>
              </div>
              <button 
                type="button"
                onClick={() => setReviewSuccessMsg('')}
                className="text-[#6B665F] hover:text-[#111111] text-xs font-bold px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Dynamic Customer Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, idx) => {
              const initials = getInitials(rev.name);
              const isJustAdded = rev._id === newReviewId;

              return (
                <ScrollReveal key={rev._id || idx} delay={Math.min(idx * 60, 240)}>
                  <div
                    className={`bg-white p-6 rounded-2xl border transition-colors flex flex-col justify-between h-full relative hover:border-[#2E7D32]/60 ${
                      isJustAdded ? 'border-[#2E7D32] ring-2 ring-[#2E7D32]/20' : 'border-[#E3DBD0]'
                    }`}
                  >
                    {isJustAdded && (
                      <span className="absolute -top-3 right-4 bg-[#2E7D32] text-white text-[10px] font-semibold px-3 py-0.5 rounded-full">
                        Just Added
                      </span>
                    )}

                    <div>
                      {/* Star Rating & Optional Vehicle / Service Badge */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex text-[#D97706]">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${i < (rev.rating || 5) ? 'fill-current text-[#D97706]' : 'text-neutral-200'}`} 
                            />
                          ))}
                        </div>
                        {rev.vehicleOrService && (
                          <span className="text-[11px] font-medium text-[#111111] bg-[#FAF8F5] px-2.5 py-0.5 rounded-full border border-[#E3DBD0]">
                            {rev.vehicleOrService}
                          </span>
                        )}
                      </div>

                      {/* Comment */}
                      <p className="text-xs sm:text-[13px] text-[#555048] leading-relaxed">
                        "{rev.comment}"
                      </p>
                    </div>

                    {/* Customer Info */}
                    <div className="mt-4 pt-4 border-t border-[#F0EBE3] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full font-semibold flex items-center justify-center text-xs bg-[#FAF8F5] text-[#111111] border border-[#E3DBD0] shrink-0">
                        {initials}
                      </div>
                      <div className="overflow-hidden">
                        <div className="font-semibold text-[#111111] text-xs truncate">{rev.name}</div>
                        <div className="text-[11px] text-[#5C564F] truncate">
                          {rev.role}{rev.location ? `, ${rev.location}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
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
                  href="tel:+918124336369"
                  className="inline-flex items-center gap-2 bg-[#FAF8F5] hover:bg-[#EAE3D7] text-[#111111] font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl border border-[#E3DBD0] transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-[#2E7D32]" />
                  <span>Call Yard (+91 81243 36369)</span>
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* CUSTOMER REVIEW SUBMISSION MODAL */}
      {isReviewModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setIsReviewModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E3DBD0] relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#E3DBD0]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#111111] bg-[#EAE3D7] px-3 py-0.5 rounded-full border border-[#DCD4C7]">
                  Customer Feedback
                </span>
                <h3 className="font-heading font-black text-xl text-[#111111] mt-2">
                  Share Your Experience
                </h3>
                <p className="text-xs text-[#6B665F] mt-0.5">
                  Your review will be added directly to our verified customer wall.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] hover:bg-[#EAE3D7] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleReviewSubmit} className="space-y-4 pt-4">
              {/* Star Rating Selector */}
              <div>
                <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                      className="p-1 hover:scale-125 transition-transform cursor-pointer focus:outline-none"
                    >
                      <Star 
                        className={`w-6 h-6 ${star <= reviewForm.rating ? 'text-[#D97706] fill-[#D97706]' : 'text-neutral-200'}`} 
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#111111] ml-2">
                    {reviewForm.rating} / 5 Stars
                  </span>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">
                  Full Name <span className="text-neutral-900">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                  className="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              {/* Role & Location Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">
                    Your Role / Profession
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sugarcane Farmer, Fleet Owner"
                    value={reviewForm.role}
                    onChange={(e) => setReviewForm({ ...reviewForm, role: e.target.value })}
                    className="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">
                    City / District &amp; State
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Salem (Tamil Nadu)"
                    value={reviewForm.location}
                    onChange={(e) => setReviewForm({ ...reviewForm, location: e.target.value })}
                    className="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                  />
                </div>
              </div>

              {/* Vehicle or Service */}
              <div>
                <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">
                  Vehicle Bought / Sold or Service Used (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mahindra 575 DI, Bolero Maxi Truck, Clutch Kit"
                  value={reviewForm.vehicleOrService}
                  onChange={(e) => setReviewForm({ ...reviewForm, vehicleOrService: e.target.value })}
                  className="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              {/* Review Comment */}
              <div>
                <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">
                  Your Review / Experience <span className="text-neutral-900">*</span>
                </label>
                <textarea
                  required
                  rows="4"
                  placeholder="Share details about vehicle condition, RTO transfer, valuation, or customer service..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full text-xs sm:text-sm bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-3.5 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#111111] resize-none"
                ></textarea>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="taste-btn px-5 py-2.5 rounded-full border border-[#E3DBD0] text-[#111111] font-bold text-xs uppercase tracking-wider hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="taste-btn inline-flex items-center gap-2 bg-[#2E7D32] hover:bg-[#236628] text-white font-bold text-xs uppercase tracking-wider px-7 py-2.5 rounded-full transition-all cursor-pointer disabled:opacity-50"
                >
                  {reviewSubmitting ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <span>Submit Review</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
