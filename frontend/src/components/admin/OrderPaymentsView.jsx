import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Download,
  FileText,
  Package,
  RotateCcw,
  Search,
  Truck,
} from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { formatAdminCurrency, formatRelativeDate } from '../../services/adminApi';
import {
  AdminKpiCard,
  AdminModal,
  GoldFiligreeCorners,
  StatusPill,
} from './AdminPrimitives';

export default function OrderPaymentsView({ orders = [], onUpdateOrder, onToast }) {
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');

  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [dispatchOrder, setDispatchOrder] = useState(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [fulfillmentInput, setFulfillmentInput] = useState('DISPATCHED');
  const [refundOrder, setRefundOrder] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders.filter((o) => {
      const matchesSearch =
        !q ||
        (o.orderCode || '').toLowerCase().includes(q) ||
        (o.bookTitle || '').toLowerCase().includes(q) ||
        (o.readerName || '').toLowerCase().includes(q) ||
        (o.readerEmail || '').toLowerCase().includes(q) ||
        (o.trackingNumber || '').toLowerCase().includes(q);

      const fmt = (o.formatLabel || '').toLowerCase();
      const matchesFormat =
        formatFilter === 'ALL' ||
        (formatFilter === 'PRINT' && (fmt.includes('paperback') || fmt.includes('bundle') || fmt.includes('print'))) ||
        (formatFilter === 'DIGITAL' && fmt.includes('pdf'));

      const matchesPayment = paymentFilter === 'ALL' || o.paymentStatus === paymentFilter;
      return matchesSearch && matchesFormat && matchesPayment;
    });
    return [...list].sort((a, b) => {
      const da = new Date(a.orderedAt || 0).getTime();
      const db = new Date(b.orderedAt || 0).getTime();
      return sortOrder === 'NEWEST' ? db - da : da - db;
    });
  }, [orders, search, formatFilter, paymentFilter, sortOrder]);

  const paidRevenueCents = orders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((acc, o) => acc + (o.amountCents || 0), 0);
  const pendingDispatches = orders.filter((o) => o.fulfillmentStatus === 'PENDING_DISPATCH').length;
  const authorPayoutCents = Math.round(paidRevenueCents * 0.85);

  const handleSaveDispatch = async (e) => {
    e.preventDefault();
    if (!dispatchOrder) return;
    setBusyId(dispatchOrder.id);
    try {
      await onUpdateOrder(dispatchOrder.id, {
        action: 'UPDATE_DISPATCH',
        fulfillmentStatus: fulfillmentInput,
        trackingNumber: trackingInput,
      });
      setDispatchOrder(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundOrder) return;
    setBusyId(refundOrder.id);
    try {
      await onUpdateOrder(refundOrder.id, { action: 'REFUND' });
      setRefundOrder(null);
    } finally {
      setBusyId(null);
    }
  };

  const downloadInvoiceTxt = (order) => {
    const content = [
      'WANDERLIT TAX INVOICE & DISPATCH LEDGER',
      `Order ID: ${order.orderCode}`,
      `Date: ${formatRelativeDate(order.orderedAt)}`,
      `Book: ${order.bookTitle}`,
      `Format: ${order.formatLabel}`,
      `Reader: ${order.readerName} (${order.readerEmail})`,
      `Amount: ${formatAdminCurrency(order.amountCents, order.currency)}`,
      `Payment Status: ${order.paymentStatus}`,
      `Fulfillment: ${order.fulfillmentStatus}`,
      `Tracking: ${order.trackingNumber || 'Pending assignment'}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.orderCode}-invoice.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onToast?.(`Downloaded invoice for ${order.orderCode}`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
            Fulfillment &amp; Royalty Ledger
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-0.5">
            Order and Payments Ledger
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center rounded-xl border border-[#E5C158]/28 bg-[#0B0A0C]/80 px-3 py-2 min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-[#E5C158] mr-2 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, book, reader..."
              className="w-full bg-transparent text-xs text-[#F5F2EB] placeholder:text-[#9D8EC7]/65 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by format"
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">All Formats</option>
            <option value="PRINT">Print &amp; Paperback</option>
            <option value="DIGITAL">PDF &amp; Digital</option>
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="ALL">Payment Status (All)</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <select
            aria-label="Sort orders"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-[#E5C158]/28 bg-[#141015] px-3 py-2 font-quest text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
          >
            <option value="NEWEST">Sort by Date: Newest</option>
            <option value="OLDEST">Sort by Date: Oldest</option>
          </select>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label="Total Platform Revenue"
          value={formatAdminCurrency(paidRevenueCents, 'INR')}
          sublabel="Net settled print & PDF sales"
          icon={Coins}
          sparkline={[42, 48, 55, 62, 70, 79, 84, 96]}
        />
        <AdminKpiCard
          label="Orders Processed"
          value={orders.length}
          sublabel="Across print, bundle & digital"
          icon={CheckCircle2}
          sparkline={[18, 22, 24, 29, 31, 36, 40, Math.max(orders.length, 42)]}
        />
        <AdminKpiCard
          label="Pending Dispatches"
          value={pendingDispatches}
          sublabel="Print shipments awaiting courier"
          icon={Package}
          accent="#9D8EC7"
          sparkline={[5, 4, 6, 3, 4, 2, 3, pendingDispatches]}
        />
        <AdminKpiCard
          label="Author Payouts Due"
          value={formatAdminCurrency(authorPayoutCents, 'INR')}
          sublabel="85% creator royalty share"
          icon={Truck}
          sparkline={[35, 41, 47, 53, 60, 68, 72, 82]}
        />
      </div>

      {/* Transactions & Fulfillment Table */}
      <div className="relative rounded-2xl border border-[#E5C158]/28 bg-[#141015]/80 backdrop-blur-xl overflow-hidden">
        <GoldFiligreeCorners sizeClass="w-5 h-5" />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5C158]/18 bg-[#0B0A0C]/65 font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
                <th className="py-3.5 px-5">Order &amp; Book</th>
                <th className="py-3.5 px-4">Reader</th>
                <th className="py-3.5 px-4">Format</th>
                <th className="py-3.5 px-4">Amount &amp; Payment</th>
                <th className="py-3.5 px-4">Fulfillment</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5C158]/12 text-xs">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#9D8EC7]">
                    No orders match your ledger filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#3D101C]/20 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-quest text-[11px] font-semibold text-[#E5C158]">
                        {order.orderCode}
                      </div>
                      <div className="font-display text-base font-semibold text-[#F5F2EB]">
                        {order.bookTitle}
                      </div>
                      <div className="text-[10px] text-[#9D8EC7]">
                        {formatRelativeDate(order.orderedAt)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#F5F2EB]">{order.readerName}</div>
                      <div className="text-[11px] text-[#9D8EC7]">{order.readerEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex rounded-full border border-[#9D8EC7]/35 bg-[#9D8EC7]/12 px-2.5 py-0.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2]">
                        {order.formatLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-quest font-semibold text-[#F5F2EB] mb-1">
                        {formatAdminCurrency(order.amountCents, order.currency)}
                      </div>
                      <StatusPill value={order.paymentStatus} />
                    </td>
                    <td className="py-3.5 px-4 space-y-1">
                      <StatusPill value={order.fulfillmentStatus} />
                      {order.trackingNumber && (
                        <div className="font-quest text-[10px] text-[#9D8EC7]">
                          {order.trackingNumber}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5C158]/28 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Invoice</span>
                        </button>
                        <button
                          type="button"
                          disabled={order.paymentStatus === 'REFUNDED'}
                          onClick={() => {
                            setDispatchOrder(order);
                            setTrackingInput(order.trackingNumber || '');
                            setFulfillmentInput(order.fulfillmentStatus || 'DISPATCHED');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#9D8EC7]/35 bg-[#0B0A0C]/70 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#D2C7F2] hover:border-[#9D8EC7] disabled:opacity-40 cursor-pointer"
                        >
                          <Truck className="w-3 h-3" />
                          <span>Dispatch</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === order.id || order.paymentStatus === 'REFUNDED'}
                          onClick={() => setRefundOrder(order)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E05252]/45 bg-[#3D101C]/60 px-2.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#FFB4B4] hover:border-[#E05252] disabled:opacity-40 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Refund</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modal */}
      <AnimatePresence>
        {invoiceOrder && (
          <AdminModal
            title={`Invoice • ${invoiceOrder.orderCode}`}
            subtitle="Tax & Dispatch Summary"
            onClose={() => setInvoiceOrder(null)}
          >
            <div className="space-y-4 text-xs">
              <div className="rounded-2xl border border-[#E5C158]/25 bg-[#0B0A0C]/75 p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#9D8EC7]">Book Edition</span>
                  <span className="font-semibold">{invoiceOrder.bookTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9D8EC7]">Format</span>
                  <span>{invoiceOrder.formatLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9D8EC7]">Reader</span>
                  <span>{invoiceOrder.readerName} ({invoiceOrder.readerEmail})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9D8EC7]">Settled Total</span>
                  <span className="font-quest text-sm font-semibold text-[#E5C158]">
                    {formatAdminCurrency(invoiceOrder.amountCents, invoiceOrder.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9D8EC7]">Tracking Reference</span>
                  <span className="font-quest">{invoiceOrder.trackingNumber || 'Not assigned'}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="rounded-full px-4 py-2 text-xs text-[#9D8EC7] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => downloadInvoiceTxt(invoiceOrder)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Invoice</span>
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>

      {/* Dispatch Modal */}
      <AnimatePresence>
        {dispatchOrder && (
          <AdminModal
            title={`Update Dispatch • ${dispatchOrder.orderCode}`}
            subtitle={dispatchOrder.bookTitle}
            onClose={() => setDispatchOrder(null)}
          >
            <form onSubmit={handleSaveDispatch} className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7]">
                  Fulfillment Status
                </label>
                <select
                  value={fulfillmentInput}
                  onChange={(e) => setFulfillmentInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2.5 text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
                >
                  <option value="PENDING_DISPATCH">Pending Dispatch</option>
                  <option value="DISPATCHED">Dispatched</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="DIGITAL_READY">Digital Ready</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7]">
                  Courier Tracking Number
                </label>
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="e.g. BLUEDART-8834990"
                  className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3.5 py-2.5 text-xs text-[#F5F2EB] focus:border-[#E5C158] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDispatchOrder(null)}
                  className="rounded-full px-4 py-2 text-xs text-[#9D8EC7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === dispatchOrder.id}
                  className="rounded-full bg-[#E5C158] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#0B0A0C] cursor-pointer"
                >
                  Save Dispatch
                </button>
              </div>
            </form>
          </AdminModal>
        )}
      </AnimatePresence>

      {/* Refund Confirmation Modal */}
      <AnimatePresence>
        {refundOrder && (
          <AdminModal
            title={`Refund ${refundOrder.orderCode}?`}
            subtitle="Irreversible Payment Action"
            onClose={() => setRefundOrder(null)}
          >
            <div className="space-y-4 text-xs">
              <p className="text-[#F5F2EB]/85 leading-relaxed">
                Issue a full refund of{' '}
                <strong className="text-[#E5C158]">
                  {formatAdminCurrency(refundOrder.amountCents, refundOrder.currency)}
                </strong>{' '}
                to <strong>{refundOrder.readerName}</strong> and cancel pending fulfillment?
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRefundOrder(null)}
                  className="rounded-full px-4 py-2 text-xs text-[#9D8EC7] cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="button"
                  disabled={busyId === refundOrder.id}
                  onClick={handleConfirmRefund}
                  className="rounded-full bg-[#E05252] px-5 py-2 font-quest text-xs font-semibold uppercase tracking-wider text-[#F5F2EB] cursor-pointer"
                >
                  Confirm Refund
                </button>
              </div>
            </div>
          </AdminModal>
        )}
      </AnimatePresence>
    </div>
  );
}
