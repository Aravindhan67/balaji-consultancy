import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { formatINR } from '../utils/formatters';
import { resolveImageUrl } from '../utils/imageUrl';
import {
  validateName,
  validateIndianPhone,
  validateText,
  normalizeIndianPhone,
  hasFormErrors
} from '../utils/formValidation';
import { 
  ShieldCheck, 
  MapPin, 
  Calendar, 
  Gauge, 
  Fuel, 
  MessageSquare, 
  PhoneCall, 
  ArrowLeft, 
  CheckCircle2, 
  CheckCircle,
  FileCheck, 
  HeartHandshake, 
  Share2,
  Clock,
  Send,
  ChevronLeft,
  ChevronRight,
  Camera
} from 'lucide-react';

export const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const carouselRef = useRef(null);

  const scrollToImage = (index) => {
    setSelectedImage(index);
    if (carouselRef.current) {
      const targetChild = carouselRef.current.children[index];
      if (targetChild) {
        targetChild.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  };

  const handleCarouselScroll = () => {
    if (carouselRef.current) {
      const { scrollLeft, clientWidth } = carouselRef.current;
      if (clientWidth > 0) {
        const newIdx = Math.round(scrollLeft / clientWidth);
        if (newIdx !== selectedImage && newIdx >= 0) {
          setSelectedImage(newIdx);
        }
      }
    }
  };

  // Enquiry form state
  const [enquiryName, setEnquiryName] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryCity, setEnquiryCity] = useState('');
  const [enquiryMessage, setEnquiryMessage] = useState('I want to inspect this vehicle / check availability at Balaji Yard.');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [enquiryErrors, setEnquiryErrors] = useState({});
  const [enquiryErrorMsg, setEnquiryErrorMsg] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.getProductById(id);
        if (res.success) {
          setProduct(res.data);
        }
      } catch (err) {
        console.error('Failed to load vehicle details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // Dynamic SEO metadata + JSON-LD for individual vehicle pages
  useEffect(() => {
    if (!product) return undefined;

    const seoTitle = `${product.title} (${product.modelYear || ''}) | Sri Balaji Auto Consulting`.replace(/\(\s*\)\s*/g, '');
    const seoDesc = `${product.title} — ${product.brand || ''} ${product.modelYear || ''} at ${formatINR(product.price)}. ${product.rtoPassing || 'Verified RTO'} • 120-point inspected at Sri Balaji Yard.`;
    document.title = seoTitle;

    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', seoDesc);

    const kwTag = document.querySelector('meta[name="keywords"]');
    if (kwTag) {
      kwTag.setAttribute(
        'content',
        [
          product.title,
          product.brand,
          `used ${product.brand} ${product.category || 'vehicle'} Tamil Nadu`,
          `second hand ${product.brand} all districts Tamil Nadu`,
          `top 10 ${product.category || 'tractor'} dealer Tamil Nadu India`,
          'Chennai Coimbatore Madurai Trichy Salem Erode Namakkal Vellore Thanjavur Tirunelveli',
          product.location || 'Tamil Nadu India',
          'Sri Balaji Auto Consulting'
        ]
          .filter(Boolean)
          .join(', ')
      );
    }

    const firstImg = product.images?.[0] ? resolveImageUrl(product.images[0]) : 'https://www.sribalajiautoconsulting.com/sri-balaji-logo.jpg';
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seoTitle);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seoDesc);
    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute('content', firstImg);

    const scriptId = 'balaji-product-jsonld';
    let scriptEl = document.getElementById(scriptId);
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify([
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        brand: { '@type': 'Brand', name: product.brand || 'Sri Balaji Certified' },
        image: firstImg,
        description: seoDesc,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: Number(product.price) || 0,
          availability:
            product.status === 'sold'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          url: `https://www.sribalajiautoconsulting.com/products/${product._id}`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.sribalajiautoconsulting.com/'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Buy Vehicle',
            item: 'https://www.sribalajiautoconsulting.com/products'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.title,
            item: `https://www.sribalajiautoconsulting.com/products/${product._id}`
          }
        ]
      }
    ]);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [product]);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    const errors = {
      name: validateName(enquiryName, 'Name'),
      phone: validateIndianPhone(enquiryPhone, true),
      city: validateText(enquiryCity, 'City / District', { required: false, min: 2, max: 80 })
    };
    if (hasFormErrors(errors)) {
      setEnquiryErrors(errors);
      setEnquiryErrorMsg('');
      return;
    }

    setEnquiryErrors({});
    setEnquiryErrorMsg('');
    setSubmittingEnquiry(true);
    try {
      const res = await api.submitEnquiry({
        name: enquiryName.trim(),
        phone: normalizeIndianPhone(enquiryPhone),
        city: enquiryCity.trim(),
        productId: product?._id,
        productTitle: product?.title,
        interest: product?.category === 'tractor' ? 'buy_tractor' : product?.category === 'car' ? 'buy_car' : product?.category === 'truck' ? 'buy_truck' : product?.category === 'agro_equipment' ? 'buy_agro_equipment' : 'general',
        message: enquiryMessage
      });
      if (res.success) {
        setEnquirySuccess(true);
        setEnquiryName('');
        setEnquiryPhone('');
        setEnquiryCity('');
      } else {
        setEnquiryErrorMsg(res.message || 'Unable to submit enquiry. Please try again.');
      }
    } catch (err) {
      setEnquiryErrorMsg('Error submitting enquiry. Please contact us directly via WhatsApp.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-[#2E7D32] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-semibold text-[#6B665F]">Loading vehicle specifications &amp; inspection report...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-heading font-bold text-xl text-[#111111]">Vehicle / Product Not Found</h2>
        <p className="text-xs text-[#6B665F]">The vehicle you are looking for may have been sold or removed from inventory.</p>
        <Link to="/products" className="inline-flex items-center gap-2 bg-[#2E7D32] hover:bg-[#236628] text-white font-bold text-xs px-5 py-2.5 rounded-full transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Inventory
        </Link>
      </div>
    );
  }

  const {
    title,
    category,
    brand,
    modelYear,
    price,
    condition,
    kmOrHours,
    fuelType,
    rtoPassing,
    hpPower,
    images = [],
    description,
    specs = {},
    inspectionReport = {}
  } = product;

  const displayImages = (images && images.length > 0 ? images : ['/uploads/tractor-mahindra-575.jpg']).map(resolveImageUrl);

  const waMessage = encodeURIComponent(
    `Hello Balaji Consultancy! I am interested in inspecting: ${title} priced at ${formatINR(price, false)}. Is it currently available at the yard?`
  );

  return (
    <div className="min-h-screen bg-[#F5F1EB] py-8">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-[#6B665F]">
          <Link to="/" className="hover:text-[#111111]">Home</Link>
          <span>/</span>
          <Link to={`/products?category=${category}`} className="hover:text-[#111111] capitalize">
            {category === 'agro_equipment' ? 'Tractor Agro Equipments' : category === 'truck' ? 'Trucks' : `${category}s`}
          </Link>
          <span>/</span>
          <span className="text-[#111111] font-bold truncate max-w-xs">{title}</span>
        </div>

        {/* Main Grid: Images + Vehicle Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Image Showcase (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Interactive Scrollable Image Carousel */}
            <div className="relative aspect-[16/10] bg-[#FAF8F5] rounded-2xl overflow-hidden border border-[#E3DBD0] shadow-sm group">
              <div
                ref={carouselRef}
                onScroll={handleCarouselScroll}
                className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {displayImages.map((img, idx) => (
                  <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
                    <img
                      src={img}
                      alt={`${title} - view ${idx + 1}`}
                      className="w-full h-full object-cover select-none"
                      onError={(e) => {
                        e.target.onerror = null;
                        const fallback = category === 'car'
                          ? '/static-uploads/car-mahindra-bolero.jpg'
                          : category === 'spare_part'
                          ? '/static-uploads/part-clutch-plate.jpg'
                          : '/static-uploads/tractor-mahindra-575.jpg';
                        e.target.src = fallback;
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Photos Counter Badge */}
              <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm pointer-events-none">
                <Camera className="w-3.5 h-3.5" />
                <span>{Math.min(selectedImage + 1, displayImages.length)} / {displayImages.length} Photos</span>
              </div>

              {/* Prev / Next Scroll Arrows (when > 1 photo) */}
              {displayImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollToImage((selectedImage - 1 + displayImages.length) % displayImages.length)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#111111] shadow-md flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-110 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToImage((selectedImage + 1) % displayImages.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#111111] shadow-md flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-110 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Dot Indicators */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/40 backdrop-blur-xs px-2.5 py-1 rounded-full">
                    {displayImages.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scrollToImage(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          selectedImage === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Scroll Track */}
            {displayImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 pt-1">
                {displayImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => scrollToImage(idx)}
                    className={`relative w-20 sm:w-24 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all cursor-pointer ${
                      selectedImage === idx 
                        ? 'border-[#2E7D32] ring-2 ring-[#2E7D32]/25 scale-102 shadow-sm' 
                        : 'border-[#E3DBD0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img 
                      src={img} 
                      alt="" 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        e.target.onerror = null;
                        const fallback = category === 'car'
                          ? '/static-uploads/car-mahindra-bolero.jpg'
                          : category === 'spare_part'
                          ? '/static-uploads/part-clutch-plate.jpg'
                          : '/static-uploads/tractor-mahindra-575.jpg';
                        e.target.src = fallback;
                      }}
                    />
                    <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {idx === 0 ? 'Main' : `#${idx + 1}`}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* 120-Point Mechanical Inspection Certificate Badge Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[#E3DBD0]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#111111]" />
                  <h3 className="font-heading font-extrabold text-[#111111] text-sm uppercase tracking-wider">
                    120-Point Mechanical Certification
                  </h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#EAE3D7] text-[#111111] px-3 py-1 rounded-full border border-[#DCD4C7]">
                  PASSED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] min-w-0 overflow-hidden">
                  <div className="text-[10px] text-[#6B665F] break-words">Engine &amp; Compression</div>
                  <div className="font-bold text-[#111111] break-words">{inspectionReport.engine || 'Certified Clean'}</div>
                </div>
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] min-w-0 overflow-hidden">
                  <div className="text-[10px] text-[#6B665F] break-words">Hydraulics / Suspension</div>
                  <div className="font-bold text-[#111111] break-words">{inspectionReport.hydraulics || 'Optimal Flow'}</div>
                </div>
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] min-w-0 overflow-hidden">
                  <div className="text-[10px] text-[#6B665F] break-words">Gearbox &amp; Clutch</div>
                  <div className="font-bold text-[#111111] break-words">{inspectionReport.transmission || 'Smooth Shift'}</div>
                </div>
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] min-w-0 overflow-hidden">
                  <div className="text-[10px] text-[#6B665F] break-words">Brakes &amp; Steering</div>
                  <div className="font-bold text-[#111111] break-words">{inspectionReport.brakes || 'Tested Positive'}</div>
                </div>
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] min-w-0 overflow-hidden">
                  <div className="text-[10px] text-[#6B665F] break-words">Tyre Life Estimated</div>
                  <div className="font-bold text-[#111111] break-words">{inspectionReport.tyres || '75% - 85% Life'}</div>
                </div>
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] min-w-0 overflow-hidden">
                  <div className="text-[10px] text-[#6B665F] break-words">RTO &amp; Hypothecation</div>
                  <div className="font-bold text-[#111111] break-words">{inspectionReport.chassisRC || 'Clear Title'}</div>
                </div>
              </div>
            </div>

            {/* Custom Specifications & Details (Added by Admin) */}
            {specs && Object.keys(specs).length > 0 && (
              <div className="bg-white p-6 rounded-2xl border border-[#E3DBD0] space-y-4 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-[#E3DBD0]">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#2E7D32]" />
                    <h3 className="font-heading font-extrabold text-[#111111] text-sm uppercase tracking-wider">
                      Additional Specifications &amp; Details
                    </h3>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.entries(specs).map(([label, value]) => {
                    const keepUntranslated = [
                      'Regn. Number',
                      'Chassis No.',
                      'Engine No.',
                      'Date of Regn.',
                      'Regn. Validity',
                      'Tax Up To'
                    ].includes(label);
                    return (
                      <div key={label} className="bg-[#FAF8F5] p-3 rounded-xl border border-[#E3DBD0] flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 min-w-0 overflow-hidden">
                        <span className="text-[11px] text-[#6B665F] font-medium break-words">{label}</span>
                        <span className={`font-bold text-[#111111] sm:text-right break-words ${keepUntranslated ? 'notranslate' : ''}`}>{value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Key Info, Price & Instant Lead Booking (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E3DBD0] shadow-sm space-y-6">
              <div>
                <div className="text-[10px] font-bold text-[#2E7D32] uppercase tracking-wider mb-1 flex items-center gap-1.5 flex-wrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]"></span>
                  <span>Auto &amp; Agro Consultancy Certified</span>
                  <span className="text-[#E3DBD0]">•</span>
                  <span>{brand}</span>
                  {modelYear && <span>• {modelYear} Model</span>}
                  {product.status && product.status !== 'available' && (
                    <span className={`ml-2 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      product.status === 'sold'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : product.status === 'reserved'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}>
                      {product.status === 'sold' ? '🔴 Sold Out' : product.status === 'reserved' ? '🟡 Reserved' : '🔵 Under Inspection'}
                    </span>
                  )}
                </div>
                <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#111111] tracking-tight">
                  {title}
                </h1>
              </div>

              {product.status && product.status !== 'available' && (
                <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold ${
                  product.status === 'sold'
                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                    : product.status === 'reserved'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-blue-50 text-blue-800 border-blue-200'
                }`}>
                  <span>
                    {product.status === 'sold'
                      ? '⚠️ Notice: This vehicle has been SOLD OUT and is not available in current stock.'
                      : product.status === 'reserved'
                      ? '⚠️ Notice: This vehicle is currently RESERVED / BOOKED by a customer.'
                      : 'ℹ️ Notice: This vehicle is currently undergoing mechanical inspection.'}
                  </span>
                  <Link to="/products" className="underline hover:text-black shrink-0">
                    Browse Available Stock &rarr;
                  </Link>
                </div>
              )}

              {/* Price Box */}
              <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#6B665F] tracking-wider">Fixed Yard Price</span>
                  <div className="font-heading font-black text-2xl sm:text-3xl text-[#111111] notranslate">
                    {formatINR(price)}
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#111111] bg-[#EAE3D7] px-3 py-1 rounded-full border border-[#DCD4C7]">
                  No Brokerage
                </span>
              </div>

              {/* Quick Specs Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                {kmOrHours && (
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0] flex items-center gap-2 min-w-0 overflow-hidden">
                    <Gauge className="w-4 h-4 text-[#6B665F] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-[#6B665F] leading-tight">Usage / Run</div>
                      <div className="font-bold text-[#111111] leading-tight break-words notranslate">{kmOrHours}</div>
                    </div>
                  </div>
                )}

                {hpPower && (
                  <div
                    title="HP (Horsepower) measures the engine's power output and pulling capacity."
                    className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0] flex items-center gap-2 min-w-0 overflow-hidden"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[9px] font-bold flex items-center justify-center shrink-0 notranslate">HP</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-[#6B665F] leading-tight">Engine Power</div>
                      <div className="font-bold text-[#111111] leading-tight break-words notranslate">{hpPower}</div>
                      <div className="text-[9px] text-[#8C857B] leading-tight mt-0.5 break-words">Horsepower (Engine Output)</div>
                    </div>
                  </div>
                )}

                {fuelType && (
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0] flex items-center gap-2 min-w-0 overflow-hidden">
                    <Fuel className="w-4 h-4 text-[#6B665F] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-[#6B665F] leading-tight">Fuel Type</div>
                      <div className="font-bold text-[#111111] leading-tight break-words">{fuelType}</div>
                    </div>
                  </div>
                )}

                {rtoPassing && (
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0] flex items-center gap-2 min-w-0 overflow-hidden">
                    <MapPin className="w-4 h-4 text-[#6B665F] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-[#6B665F] leading-tight">RTO Registration</div>
                      <div className="font-bold text-[#111111] leading-tight break-words truncate notranslate">{rtoPassing}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <h4 className="font-heading font-bold text-[10px] uppercase tracking-wider text-[#6B665F] mb-2">
                  Consultant Notes &amp; Vehicle History
                </h4>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  {description || 'This machine has been fully verified at Balaji Inspection Yard. Tested under operational loads with clear title documents and instant RTO transfer support.'}
                </p>
              </div>

              {/* Direct Instant Action CTAs */}
              <div className="space-y-3 pt-2">
                <a
                  href={`https://wa.me/919865899228?text=${waMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs uppercase tracking-wider px-4 py-3.5 rounded-full shadow-sm flex items-center justify-center gap-2 text-center leading-snug transition-all"
                >
                  <MessageSquare className="w-4 h-4 shrink-0 fill-current" />
                  <span>Chat on WhatsApp for Yard Inspection</span>
                </a>

                <a
                  href="tel:+919865899228"
                  className="group w-full bg-[#FAF8F5] hover:bg-[#2E7D32] text-[#111111] hover:text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5 rounded-full border border-[#E3DBD0] hover:border-[#2E7D32] flex items-center justify-center gap-3 text-center leading-snug transition-colors"
                >
                  <PhoneCall className="w-4 h-4 shrink-0 text-[#2E7D32] group-hover:text-white transition-colors" />
                  <span className="flex flex-col items-center">
                    <span>Call Balaji Desk</span>
                    <span className="notranslate flex flex-col sm:flex-row sm:items-center sm:gap-1.5">
                      <span className="whitespace-nowrap">+91 98658 99228</span>
                      <span className="hidden sm:inline">/</span>
                      <span className="whitespace-nowrap">+91 88706 88998</span>
                    </span>
                  </span>
                </a>
              </div>

              {/* Inline Yard Visit Enquiry Form */}
              <div className="pt-4 border-t border-[#E3DBD0]">
                <h4 className="font-heading font-bold text-[#111111] text-sm mb-1">
                  Book a Yard Inspection / Hold Request
                </h4>
                <p className="text-[11px] text-[#6B665F] mb-3">
                  Leave your number and our consultant will reserve this vehicle for 24 hours.
                </p>

                {enquirySuccess ? (
                  <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#E3DBD0] text-center text-xs text-[#111111] font-bold">
                    ✓ Your inspection request has been logged! Our team will call you shortly.
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} noValidate className="space-y-2.5">
                    <div>
                      <input
                        type="text"
                        required
                        placeholder="Your Name *"
                        value={enquiryName}
                        onChange={(e) => {
                          setEnquiryName(e.target.value);
                          if (enquiryErrors.name) setEnquiryErrors(prev => ({ ...prev, name: '' }));
                        }}
                        aria-invalid={Boolean(enquiryErrors.name)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          enquiryErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {enquiryErrors.name && <p className="text-[11px] text-red-600 mt-1 font-medium">{enquiryErrors.name}</p>}
                    </div>
                    <div>
                      <input
                        type="tel"
                        required
                        maxLength={14}
                        placeholder="Mobile / WhatsApp Number *"
                        value={enquiryPhone}
                        onChange={(e) => {
                          setEnquiryPhone(e.target.value);
                          if (enquiryErrors.phone) setEnquiryErrors(prev => ({ ...prev, phone: '' }));
                        }}
                        aria-invalid={Boolean(enquiryErrors.phone)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          enquiryErrors.phone ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {enquiryErrors.phone && <p className="text-[11px] text-red-600 mt-1 font-medium">{enquiryErrors.phone}</p>}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Your City / District"
                        value={enquiryCity}
                        onChange={(e) => {
                          setEnquiryCity(e.target.value);
                          if (enquiryErrors.city) setEnquiryErrors(prev => ({ ...prev, city: '' }));
                        }}
                        aria-invalid={Boolean(enquiryErrors.city)}
                        className={`w-full text-xs bg-[#FAF8F5] border rounded-xl px-3 py-2.5 text-[#111111] focus:bg-white focus:outline-none focus:ring-1 ${
                          enquiryErrors.city ? 'border-red-500 focus:ring-red-500' : 'border-[#E3DBD0] focus:ring-[#111111]'
                        }`}
                      />
                      {enquiryErrors.city && <p className="text-[11px] text-red-600 mt-1 font-medium">{enquiryErrors.city}</p>}
                    </div>
                    {enquiryErrorMsg && (
                      <p className="text-[11px] text-red-600 font-medium">{enquiryErrorMsg}</p>
                    )}
                    <button
                      type="submit"
                      disabled={submittingEnquiry}
                      className="w-full bg-[#2E7D32] hover:bg-[#236628] text-white font-bold text-xs uppercase tracking-wider px-4 py-3 rounded-full shadow-sm transition-colors flex items-center justify-center gap-2 text-center leading-snug"
                    >
                      <Send className="w-3.5 h-3.5 shrink-0" />
                      <span>{submittingEnquiry ? 'Submitting...' : 'Request Inspection Callback'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
