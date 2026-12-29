import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Fuel, Calendar, Gauge, ArrowRight, MessageSquare, MapPin } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { resolveImageUrl, optimizeCloudinaryUrl } from '../utils/imageUrl';

export const ProductCard = ({ product }) => {
  if (!product) return null;

  const {
    _id,
    title = '',
    category = 'tractor',
    brand = '',
    modelYear,
    price = 0,
    kmOrHours,
    fuelType,
    rtoPassing,
    hpPower,
    images = []
  } = product;

  const getDefaultFallbackImage = () => {
    if (category === 'tractor') {
      const lowerTitle = ((title || '') + ' ' + (brand || '')).toLowerCase();
      if (lowerTitle.includes('john deere')) return '/static-uploads/tractor-john-deere-5050.jpg';
      if (lowerTitle.includes('swaraj')) return '/static-uploads/tractor-swaraj-855.jpg';
      if (lowerTitle.includes('massey')) return '/static-uploads/tractor-massey-241.jpg';
      if (lowerTitle.includes('sonalika')) return '/static-uploads/tractor-sonalika-745.jpg';
      if (lowerTitle.includes('eicher')) return '/static-uploads/tractor-eicher-380.jpg';
      return '/static-uploads/tractor-mahindra-575.jpg';
    }
    if (category === 'car') {
      const lowerTitle = ((title || '') + ' ' + (brand || '')).toLowerCase();
      if (lowerTitle.includes('swift')) return '/static-uploads/car-maruti-swift.jpg';
      if (lowerTitle.includes('i20')) return '/static-uploads/car-hyundai-i20.jpg';
      if (lowerTitle.includes('nexon')) return '/static-uploads/car-tata-nexon.jpg';
      if (lowerTitle.includes('innova')) return '/static-uploads/car-toyota-innova.jpg';
      return '/static-uploads/car-mahindra-bolero.jpg';
    }
    if (category === 'truck') {
      return '/static-uploads/truck-tata-407.jpg';
    }
    if (category === 'agro_equipment') {
      return '/static-uploads/equip-rotavator.jpg';
    }
    return '/static-uploads/tractor-mahindra-575.jpg';
  };

  const rawImage = images && images.length > 0 ? images[0] : getDefaultFallbackImage();
  const imageUrl = optimizeCloudinaryUrl(resolveImageUrl(rawImage), { width: 640, height: 400, crop: 'fill' });

  const categoryLabel =
    category === 'tractor' ? 'Tractor' :
    category === 'car' ? 'Car' :
    category === 'truck' ? 'Truck' :
    category === 'agro_equipment' ? 'Agriculture Equipment' : 'Vehicle';

  const isEquipment = category === 'agro_equipment';
  const waMessage = encodeURIComponent(
    isEquipment
      ? `Hello Balaji Consultancy! I am interested in: ${title} (${brand}). Is it currently available at your yard?`
      : `Hello Balaji Consultancy! I am interested in: ${title} (${hpPower ? hpPower + ' • ' : ''}${formatINR(price, false)}). Is it currently available for inspection at your yard?`
  );

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-[#E3DBD0] flex flex-col justify-between transition-all duration-200 hover:border-[#2E7D32]/60 hover:shadow-md">
      {/* Vehicle Photo */}
      <Link
        to={`/products/${_id}`}
        aria-label={`View details for ${title}`}
        className="relative aspect-[16/10] bg-[#FAF8F5] overflow-hidden block"
      >
        <img
          src={imageUrl}
          alt={title}
          width="640"
          height="400"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          loading="lazy"
          onError={(e) => {
            const fallback = resolveImageUrl(getDefaultFallbackImage());
            if (e.target.src !== fallback) {
              e.target.src = fallback;
            }
          }}
        />
        <span className="absolute top-3 left-3 bg-white/95 text-[#111111] text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-[#E3DBD0]">
          {categoryLabel}
        </span>

        {product.status && product.status !== 'available' && (
          <span className={`absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
            product.status === 'sold'
              ? 'bg-rose-600 text-white'
              : product.status === 'reserved'
              ? 'bg-amber-500 text-white'
              : 'bg-blue-600 text-white'
          }`}>
            {product.status === 'sold' ? 'Sold Out' : product.status === 'reserved' ? 'Reserved' : 'Under Inspection'}
          </span>
        )}
      </Link>

      {/* Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between bg-white">
        <div>
          {/* Brand, Year & Verified Label */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B665F] mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-[#111111] truncate notranslate">{brand}</span>
              {!isEquipment && modelYear && (
                <span className="flex items-center gap-1 text-[#6B665F] shrink-0 notranslate">
                  <Calendar className="w-3 h-3" />
                  {modelYear}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2E7D32] shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </span>
          </div>

          {/* Title */}
          <Link to={`/products/${_id}`} className="block">
            <h3 className="font-heading font-semibold text-[#111111] text-[15px] leading-snug group-hover:text-[#2E7D32] transition-colors line-clamp-2">
              {title}
            </h3>
          </Link>

          {/* Key Specs (Vehicles only) */}
          {!isEquipment && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-3 pt-3 border-t border-[#F0EBE3] text-xs text-[#5C564F]">
            {kmOrHours && (
              <div className="flex items-center gap-1.5 truncate">
                <Gauge className="w-3.5 h-3.5 text-[#5C564F] shrink-0" />
                <span className="truncate">{kmOrHours}</span>
              </div>
            )}
            {hpPower && (
              <div className="flex items-center gap-1.5 truncate notranslate">
                <span className="text-[10px] font-semibold text-[#5C564F] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E3DBD0] shrink-0">
                  HP
                </span>
                <span className="truncate">{hpPower}</span>
              </div>
            )}
            {fuelType && (
              <div className="flex items-center gap-1.5 truncate">
                <Fuel className="w-3.5 h-3.5 text-[#5C564F] shrink-0" />
                <span className="truncate">{fuelType}</span>
              </div>
            )}
            {rtoPassing && (
              <div className="flex items-center gap-1.5 truncate notranslate">
                <MapPin className="w-3.5 h-3.5 text-[#5C564F] shrink-0" />
                <span className="truncate">{typeof rtoPassing === 'string' ? rtoPassing.split(' ')[0] : rtoPassing}</span>
              </div>
            )}
          </div>
          )}
        </div>

        {/* Price & Actions Footer */}
        <div className="mt-4 pt-3 border-t border-[#F0EBE3] flex flex-wrap items-center justify-between gap-2">
          {!isEquipment ? (
            <div className="min-w-0">
              <span className="text-[11px] text-[#6B665F] block truncate">Yard Price</span>
              <div className="font-heading font-bold text-lg text-[#111111] whitespace-nowrap notranslate">
                {formatINR(price)}
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#2E7D32] truncate block">Enquire for Price</span>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <a
              href={`https://wa.me/919865899228?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-[#FAF8F5] text-[#111111] hover:bg-[#2E7D32] hover:text-white border border-[#E3DBD0] hover:border-[#2E7D32] flex items-center justify-center shrink-0 transition-colors"
              title="Quick WhatsApp Enquiry"
              aria-label={`WhatsApp enquiry for ${title}`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span className="sr-only">WhatsApp enquiry for {title}</span>
            </a>

            <Link
              to={`/products/${_id}`}
              className="group/btn inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#2E7D32] hover:bg-[#236628] text-white px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Details</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
