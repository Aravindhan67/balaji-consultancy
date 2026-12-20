import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { AuthProvider } from './context/AuthContext';
import { UserAuthProvider } from './context/UserAuthContext';
import { PreloaderContext } from './context/PreloaderContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppPill } from './components/WhatsAppPill';
import { ScrollToTop } from './components/ScrollToTop';
import { SeoHead } from './components/SeoHead';
import { GoogleAnalytics } from './components/GoogleAnalytics';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileSideDrawer } from './components/MobileSideDrawer';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { Quotation } from './pages/Quotation';
import { Contact } from './pages/Contact';
import { Account } from './pages/Account';
import { AdminLogin } from './pages/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';

function AppContent() {
  const location = useLocation();
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);

  // Is this an administrative route (/admin or /admin/login)?
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#F5F1EB] text-[#111111] font-sans selection:bg-[#2E7D32] selection:text-white">
      {/* Public Top Navbar - Hidden on Admin Portal */}
      {!isAdminRoute && (
        <Navbar onOpenSideDrawer={() => setSideDrawerOpen(true)} />
      )}

      {/* Public Mobile Drawer - Hidden on Admin Portal */}
      {!isAdminRoute && (
        <MobileSideDrawer 
          isOpen={sideDrawerOpen} 
          onClose={() => setSideDrawerOpen(false)} 
        />
      )}

      {/* Main Content Area with Smooth Animated Page Transitions */}
      <main className={`flex-1 ${!isAdminRoute ? 'pb-16 lg:pb-0' : 'pb-6'}`}>
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/quotation" element={<Quotation />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/account" element={<Account />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </ErrorBoundary>
      </main>

      {/* Public Footer - Hidden on Admin Portal */}
      {!isAdminRoute && <Footer />}

      {/* Floating WhatsApp Action Pill - Hidden on Admin Portal */}
      {!isAdminRoute && <WhatsAppPill phoneNumber="919865899228" />}

      {/* Mobile App-like Bottom Navigation Bar - Hidden on Admin Portal */}
      {!isAdminRoute && (
        <MobileBottomNav onOpenSideDrawer={() => setSideDrawerOpen(true)} />
      )}
    </div>
  );
}

export function App() {
  const [loading, setLoading] = useState(true);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <UserAuthProvider>
          <PreloaderContext.Provider value={{ isPreloading: loading }}>
            <LayoutGroup>
              <AnimatePresence>
                {loading && <Preloader key="preloader" onFinish={() => setLoading(false)} />}
              </AnimatePresence>
              <Router>
                <ScrollToTop />
                <SeoHead />
                <GoogleAnalytics />
                <AppContent />
              </Router>
            </LayoutGroup>
          </PreloaderContext.Provider>
        </UserAuthProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
