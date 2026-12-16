import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.sribalajiautoconsulting.com';

const ROUTE_META = {
  '/': {
    title: 'Sri Balaji Auto & Agro Consultancy | Certified Tractors, Cars, Trucks & Agro Equipments',
    description:
      'Certified pre-owned tractors, utility cars, commercial trucks, and agro equipments across India. 120-point mechanical inspection, verified RTO RC/NOC transfer, and direct yard pricing.'
  },
  '/products': {
    title: 'Available Vehicle Stock | Sri Balaji Auto & Agro Consultancy',
    description:
      'Browse available pre-owned tractors, cars, trucks, and agro equipments at Sri Balaji Yard. Compare prices, RC Book details, and book a yard inspection.'
  },
  '/about': {
    title: 'About Us | Sri Balaji Auto & Agro Consultancy',
    description:
      'Learn about Sri Balaji Auto & Agro Consultancy — 120-point mechanical verification, honest yard pricing, and pan-India RTO RC & NOC transfer support.'
  },
  '/quotation': {
    title: 'Sell Vehicle or Request Price Quote | Sri Balaji Auto & Agro Consultancy',
    description:
      'Get an instant market valuation to sell your tractor or car, request a buy price quote on available stock, or book RTO valuation assistance.'
  },
  '/contact': {
    title: 'Contact & Yard Location | Sri Balaji Auto & Agro Consultancy',
    description:
      'Visit Sri Balaji Auto & Agro Consultancy on Salem-Coimbatore NH or call +91 81243 36369 for vehicle enquiries, yard visits, and RTO transfer help.'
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
