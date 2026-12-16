import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.sribalajiautoconsulting.com';

const ROUTE_META = {
  '/': {
    title: 'Sri Balaji Auto & Agro Consultancy | Top Used Tractors, Cars & Trucks in Salem, Tamil Nadu',
    description:
      'Certified pre-owned tractors, utility cars, commercial trucks, and agro equipments across Salem, Coimbatore, Erode, Namakkal, Tamil Nadu & India. 120-point inspection and verified RTO RC/NOC transfer.',
    keywords:
      'top 10 tractor dealer Tamil Nadu, best second hand tractor yard Salem, used tractor Coimbatore Erode Namakkal, pre-owned cars Tamil Nadu, commercial trucks India, Sri Balaji Auto Consulting'
  },
  '/products': {
    title: 'Available Vehicle Stock | Top Used Tractors, Cars & Trucks in Tamil Nadu',
    description:
      'Browse certified pre-owned tractors, cars, trucks, and agro equipments at Sri Balaji Yard (Salem–Coimbatore NH, Tamil Nadu). Compare prices, RC Book details, and book an inspection.',
    keywords:
      'used tractor stock Tamil Nadu, second hand Mahindra Swaraj John Deere Salem, top 10 used tractors Coimbatore Erode, used commercial trucks Tamil Nadu, Balaji Yard stock'
  },
  '/about': {
    title: 'About Sri Balaji Auto & Agro Consultancy | Salem, Tamil Nadu',
    description:
      'Trusted tractor and utility vehicle consultancy serving Salem, Coimbatore, Erode, Namakkal, Dharmapuri, and all of Tamil Nadu & India with 120-point inspection and RTO transfer.',
    keywords:
      'best auto consultancy Tamil Nadu, trusted tractor dealer Salem, top 10 agro consultancy India, RTO NOC RC transfer Salem Coimbatore'
  },
  '/quotation': {
    title: 'Sell Tractor or Car / Get Price Quote | Salem, Tamil Nadu & India',
    description:
      'Sell your tractor, car, or truck at fair market value or request a buy price quote on available stock in Salem, Coimbatore, Erode, Tamil Nadu & pan-India.',
    keywords:
      'sell used tractor Tamil Nadu, tractor valuation Salem Coimbatore, buy price quote second hand tractor, instant cash tractor sale India'
  },
  '/contact': {
    title: 'Contact & Yard Location (Salem–Coimbatore NH) | Sri Balaji Auto & Agro Consultancy',
    description:
      'Visit Sri Balaji Auto & Agro Consultancy on Salem-Coimbatore NH, Tamil Nadu or call +91 81243 36369 for vehicle enquiries, yard visits, and pan-India RTO transfer.',
    keywords:
      'Sri Balaji yard Salem address, tractor dealer contact Coimbatore Erode Namakkal, Tamil Nadu used tractor showroom phone'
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
