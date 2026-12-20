import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.sribalajiautoconsulting.com';

const ROUTE_META = {
  '/': {
    title: 'Sri Balaji Auto & Agro Consultancy | Top Used Tractors, Cars & Trucks Across Tamil Nadu & India',
    description:
      'Certified pre-owned tractors, utility cars, commercial trucks, and agro equipments serving all 38 districts of Tamil Nadu and pan-India. 120-point inspection and verified RTO RC/NOC transfer.',
    keywords:
      'top 10 tractor dealer Tamil Nadu, second hand tractor all districts Tamil Nadu, Chennai Coimbatore Madurai Trichy Salem Erode Namakkal Vellore Thanjavur Tirunelveli Tiruppur Dharmapuri Krishnagiri Karur, pre-owned cars commercial trucks India, Sri Balaji Auto Consulting'
  },
  '/products': {
    title: 'Available Vehicle Stock | Used Tractors, Cars & Trucks for All Districts in Tamil Nadu',
    description:
      'Browse certified pre-owned tractors, cars, trucks, and agro equipments at Sri Balaji Yard with delivery & RTO transfer across all districts of Tamil Nadu and India.',
    keywords:
      'used tractor stock all districts Tamil Nadu, second hand Mahindra Swaraj John Deere Chennai Coimbatore Madurai Trichy Salem Erode Namakkal Thanjavur Tirunelveli, commercial trucks Tamil Nadu, Balaji Yard stock'
  },
  '/about': {
    title: 'About Sri Balaji Auto & Agro Consultancy | Serving All Districts of Tamil Nadu & India',
    description:
      'Trusted tractor and utility vehicle consultancy serving all 38 districts of Tamil Nadu & pan-India with 120-point mechanical inspection and interstate RTO RC/NOC transfer.',
    keywords:
      'best auto consultancy Tamil Nadu all districts, trusted tractor dealer Tamil Nadu, top 10 agro consultancy India, RTO NOC RC transfer Tamil Nadu'
  },
  '/quotation': {
    title: 'Sell Tractor or Car / Get Price Quote | All Districts in Tamil Nadu & India',
    description:
      'Sell your tractor, car, or truck at fair market value or request a buy price quote on available stock across all districts of Tamil Nadu and pan-India.',
    keywords:
      'sell used tractor all districts Tamil Nadu, tractor valuation Chennai Coimbatore Madurai Trichy Salem Erode, buy price quote second hand tractor, instant cash tractor sale India'
  },
  '/contact': {
    title: 'Contact & Yard Location (Erode) | Sri Balaji Auto & Agro Consultancy',
    description:
      'Visit Sri Balaji Auto & Agro Consultancy at Near Erode Outer Ring Rd, Rangampalayam, Erode, Tamil Nadu 638009 or call +91 98658 99228 / +91 88706 88998 for vehicle enquiries and RTO transfer across all districts of Tamil Nadu.',
    keywords:
      'Sri Balaji Auto Consultancy phone, tractor dealer contact all districts Tamil Nadu, Chennai Coimbatore Madurai Trichy Salem Erode Namakkal Vellore Thanjavur Tirunelveli'
  }
};

const upsertMeta = (attrName, attrValue, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

export const SeoHead = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const meta = ROUTE_META[cleanPath] || ROUTE_META['/'];

    if (!pathname.startsWith('/products/')) {
      document.title = isAdmin
        ? 'Staff Portal | Sri Balaji Auto & Agro Consultancy'
        : meta.title;
      upsertMeta('name', 'description', meta.description);
      upsertMeta('name', 'keywords', meta.keywords);
      upsertMeta('property', 'og:title', meta.title);
      upsertMeta('property', 'og:description', meta.description);
      upsertMeta('name', 'twitter:title', meta.title);
      upsertMeta('name', 'twitter:description', meta.description);
    }

    const canonicalUrl = `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertCanonical(canonicalUrl);
    upsertMeta('name', 'robots', isAdmin ? 'noindex, nofollow' : 'index, follow');
  }, [pathname]);

  return null;
};

export default SeoHead;
