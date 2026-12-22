import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.sribalajiautoconsulting.com';

const ROUTE_META = {
  '/': {
    title: 'Second Hand Tractor Seller Erode | Sri Balaji',
    description:
      'Trusted second hand tractor seller in Erode, Tamil Nadu. Buy or sell used tractors, cars & trucks with 120-point inspection & RTO RC transfer.',
    keywords:
      'second hand tractor seller, used tractor seller Tamil Nadu, buy and sell old tractors Erode, top 10 tractor dealer Tamil Nadu, second hand tractor all districts Tamil Nadu, Chennai Coimbatore Madurai Trichy Salem Erode Namakkal Vellore Thanjavur Tirunelveli Tiruppur Dharmapuri Krishnagiri Karur, pre-owned cars commercial trucks India, Sri Balaji Auto Consulting'
  },
  '/products': {
    title: 'Used Vehicle Stock - Sri Balaji Auto & Agro',
    description:
      'Browse certified used tractors, cars, trucks & agro equipment at Sri Balaji Yard, Erode. Fast delivery & RTO transfer across Tamil Nadu.',
    keywords:
      'used tractor stock all districts Tamil Nadu, second hand Mahindra Swaraj John Deere Chennai Coimbatore Madurai Trichy Salem Erode Namakkal Thanjavur Tirunelveli, commercial trucks Tamil Nadu, Balaji Yard stock'
  },
  '/about': {
    title: 'About Us - Sri Balaji Auto & Agro Consultancy',
    description:
      'Trusted auto & agro consultancy in Erode serving all 38 districts of Tamil Nadu with 120-point inspection and verified RTO RC/NOC transfer.',
    keywords:
      'best auto consultancy Tamil Nadu all districts, trusted tractor dealer Tamil Nadu, top 10 agro consultancy India, RTO NOC RC transfer Tamil Nadu'
  },
  '/quotation': {
    title: 'Sell Old Tractor & Get Quote | Sri Balaji Erode',
    description:
      'Looking for a second hand tractor seller or buyer? Get an instant quote to sell your old tractor, car, or truck across Tamil Nadu.',
    keywords:
      'second hand tractor seller, sell used tractor all districts Tamil Nadu, tractor valuation Chennai Coimbatore Madurai Trichy Salem Erode, buy price quote second hand tractor, instant cash tractor sale India'
  },
  '/contact': {
    title: 'Contact Erode Yard - Sri Balaji Auto & Agro',
    description:
      'Visit Sri Balaji Auto & Agro Consultancy in Rangampalayam, Erode or call +91 98658 99228 for vehicle enquiries and RTO transfer support.',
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
