import { useCallback, useEffect, useRef, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import api from './services/api';
import { QUESTS } from './data/landingData';
import SignatureBookCanvas from './components/SignatureBookCanvas';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import DiscoverSection from './components/DiscoverSection';
import ExperienceSection from './components/ExperienceSection';
import AuthorSection from './components/AuthorSection';
import ReadYourWaySection from './components/ReadYourWaySection';
import DiverseVoicesSection from './components/DiverseVoicesSection';
import JoinGuildSection from './components/JoinGuildSection';
import Footer from './components/Footer';
import AuthPortal from './components/AuthPortal';
import AuthRecoveryPage from './components/AuthRecoveryPage';
import AccountSanctuaryPage from './components/AccountSanctuaryPage';
import LoginVideoIntro from './components/LoginVideoIntro';
import ReaderDashboard from './components/ReaderDashboard';
import ExploreBooksPage from './components/ExploreBooksPage';
import AmbienceSelectionView from './components/AmbienceSelectionView';
import BookReadingSanctuaryPage from './components/BookReadingSanctuaryPage';
import FantasyRackView from './components/FantasyRackView';
import ShortsPage from './components/ShortsPage';
import WorldLibraryRackPage from './components/WorldLibraryRackPage';
import AdminArchivePage from './components/AdminArchivePage';
import AdminConsolePage from './components/AdminConsolePage';
import AdminDashboard from './components/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import LegalDocumentPage from './components/LegalDocumentPage';
import { AuthProvider } from './context/AuthContext';
import { ReadingFlowProvider } from './context/ReadingFlowContext';
import { ThemeProvider } from './context/ThemeContext';

gsap.registerPlugin(ScrollTrigger);

function LandingExperience() {
  const [backendStatus, setBackendStatus] = useState('Checking');
  const [activeQuestIndex, setActiveQuestIndex] = useState(0);
  const [activeTint, setActiveTint] = useState('#E5C158');
  const [ambienceMode, setAmbienceMode] = useState('candlelight');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const scrollProgressRef = useRef(0);
  const lenisRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => setReducedMotion(e.matches);

    window.addEventListener('resize', handleResize, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  useEffect(() => {
    api
      .get('/health')
      .then(() => setBackendStatus('Connected'))
      .catch(() => setBackendStatus('Disconnected'));
  }, []);

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    updateProgress();

    if (reducedMotion) {
      window.addEventListener('scroll', updateProgress, { passive: true });
      return () => window.removeEventListener('scroll', updateProgress);
    }

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      wheelMultiplier: 0.85,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', () => {
      updateProgress();
      ScrollTrigger.update();
    });

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const sections = document.querySelectorAll('[data-quest-index]');
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-quest-index'));
            if (!Number.isNaN(idx)) {
              setActiveQuestIndex(idx);
            }
          }
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback(
    (targetId) => {
      const el = document.getElementById(targetId);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: -64 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const activeSectionId = QUESTS[activeQuestIndex]?.id || 'home';

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#0B0A0C] via-[#121113] to-[#0B0A0C] text-[#F4EFE6]">
      {/* Persistent Signature 3D Open Book + Radial Light */}
      <SignatureBookCanvas
        scrollProgressRef={scrollProgressRef}
        activeTint={activeTint}
        ambienceMode={ambienceMode}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      {/* Sticky Glassmorphic Navigation */}
      <Navbar activeSection={activeSectionId} onNavigate={scrollToSection} />

      {/* Eight Sequential Cinematic Quests */}
      <main className="relative">
        <HeroSection
          onExplore={() => scrollToSection('discover')}
          reducedMotion={reducedMotion}
        />
        <DiscoverSection
          onTintChange={setActiveTint}
          reducedMotion={reducedMotion}
        />
        <ExperienceSection
          ambienceMode={ambienceMode}
          onToggleAmbience={setAmbienceMode}
          reducedMotion={reducedMotion}
        />
        <AuthorSection reducedMotion={reducedMotion} />
        <ReadYourWaySection reducedMotion={reducedMotion} />
        <DiverseVoicesSection
          onTintChange={setActiveTint}
          reducedMotion={reducedMotion}
        />
        <JoinGuildSection reducedMotion={reducedMotion} />
      </main>

      <Footer
        backendStatus={backendStatus}
        onBackToTop={() => scrollToSection('home')}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ReadingFlowProvider>
          <Routes>
          <Route path="/" element={<LandingExperience />} />
          <Route element={<AuthPortal />}>
            <Route path="/login" element={null} />
            <Route path="/signup" element={null} />
            <Route path="/admin/login" element={null} />
            <Route path="/admin/signup" element={null} />
          </Route>
          <Route path="/forgot-password" element={<AuthRecoveryPage mode="forgot" />} />
          <Route path="/reset-password" element={<AuthRecoveryPage mode="reset" />} />
          <Route path="/verify-email" element={<AuthRecoveryPage mode="verify" />} />
          <Route path="/legal/terms" element={<LegalDocumentPage key="terms" policySlug="terms" />} />
          <Route path="/legal/privacy" element={<LegalDocumentPage key="privacy" policySlug="privacy" />} />
          <Route
            path="/welcome"
            element={
              <ProtectedRoute>
                <LoginVideoIntro />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <ReaderDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explore"
            element={
              <ProtectedRoute>
                <ExploreBooksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explore-books"
            element={
              <ProtectedRoute>
                <ExploreBooksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explore/ambience"
            element={
              <ProtectedRoute>
                <AmbienceSelectionView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ambience"
            element={
              <ProtectedRoute>
                <AmbienceSelectionView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reading"
            element={
              <ProtectedRoute>
                <BookReadingSanctuaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sanctuary-reading"
            element={
              <ProtectedRoute>
                <BookReadingSanctuaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shorts"
            element={
              <ProtectedRoute>
                <ShortsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fantasy-rack"
            element={
              <ProtectedRoute>
                <FantasyRackView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/explore/world/:worldSlug"
            element={
              <ProtectedRoute>
                <WorldLibraryRackPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/author"
            element={
              <ProtectedRoute allowedRoles={['AUTHOR', 'ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/author-dashboard"
            element={
              <ProtectedRoute allowedRoles={['AUTHOR', 'ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminConsolePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/console"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminConsolePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/archive"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminArchivePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sanctuary"
            element={
              <ProtectedRoute>
                <AccountSanctuaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountSanctuaryPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<LandingExperience />} />
          </Routes>
        </ReadingFlowProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
