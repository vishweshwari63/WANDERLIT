import { useState } from 'react';
import { BookOpen, Coins, RotateCcw, Save, ShieldCheck, Sliders } from 'lucide-react';
import { DEFAULT_PLATFORM_SETTINGS } from '../../services/adminApi';
import { AdminToggle, GoldFiligreeCorners } from './AdminPrimitives';

export default function PlatformSettingsView({ settings, onSaveSettings }) {
  const [form, setForm] = useState(() => ({ ...DEFAULT_PLATFORM_SETTINGS, ...(settings || {}) }));
  const [saving, setSaving] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setForm({ ...DEFAULT_PLATFORM_SETTINGS });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
            Global Sanctuary Controls
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            Platform Settings &amp; Realm Configuration
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/30 bg-[#141015]/85 px-4 py-2 font-quest text-xs uppercase tracking-wider text-[#F2D675] hover:border-[#E5C158] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] shadow-[0_0_24px_rgba(229,193,88,0.35)] hover:brightness-105 cursor-pointer disabled:opacity-55"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
        </div>
      </div>

      {/* 2x2 Glassmorphic Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. General & Branding */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <Sliders className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              General &amp; Branding
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                Platform Name
              </label>
              <input
                type="text"
                value={form.platformName}
                onChange={(e) => updateField('platformName', e.target.value)}
                className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5 text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                Tracked Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5 text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                Supported Languages
              </label>
              <input
                type="text"
                value={form.supportedLanguages}
                onChange={(e) => updateField('supportedLanguages', e.target.value)}
                className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5 text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
              />
            </div>

            <AdminToggle
              checked={form.maintenanceMode}
              onChange={(val) => updateField('maintenanceMode', val)}
              label="Maintenance Mode"
              description="Temporarily pause public storefront purchases while keeping Admin access open."
            />
          </div>
        </section>

        {/* 2. Publishing & Reader Rules */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <BookOpen className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Publishing &amp; Reader Rules
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Free Preview Page Limit
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={form.freePreviewPages}
                    onChange={(e) => updateField('freePreviewPages', Number(e.target.value) || 10)}
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[10px] text-[#E5C158] ml-2">Pages</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Max Shorts Video Duration
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5">
                  <input
                    type="number"
                    min={15}
                    max={180}
                    value={form.maxShortsDurationSeconds}
                    onChange={(e) =>
                      updateField('maxShortsDurationSeconds', Number(e.target.value) || 60)
                    }
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[10px] text-[#E5C158] ml-2">Seconds</span>
                </div>
              </div>
            </div>

            <AdminToggle
              checked={form.autoApproveVerifiedAuthors}
              onChange={(val) => updateField('autoApproveVerifiedAuthors', val)}
              label="Auto-Approve Verified Authors"
              description="Fast-track book updates from verified authors directly into Worlds & Vibes."
            />
          </div>
        </section>

        {/* 3. Monetization & Royalties */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <Coins className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Monetization &amp; Royalties
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Author Royalty Split
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3 py-2.5">
                  <input
                    type="number"
                    min={10}
                    max={95}
                    value={form.authorRoyaltyPercent}
                    onChange={(e) => {
                      const val = Math.min(95, Math.max(10, Number(e.target.value) || 85));
                      updateField('authorRoyaltyPercent', val);
                      updateField('platformCommissionPercent', 100 - val);
                    }}
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[#E5C158]">%</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Platform Commission
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3 py-2.5">
                  <input
                    type="number"
                    min={5}
                    max={90}
                    value={form.platformCommissionPercent}
                    onChange={(e) => {
                      const val = Math.min(90, Math.max(5, Number(e.target.value) || 15));
                      updateField('platformCommissionPercent', val);
                      updateField('authorRoyaltyPercent', 100 - val);
                    }}
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[#E5C158]">%</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Free Promo Video Trial
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3 py-2.5">
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={form.freePromoVideoTrialCount}
                    onChange={(e) =>
                      updateField('freePromoVideoTrialCount', Number(e.target.value) || 1)
                    }
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[10px] text-[#E5C158] ml-1">Video</span>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                Currency &amp; Tax Rules
              </label>
              <select
                value={form.currencyTaxRule}
                onChange={(e) => updateField('currencyTaxRule', e.target.value)}
                className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5 text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
              >
                <option value="INR (₹) • Dual GST/VAT Auto-Split">
                  INR (₹) • Dual GST/VAT Auto-Split
                </option>
                <option value="USD ($) • Global Digital Sales Tax">
                  USD ($) • Global Digital Sales Tax
                </option>
                <option value="Multi-Currency (INR / USD / EUR)">
                  Multi-Currency (INR / USD / EUR)
                </option>
              </select>
            </div>
          </div>
        </section>

        {/* 4. Security & Notifications */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <ShieldCheck className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Security &amp; Notifications
            </h2>
          </div>

          <div className="space-y-3">
            <AdminToggle
              checked={form.enforceAdmin2fa}
              onChange={(val) => updateField('enforceAdmin2fa', val)}
              label="2FA Enforcement for Admins"
              description="Require security passcode verification for every Master Archivist login."
            />
            <AdminToggle
              checked={form.aiCopyrightScan}
              onChange={(val) => updateField('aiCopyrightScan', val)}
              label="AI Copyright & Plagiarism Scan"
              description="Scan newly uploaded manuscripts and Shorts audio against registered works."
            />
            <AdminToggle
              checked={form.automatedDispatchEmails}
              onChange={(val) => updateField('automatedDispatchEmails', val)}
              label="Automated Dispatch Emails"
              description="Send instant shipment tracking and PDF invoice receipts to readers."
            />
          </div>
        </section>
      </div>
    </form>
  );
}
