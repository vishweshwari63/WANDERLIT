import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import BrandLogo from './BrandLogo';
import termsFallback from '../data/termsFallback.json';
import privacyFallback from '../data/privacyFallback.json';

const FALLBACK_BY_SLUG = {
  terms: termsFallback,
  privacy: privacyFallback,
};

export default function LegalDocumentPage({ policySlug = 'terms' }) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const fallbackDoc = FALLBACK_BY_SLUG[policySlug] || termsFallback;
  const [policyDoc, setPolicyDoc] = useState(fallbackDoc);
  const [sourceMode, setSourceMode] = useState('loading');
  const [activeSectionId, setActiveSectionId] = useState(
    fallbackDoc.sections[0]?.id || ''
  );
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const isTerms = policySlug === 'terms';
  const relatedTitle = isTerms ? 'Privacy Policy' : 'Terms & Conditions';
  const relatedPath = isTerms ? '/legal/privacy' : '/legal/terms';

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await api.get(`/policies/${policySlug}`);
        if (active && res.data?.sections?.length) {
          setPolicyDoc(res.data);
          setSourceMode('database');
        }
      } catch {
        if (active) {
          setSourceMode('offline');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [policySlug]);

  // Scroll to hash anchor when navigating to e.g. /legal/terms#copyright or /legal/terms#refunds
  useEffect(() => {
    const hash = location.hash?.replace('#', '');
    if (hash) {
      const target = document.getElementById(hash);
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
          setActiveSectionId(hash);
        }, 80);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [policySlug, location.hash, policyDoc, prefersReducedMotion]);

  // Highlight active section in Table of Contents while scrolling
  useEffect(() => {
    const sections = policyDoc?.sections || [];
    if (!sections.length) return undefined;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
          }
        });
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [policyDoc]);

  const scrollToSection = (sectionId) => {
    setMobileTocOpen(false);
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    setActiveSectionId(sectionId);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B0A0C] via-[#121015] to-[#0B0A0C] text-[#F5F2EB] font-body">
      {/* Editorial Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5C158]/20 bg-[#0B0A0C]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 py-3">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 group"
              aria-label="WANDERLIT Home"
            >
              <BrandLogo className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" glow />
              <span className="font-logo text-base sm:text-lg font-bold tracking-[0.22em] text-[#E5C158]">
                WANDERLIT
              </span>
            </Link>

            <span className="hidden sm:inline-block h-4 w-px bg-[#E5C158]/25" />

            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 font-quest text-[11px] uppercase tracking-[0.18em] text-[#9D8EC7] hover:text-[#E5C158] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
          </div>

          <nav aria-label="Legal navigation" className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/legal/terms"
              className={`rounded-full px-3.5 py-1.5 font-quest text-[11px] uppercase tracking-[0.15em] transition-colors ${isTerms
                  ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                  : 'text-[#F5F2EB]/75 hover:text-[#E5C158] border border-[#E5C158]/25'
                }`}
            >
              Terms
            </Link>
            <Link
              to="/legal/privacy"
              className={`rounded-full px-3.5 py-1.5 font-quest text-[11px] uppercase tracking-[0.15em] transition-colors ${!isTerms
                  ? 'bg-[#E5C158] text-[#0B0A0C] font-semibold'
                  : 'text-[#F5F2EB]/75 hover:text-[#E5C158] border border-[#E5C158]/25'
                }`}
            >
              Privacy
            </Link>
            <Link
              to="/signup"
              className="hidden md:inline-flex rounded-full px-4 py-1.5 font-quest text-[11px] uppercase tracking-[0.15em] text-[#E5C158] border border-[#E5C158]/40 hover:bg-[#3D101C]/45 transition-colors"
            >
              Join Guild
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative border-b border-[#E5C158]/15 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 15%, rgba(229, 193, 88, 0.14) 0%, rgba(61, 16, 28, 0.34) 46%, transparent 78%)',
          }}
        />

        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.6 }}
          className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158] glass-pill">
            {isTerms ? <FileText className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
            <span>WANDERLIT Legal Archive · Version {policyDoc.version}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F5F2EB] leading-[1.08]">
            {policyDoc.title}
          </h1>

          <p className="max-w-2xl text-base sm:text-lg text-[#9D8EC7] leading-relaxed">
            {policyDoc.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-quest uppercase tracking-[0.16em] text-[#F5F2EB]/75">
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-[#141015]/85 border border-[#E5C158]/25">
              <Calendar className="w-3.5 h-3.5 text-[#E5C158]" />
              Effective Date: {policyDoc.effectiveDate}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-[#141015]/85 border border-[#E5C158]/25">
              <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
              Last Updated: {policyDoc.lastUpdatedDate}
            </span>
            <span className="text-[11px] text-[#9D8EC7]">
              {policyDoc.sections.length} Sections ·{' '}
              {sourceMode === 'database' ? 'Live Policy Registry' : 'Published Baseline'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* Main Layout: Sticky TOC + Editorial Reading Column */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Mobile Collapsible Table of Contents */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileTocOpen((prev) => !prev)}
              className="w-full glass-panel rounded-2xl px-5 py-4 flex items-center justify-between text-left cursor-pointer"
              aria-expanded={mobileTocOpen}
            >
              <div>
                <p className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                  Document Sections
                </p>
                <p className="text-sm text-[#F5F2EB]/85 mt-0.5">
                  Jump to any of the {policyDoc.sections.length} sections
                </p>
              </div>
              {mobileTocOpen ? (
                <ChevronUp className="w-5 h-5 text-[#E5C158]" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#E5C158]" />
              )}
            </button>

            {mobileTocOpen && (
              <nav
                aria-label="Mobile table of contents"
                className="mt-2 glass-panel rounded-2xl p-4 max-h-80 overflow-y-auto space-y-1"
              >
                {policyDoc.sections.map((section) => {
                  const active = activeSectionId === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer ${active
                          ? 'bg-[#3D101C]/55 text-[#E5C158] border border-[#E5C158]/35'
                          : 'text-[#F5F2EB]/75 hover:text-[#E5C158]'
                        }`}
                    >
                      <span className="font-quest text-[#9D8EC7] mr-2">
                        {String(section.number).padStart(2, '0')}.
                      </span>
                      {section.title}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Desktop Sticky Table of Contents */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <nav
              aria-label="Table of contents"
              className="glass-panel rounded-2xl p-5 max-h-[calc(100vh-8rem)] overflow-y-auto space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[#E5C158]/20 pb-3">
                <span className="font-quest text-[11px] uppercase tracking-[0.22em] text-[#E5C158]">
                  Table of Contents
                </span>
                <span className="font-quest text-[10px] text-[#9D8EC7]">
                  v{policyDoc.version}
                </span>
              </div>

              <ul className="space-y-1">
                {policyDoc.sections.map((section) => {
                  const active = activeSectionId === section.id;
                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(section.id)}
                        className={`w-full text-left rounded-xl px-3 py-2 text-xs leading-snug transition-all cursor-pointer flex items-start gap-2 ${active
                            ? 'bg-[#3D101C]/55 text-[#E5C158] border border-[#E5C158]/35 font-medium'
                            : 'text-[#F5F2EB]/72 hover:text-[#E5C158] hover:bg-[#1A151C]/60'
                          }`}
                      >
                        <span className="font-quest text-[11px] text-[#9D8EC7] shrink-0 pt-0.5">
                          {String(section.number).padStart(2, '0')}
                        </span>
                        <span>{section.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Editorial Policy Document Content */}
          <article className="lg:col-span-8 space-y-8 max-w-3xl">
            {policyDoc.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 glass-panel rounded-2xl p-6 sm:p-8 space-y-4"
              >
                <div className="flex items-baseline gap-3 border-b border-[#E5C158]/15 pb-3">
                  <span className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158] shrink-0">
                    Section {String(section.number).padStart(2, '0')}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB]">
                    {section.number}. {section.title}
                  </h2>
                </div>

                <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-[#F5F2EB]/84">
                  {(section.paragraphs || []).map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1 pl-1">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-3 text-sm text-[#F5F2EB]/82 leading-relaxed"
                      >
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#E5C158] shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.importantClause && (
                  <div className="mt-3 rounded-xl border border-[#E5C158]/40 bg-gradient-to-r from-[#3D101C]/50 to-[#141015]/90 px-4 py-3.5 flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-[#E5C158] shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-[#FFF4D6] leading-relaxed font-medium">
                      {section.importantClause}
                    </p>
                  </div>
                )}
              </section>
            ))}

            {/* Internal Cross-Link & Bottom Actions */}
            <section className="glass-panel rounded-3xl p-6 sm:p-8 border-[#E5C158]/35 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                    Contact & Legal Inquiries
                  </p>
                  <p className="text-sm text-[#F5F2EB]/80 leading-relaxed">
                    Questions about these provisions, copyright notices, or privacy requests can be sent directly to our team:
                  </p>
                  <div className="space-y-1 text-xs text-[#9D8EC7]">
                    <p className="inline-flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#E5C158]" />
                      admin.wanderlit@gmail.com
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-quest text-[11px] uppercase tracking-[0.2em] text-[#E5C158]">
                    Related Legal Document
                  </p>
                  <p className="text-sm text-[#F5F2EB]/80">
                    Review our companion policy to understand the full WANDERLIT framework.
                  </p>
                  <Link
                    to={relatedPath}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-quest uppercase tracking-[0.16em] text-[#E5C158] border border-[#E5C158]/45 hover:bg-[#3D101C]/45 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read {relatedTitle}
                  </Link>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5C158]/15 flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-quest font-semibold uppercase tracking-[0.16em] gold-glow-btn"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Return to WANDERLIT Homepage
                </Link>

                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-quest uppercase tracking-[0.16em] text-[#E5C158] border border-[#E5C158]/35 hover:border-[#E5C158] cursor-pointer"
                >
                  Back to Top
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          </article>
        </div>
      </main>
    </div>
  );
}
