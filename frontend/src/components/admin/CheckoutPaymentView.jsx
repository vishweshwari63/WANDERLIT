import { useState } from 'react';
import {
  Activity,
  CreditCard,
  Receipt,
  Save,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Webhook,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { DEFAULT_PAYMENT_CONFIG } from '../../services/adminApi';
import {
  AdminModal,
  AdminToggle,
  GoldFiligreeCorners,
  StatusPill,
} from './AdminPrimitives';

export default function CheckoutPaymentView({
  paymentConfig,
  onSavePaymentConfig,
  onTestWebhook,
}) {
  const [form, setForm] = useState(() => ({
    ...DEFAULT_PAYMENT_CONFIG,
    ...(paymentConfig || {}),
  }));
  const [saving, setSaving] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [configModalGateway, setConfigModalGateway] = useState(null);

  const webhookLogs = paymentConfig?.webhookLogs || form.webhookLogs || [];

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSavePaymentConfig({
        razorpayEnabled: form.razorpayEnabled,
        razorpayMode: form.razorpayMode,
        stripeEnabled: form.stripeEnabled,
        stripeMode: form.stripeMode,
        walletEnabled: form.walletEnabled,
        gstAutoCalculation: form.gstAutoCalculation,
        digitalPdfTaxRate: Number(form.digitalPdfTaxRate) || 18,
        physicalPaperbackTaxRate: Number(form.physicalPaperbackTaxRate) || 5,
        shippingZoneTaxBaseline: form.shippingZoneTaxBaseline,
        guestCheckout: form.guestCheckout,
        promoCouponCodes: form.promoCouponCodes,
        expressOneClickBuy: form.expressOneClickBuy,
        defaultShippingFee: form.defaultShippingFee,
        webhookEndpoint: form.webhookEndpoint,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    try {
      await onTestWebhook('Razorpay');
    } finally {
      setTestingWebhook(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
            Gateways, GST &amp; Webhooks
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            Checkout &amp; Payment Gateways
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={testingWebhook}
            onClick={handleTestWebhook}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/35 bg-[#141015]/85 px-4 py-2 font-quest text-xs uppercase tracking-wider text-[#F2D675] hover:border-[#E5C158] cursor-pointer disabled:opacity-50"
          >
            <Webhook className="w-3.5 h-3.5" />
            <span>{testingWebhook ? 'Pinging...' : 'Test Webhook'}</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] shadow-[0_0_24px_rgba(229,193,88,0.35)] hover:brightness-105 cursor-pointer disabled:opacity-55"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Gateway Config'}</span>
          </button>
        </div>
      </div>

      {/* 2x2 Glassmorphic Gateway & Tax Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Active Payment Gateways */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <CreditCard className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Active Payment Gateways
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                id: 'razorpay',
                name: 'Razorpay',
                subtitle: `UPI / Cards / NetBanking • ${form.razorpayMode} • ${form.razorpayEnabled ? 'Active' : 'Paused'}`,
                enabled: form.razorpayEnabled,
              },
              {
                id: 'stripe',
                name: 'Stripe',
                subtitle: `International Cards & Wallets • ${form.stripeMode} • ${form.stripeEnabled ? 'Active' : 'Paused'}`,
                enabled: form.stripeEnabled,
              },
              {
                id: 'wallet',
                name: 'WANDERLIT Wallet & Credits',
                subtitle: form.walletEnabled ? 'ENABLED • Instant Realm Checkout' : 'DISABLED',
                enabled: form.walletEnabled,
              },
            ].map((gw) => (
              <div
                key={gw.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E5C158]/22 bg-[#0B0A0C]/70 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#F5F2EB]">{gw.name}</span>
                    <StatusPill value={gw.enabled ? 'ACTIVE' : 'SUSPENDED'} label={gw.enabled ? 'Active' : 'Disabled'} />
                  </div>
                  <div className="text-[11px] text-[#9D8EC7] mt-0.5">{gw.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfigModalGateway(gw.id)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/30 px-3 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
                >
                  <Settings2 className="w-3 h-3" />
                  <span>Configure</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Tax, GST & Invoice Settings */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <Receipt className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Tax, GST &amp; Invoice Settings
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <AdminToggle
              checked={form.gstAutoCalculation}
              onChange={(val) => updateField('gstAutoCalculation', val)}
              label="GST / VAT Auto-Calculation"
              description="Automatically split CGST/SGST or IGST lines on digital & print invoices."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Digital PDF Tax Rate
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3 py-2.5">
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={form.digitalPdfTaxRate}
                    onChange={(e) => updateField('digitalPdfTaxRate', Number(e.target.value) || 0)}
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[10px] text-[#E5C158]">% GST</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Physical Paperback Tax Rate
                </label>
                <div className="flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3 py-2.5">
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={form.physicalPaperbackTaxRate}
                    onChange={(e) =>
                      updateField('physicalPaperbackTaxRate', Number(e.target.value) || 0)
                    }
                    className="w-full bg-transparent text-[#F5F2EB] focus:outline-none"
                  />
                  <span className="font-quest text-[10px] text-[#E5C158]">% GST</span>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                Shipping Zone Tax Baseline
              </label>
              <input
                type="text"
                value={form.shippingZoneTaxBaseline}
                onChange={(e) => updateField('shippingZoneTaxBaseline', e.target.value)}
                className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5 text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 3. Checkout Experience & Rules */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center gap-2.5 text-[#E5C158]">
            <ShoppingBag className="w-4 h-4" />
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              Checkout Experience &amp; Rules
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <AdminToggle
              checked={form.guestCheckout}
              onChange={(val) => updateField('guestCheckout', val)}
              label="Guest Checkout"
              description="Allow print purchases without creating a Reader Pass account."
            />
            <AdminToggle
              checked={form.promoCouponCodes}
              onChange={(val) => updateField('promoCouponCodes', val)}
              label="Promo & Coupon Codes"
              description="Enable seasonal guild vouchers and author launch discount codes."
            />
            <AdminToggle
              checked={form.expressOneClickBuy}
              onChange={(val) => updateField('expressOneClickBuy', val)}
              label="Express 1-Click Buy"
              description="Enable one-tap digital PDF unlock for saved sanctuary wallets."
            />
            <div className="space-y-1">
              <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                Default Shipping &amp; Packaging Fee
              </label>
              <input
                type="text"
                value={form.defaultShippingFee}
                onChange={(e) => updateField('defaultShippingFee', e.target.value)}
                className="w-full rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/75 px-3.5 py-2.5 text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 4. Recent Checkout Logs & Webhook Status */}
        <section className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl p-5 sm:p-6 space-y-4">
          <GoldFiligreeCorners sizeClass="w-5 h-5" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-[#E5C158]">
              <Activity className="w-4 h-4" />
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                Recent Checkout Logs &amp; Webhooks
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 font-quest text-[10px] uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              Live
            </span>
          </div>

          <div className="rounded-xl border border-[#E5C158]/20 bg-[#0B0A0C]/70 px-3 py-2 font-quest text-[11px] text-[#9D8EC7] truncate">
            Endpoint: <span className="text-[#E5C158]">{form.webhookEndpoint}</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E5C158]/18 bg-[#0B0A0C]/65">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5C158]/15 font-quest text-[10px] uppercase tracking-wider text-[#E5C158]">
                  <th className="py-2.5 px-3">Event ID</th>
                  <th className="py-2.5 px-3">Event</th>
                  <th className="py-2.5 px-3">Gateway</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C158]/10">
                {webhookLogs.slice(0, 5).map((evt) => (
                  <tr key={evt.id || evt.eventCode}>
                    <td className="py-2.5 px-3 font-quest text-[11px] text-[#E5C158]">
                      {evt.eventCode}
                    </td>
                    <td className="py-2.5 px-3 text-[#F5F2EB]/90">{evt.eventType}</td>
                    <td className="py-2.5 px-3 text-[#9D8EC7]">{evt.gatewayName}</td>
                    <td className="py-2.5 px-3 text-right">
                      <StatusPill value="PAID" label={evt.verificationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Configure Gateway Modal */}
      <AnimatePresence>
        {configModalGateway && (
          <AdminModal
            title={`Configure ${
              configModalGateway === 'razorpay'
                ? 'Razorpay'
                : configModalGateway === 'stripe'
                  ? 'Stripe'
                  : 'WANDERLIT Wallet'
            }`}
            subtitle="Gateway Environment & Settlement"
            onClose={() => setConfigModalGateway(null)}
          >
            <div className="space-y-4 text-xs">
              {configModalGateway === 'razorpay' && (
                <>
                  <AdminToggle
                    checked={form.razorpayEnabled}
                    onChange={(val) => updateField('razorpayEnabled', val)}
                    label="Enable Razorpay Checkout"
                    description="Accept UPI, RuPay, domestic cards, and netbanking."
                  />
                  <div className="space-y-1">
                    <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                      Gateway Mode
                    </label>
                    <select
                      value={form.razorpayMode}
                      onChange={(e) => updateField('razorpayMode', e.target.value)}
                      className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2 text-[#F5F2EB]"
                    >
                      <option value="LIVE">LIVE</option>
                      <option value="TEST">TEST / SANDBOX</option>
                    </select>
                  </div>
                </>
              )}

              {configModalGateway === 'stripe' && (
                <>
                  <AdminToggle
                    checked={form.stripeEnabled}
                    onChange={(val) => updateField('stripeEnabled', val)}
                    label="Enable Stripe Global Checkout"
                    description="Accept Visa, Mastercard, Apple Pay, and international cards."
                  />
                  <div className="space-y-1">
                    <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                      Gateway Mode
                    </label>
                    <select
                      value={form.stripeMode}
                      onChange={(e) => updateField('stripeMode', e.target.value)}
                      className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2 text-[#F5F2EB]"
                    >
                      <option value="LIVE">LIVE</option>
                      <option value="TEST">TEST / SANDBOX</option>
                    </select>
                  </div>
                </>
              )}

              {configModalGateway === 'wallet' && (
                <AdminToggle
                  checked={form.walletEnabled}
                  onChange={(val) => updateField('walletEnabled', val)}
                  label="Enable WANDERLIT Wallet & Credits"
                  description="Allow readers to redeem earned realm credits and gift balances."
                />
              )}

              <div className="space-y-1">
                <label className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                  Webhook Callback URL
                </label>
                <input
                  type="url"
                  value={form.webhookEndpoint}
                  onChange={(e) => updateField('webhookEndpoint', e.target.value)}
                  className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2 text-[#F5F2EB]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setConfigModalGateway(null)}
                  className="rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  Apply Gateway Settings
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>
    </form>
  );
}
