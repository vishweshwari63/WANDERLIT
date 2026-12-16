import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, X } from 'lucide-react';
import QuestBadge from './QuestBadge';
import { OpenBookEmblem } from './Navbar';
import { ARCHIVE_MODAL_CONTENT } from '../data/landingData';

const ARCHIVE_LINKS = [
  { key: 'about', label: 'About WANDERLIT' },
  { key: 'contact', label: 'Contact' },
  { key: 'reader-guidelines', label: 'Reader guidelines' },
  { key: 'author-guidelines', label: 'Author guidelines' },
];

const LEGAL_LINKS = [
  { label: 'Terms & Conditions', to: '/legal/terms' },
  { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Copyright Policy', to: '/legal/terms#copyright' },
  { label: 'Refund Policy', to: '/legal/terms#refunds' },
];

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'X / Twitter', href: 'https://x.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
];

export default function Footer({ backendStatus, onBackToTop }) {
  const [activeModalKey, setActiveModalKey] = useState(null);
  const modalInfo = activeModalKey ? ARCHIVE_MODAL_CONTENT[activeModalKey] : null;

  return (
    <footer
      id="archive"
      data-quest-index="7"
      className="relative z-20 border-t border-[#E5C158]/20 bg-[#0B0A0C]/90 backdrop-blur-md pt-16 pb-12 px-5 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <QuestBadge label="Quest 08 | The Realm Archive" />
            <div className="flex items-center gap-2.5 pt-1">
              <OpenBookEmblem className="w-7 h-7" />
              <span className="font-logo text-2xl font-bold tracking-[0.22em] text-[#E5C158]">
                WANDERLIT
              </span>
            </div>
            <p className="font-quest text-xs uppercase tracking-[0.26em] text-[#9D8EC7]">
              GET LOST BEYOND REALITY.
            </p>
            <p className="text-sm text-[#F4EFE6]/72 leading-relaxed max-w-md">
              An interactive literary universe crafted for immersive readers and independent authors across Tamil, English, and beyond.
            </p>
          </div>

          {/* Platform Links Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158]">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              {ARCHIVE_LINKS.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setActiveModalKey(item.key)}
                    className="text-left text-[#F4EFE6]/75 hover:text-[#E5C158] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Dedicated Legal Column */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-quest text-xs uppercase tracking-[0.2em] text-[#E5C158]">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-[#F4EFE6]/75 hover:text-[#E5C158] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Social Media & Bottom Bar */}
        <div className="pt-8 border-t border-[#E5C158]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F4EFE6]/65">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 WANDERLIT. All rights reserved.</span>
            <span className="inline-flex items-center gap-2 font-quest uppercase tracking-wider text-[11px]">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === 'Connected'
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    : backendStatus === 'Disconnected'
                      ? 'bg-amber-400'
                      : 'bg-[#9D8EC7]'
                }`}
              />
              API {backendStatus}
            </span>
          </div>

          <div className="flex items-center gap-5">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="font-quest uppercase tracking-wider text-[11px] hover:text-[#E5C158] transition-colors"
              >
                {social.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-1 font-quest uppercase tracking-wider text-[11px] text-[#E5C158] hover:underline cursor-pointer"
            >
              Top <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Archive Info Modal */}
      {modalInfo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-modal-title"
        >
          <div className="glass-panel rounded-2xl max-w-lg w-full p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5C158]/20 pb-3">
              <h3 id="archive-modal-title" className="font-display text-2xl font-semibold text-[#E5C158]">
                {modalInfo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModalKey(null)}
                className="rounded-lg p-1.5 text-[#F4EFE6]/70 hover:text-[#E5C158] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#F4EFE6]/82 leading-relaxed">{modalInfo.body}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModalKey(null)}
                className="rounded-full px-5 py-2 text-xs font-quest uppercase tracking-wider gold-glow-btn font-semibold cursor-pointer"
              >
                Close Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
