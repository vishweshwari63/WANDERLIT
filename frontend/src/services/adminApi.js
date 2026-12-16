import api from './api';

export const DEFAULT_PLATFORM_SETTINGS = {
  platformName: 'WANDERLIT',
  tagline: 'GET LOST BEYOND REALITY.',
  supportedLanguages: 'Tamil & English (Multi-lingual)',
  maintenanceMode: false,
  freePreviewPages: 10,
  maxShortsDurationSeconds: 60,
  autoApproveVerifiedAuthors: false,
  authorRoyaltyPercent: 85,
  platformCommissionPercent: 15,
  freePromoVideoTrialCount: 1,
  currencyTaxRule: 'INR (₹) • Dual GST/VAT Auto-Split',
  enforceAdmin2fa: true,
  aiCopyrightScan: true,
  automatedDispatchEmails: true,
};

export const DEFAULT_PAYMENT_CONFIG = {
  razorpayEnabled: true,
  razorpayMode: 'LIVE',
  stripeEnabled: true,
  stripeMode: 'LIVE',
  walletEnabled: true,
  gstAutoCalculation: true,
  digitalPdfTaxRate: 18,
  physicalPaperbackTaxRate: 5,
  shippingZoneTaxBaseline: 'Interstate IGST 18% / Intra-state CGST+SGST 9%',
  guestCheckout: false,
  promoCouponCodes: true,
  expressOneClickBuy: true,
  defaultShippingFee: '₹49.00',
  webhookEndpoint: 'https://api.wanderlit.com/webhooks/payments',
  webhookLogs: [
    {
      id: 1,
      eventCode: 'evt_94A21C',
      eventType: 'payment.captured',
      gatewayName: 'Razorpay',
      verificationStatus: 'Verified • 200 OK',
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    },
    {
      id: 2,
      eventCode: 'evt_88F10B',
      eventType: 'charge.succeeded',
      gatewayName: 'Stripe',
      verificationStatus: 'Verified • 200 OK',
      createdAt: new Date(Date.now() - 42 * 60000).toISOString(),
    },
    {
      id: 3,
      eventCode: 'evt_71D09E',
      eventType: 'order.created',
      gatewayName: 'Razorpay',
      verificationStatus: 'Handled • 200 OK',
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: 4,
      eventCode: 'evt_60C04A',
      eventType: 'payment.failed',
      gatewayName: 'Stripe',
      verificationStatus: 'Handled • 200 OK',
      createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
  ],
};

export const MOCK_ADMIN_CONSOLE = {
  notifications: [
    {
      id: 'n-book-1',
      title: 'Manuscript awaiting editorial review',
      detail: 'Shadows of Madurai by Meera Venkat',
      targetSection: 'books',
      severity: 'gold',
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: 'n-short-1',
      title: 'Flagged Short Reel requires review',
      detail: 'Midnight Clocktower Chapter Hook (Audio/Copyright Match Check)',
      targetSection: 'videos',
      severity: 'crimson',
      createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: 'n-report-1',
      title: 'High-priority Copyright Claim DMCA-2026-104',
      detail: 'Whispering Temple Vaults • Claimant: Madras Literary Press',
      targetSection: 'reports',
      severity: 'crimson',
      createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    },
  ],
  users: [
    {
      id: 1,
      fullName: 'Meera Venkat',
      email: 'meera.venkat@wanderlit.com',
      primaryRole: 'AUTHOR',
      roles: ['AUTHOR', 'READER'],
      status: 'VERIFIED',
      emailVerified: true,
      activitySummary: '4 published • 19 read',
      booksRead: 19,
      booksPublished: 4,
      joinedAt: new Date(Date.now() - 90 * 86400000).toISOString(),
      lastLoginAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: 2,
      fullName: 'Vishweshwari R.',
      email: 'vish@wanderlit.com',
      primaryRole: 'READER',
      roles: ['READER'],
      status: 'ACTIVE',
      emailVerified: true,
      activitySummary: '12 books in sanctuary',
      booksRead: 12,
      booksPublished: 0,
      joinedAt: new Date(Date.now() - 40 * 86400000).toISOString(),
      lastLoginAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 3,
      fullName: 'Kavya Sundaram',
      email: 'kavya.sundaram@wanderlit.com',
      primaryRole: 'AUTHOR',
      roles: ['AUTHOR', 'READER'],
      status: 'VERIFIED',
      emailVerified: true,
      activitySummary: '6 published • 27 read',
      booksRead: 27,
      booksPublished: 6,
      joinedAt: new Date(Date.now() - 120 * 86400000).toISOString(),
      lastLoginAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: 4,
      fullName: 'Vikram Menon',
      email: 'vikram.m@mail.com',
      primaryRole: 'READER',
      roles: ['READER'],
      status: 'SUSPENDED',
      emailVerified: true,
      activitySummary: '2 books in sanctuary',
      booksRead: 2,
      booksPublished: 0,
      joinedAt: new Date(Date.now() - 18 * 86400000).toISOString(),
      lastLoginAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    },
    {
      id: 5,
      fullName: 'Master Archivist',
      email: 'archivist@wanderlit.com',
      primaryRole: 'ADMIN',
      roles: ['ADMIN'],
      status: 'VERIFIED',
      emailVerified: true,
      activitySummary: 'Archive Oversight • Active',
      booksRead: 42,
      booksPublished: 0,
      joinedAt: new Date(Date.now() - 200 * 86400000).toISOString(),
      lastLoginAt: new Date().toISOString(),
    },
  ],
  books: [
    {
      id: 1,
      title: 'Shadows of Madurai',
      authorName: 'Meera Venkat',
      authorEmail: 'meera.venkat@wanderlit.com',
      genreRealm: 'Historical Mystery',
      language: 'Tamil & English',
      wordCount: 84200,
      status: 'PENDING_REVIEW',
      submittedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      coverGradient: 'linear-gradient(155deg, #52202A 0%, #141015 100%)',
      synopsis: "An archivist discovers coded palm-leaf scrolls beneath Madurai's pillared corridors.",
      sampleExcerpt: '"Between stone lamp-niches, the palm leaves still carried cardamom and secrets centuries old."',
      reviewReason: null,
    },
    {
      id: 2,
      title: 'The Astral Weaver',
      authorName: 'Kavya Sundaram',
      authorEmail: 'kavya.sundaram@wanderlit.com',
      genreRealm: 'Fantasy',
      language: 'English',
      wordCount: 112400,
      status: 'UNDER_INSPECTION',
      submittedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
      coverGradient: 'linear-gradient(155deg, #1B2D48 0%, #0E1829 100%)',
      synopsis: 'Star-looms bind constellations to coastal kingdoms whenever an heir chooses silence.',
      sampleExcerpt: '"Every comet leaves a silver thread on the spindle; only foolish kings cut it."',
      reviewReason: null,
    },
    {
      id: 3,
      title: 'Echoes Beyond Orion',
      authorName: 'Aarav Sen',
      authorEmail: 'aarav.sen@wanderlit.com',
      genreRealm: 'Cosmic Fantasy',
      language: 'English',
      wordCount: 96500,
      status: 'PENDING_REVIEW',
      submittedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
      coverGradient: 'linear-gradient(155deg, #251B3A 0%, #0D0B12 100%)',
      synopsis: 'Deep-space temple scribes archive human ballads across drifting orbital monasteries.',
      sampleExcerpt: '"When gravity faltered in Chapel Seven, every open volume rose like golden moths."',
      reviewReason: null,
    },
    {
      id: 4,
      title: 'The Seventh Platform at Midnight',
      authorName: 'Julian Thorne',
      authorEmail: 'julian.thorne@wanderlit.com',
      genreRealm: 'Gothic Horror',
      language: 'English',
      wordCount: 78900,
      status: 'REVIEW_DELAYED',
      submittedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
      coverGradient: 'linear-gradient(155deg, #2D1219 0%, #121113 100%)',
      synopsis: 'An unscheduled midnight express crosses an iron viaduct carrying sealed galleys.',
      sampleExcerpt: '"Do not show your lantern pass until the whistle echoes twice over the black river."',
      reviewReason: null,
    },
  ],
  shorts: [
    {
      id: 1,
      title: 'Shadows of Madurai — Launch Teaser',
      caption: 'Forgotten palm-leaf manuscripts awakened by candlelight. #booktok #wanderlit',
      uploadedBy: '@AravindK_Author',
      uploaderRole: 'AUTHOR',
      linkedBookTitle: 'Shadows of Madurai',
      mood: 'Cozy',
      durationLabel: '0:58 • Cozy',
      status: 'APPROVED',
      flagReason: null,
      videoUrl: null,
      submittedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
    {
      id: 2,
      title: 'Midnight Clocktower Chapter Hook',
      caption: 'Why the thirteenth chime runs backwards in Candlelight Ward.',
      uploadedBy: '@JulianThorne',
      uploaderRole: 'AUTHOR',
      linkedBookTitle: 'The Midnight Horologist',
      mood: 'Mystery',
      durationLabel: '0:54 • Mystery',
      status: 'FLAGGED',
      flagReason: 'Audio/Copyright Match Check',
      videoUrl: null,
      submittedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: 3,
      title: 'Monsoon Sonnets Recital',
      caption: 'Bilingual Tamil & English monsoon verse recital under temple eaves.',
      uploadedBy: '@KavyaSundaram',
      uploaderRole: 'AUTHOR',
      linkedBookTitle: 'Monsoon Sonnets of Mylapore',
      mood: 'Poetry',
      durationLabel: '0:46 • Poetry',
      status: 'PENDING_REVIEW',
      flagReason: null,
      videoUrl: null,
      submittedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    },
    {
      id: 4,
      title: 'Realm Curators Pick: Cosmic Monasteries',
      caption: "Admin editorial spotlight featuring this week's indie worldbuilders.",
      uploadedBy: 'Master Archivist',
      uploaderRole: 'ADMIN',
      linkedBookTitle: 'Echoes Beyond Orion',
      mood: 'Fantasy',
      durationLabel: '0:60 • Fantasy',
      status: 'APPROVED',
      flagReason: null,
      videoUrl: null,
      submittedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    },
  ],
  orders: [
    {
      id: 1,
      orderCode: 'WL-ORD-9041',
      bookTitle: 'The Starlight Cartographer',
      readerName: 'Vishweshwari R.',
      readerEmail: 'vish@wanderlit.com',
      formatLabel: 'Bundle (Print + PDF)',
      amountCents: 129900,
      currency: 'INR',
      paymentStatus: 'PAID',
      fulfillmentStatus: 'DISPATCHED',
      trackingNumber: 'BLUEDART-8834921',
      orderedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: 2,
      orderCode: 'WL-ORD-9040',
      bookTitle: 'Shadows of Madurai',
      readerName: 'Karthik Subramanian',
      readerEmail: 'karthik.s@reader.in',
      formatLabel: 'Paperback',
      amountCents: 59900,
      currency: 'INR',
      paymentStatus: 'PAID',
      fulfillmentStatus: 'PENDING_DISPATCH',
      trackingNumber: null,
      orderedAt: new Date(Date.now() - 7 * 3600000).toISOString(),
    },
    {
      id: 3,
      orderCode: 'WL-ORD-9039',
      bookTitle: 'Monsoon Sonnets of Mylapore',
      readerName: 'Ananya Rao',
      readerEmail: 'ananya.rao@mail.com',
      formatLabel: 'PDF',
      amountCents: 29900,
      currency: 'INR',
      paymentStatus: 'PAID',
      fulfillmentStatus: 'DIGITAL_READY',
      trackingNumber: 'DIGITAL-INSTANT',
      orderedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    },
    {
      id: 4,
      orderCode: 'WL-ORD-9038',
      bookTitle: 'Chronicles of the Lotus Loom',
      readerName: 'Rohan Deshmukh',
      readerEmail: 'rohan.d@mail.com',
      formatLabel: 'Paperback',
      amountCents: 64900,
      currency: 'INR',
      paymentStatus: 'PAID',
      fulfillmentStatus: 'DELIVERED',
      trackingNumber: 'DELHIVERY-512093',
      orderedAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    },
    {
      id: 5,
      orderCode: 'WL-ORD-9037',
      bookTitle: 'The Seventh Platform at Midnight',
      readerName: 'Priya Nair',
      readerEmail: 'priya.n@mail.com',
      formatLabel: 'PDF',
      amountCents: 34900,
      currency: 'INR',
      paymentStatus: 'REFUNDED',
      fulfillmentStatus: 'CANCELLED',
      trackingNumber: null,
      orderedAt: new Date(Date.now() - 120 * 3600000).toISOString(),
    },
  ],
  reports: [
    {
      id: 1,
      caseCode: 'DMCA-2026-104',
      reportedTitle: 'Whispering Temple Vaults',
      claimantName: 'Madras Literary Press',
      claimType: 'COPYRIGHT_CLAIM',
      severity: 'HIGH',
      status: 'UNDER_REVIEW',
      claimantExcerpt: '"Beside the granite colonnade, twelve oil wicks mirrored the winter solstice alignment."',
      reportedExcerpt: '"Beneath the stone pillars, twelve brass lamps traced the solstice shadow."',
      resolutionNote: null,
      filedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    },
    {
      id: 2,
      caseCode: 'MOD-2026-089',
      reportedTitle: 'Crimson Lantern Alley',
      claimantName: 'Reader Community Flag',
      claimType: 'CONTENT_REPORT',
      severity: 'MEDIUM',
      status: 'INVESTIGATING',
      claimantExcerpt: 'Reported unlabelled mature chapter transition in Episode 4.',
      reportedExcerpt: 'Author notes indicate historical crime depiction; content advisory tag recommended.',
      resolutionNote: null,
      filedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    },
    {
      id: 3,
      caseCode: 'PLAG-2026-061',
      reportedTitle: 'Silver Monsoon Letters',
      claimantName: 'K. Rangarajan',
      claimType: 'PLAGIARISM',
      severity: 'LOW',
      status: 'RESOLVED_CLOSED',
      claimantExcerpt: 'Suspected overlap with 2021 anthology preface.',
      reportedExcerpt: 'Verified independent manuscript draft timestamps predating anthology release.',
      resolutionNote: 'Confirmed original timestamps.',
      filedAt: new Date(Date.now() - 96 * 3600000).toISOString(),
    },
  ],
  settings: DEFAULT_PLATFORM_SETTINGS,
  paymentConfig: DEFAULT_PAYMENT_CONFIG,
};

export function formatAdminCurrency(cents = 0, currency = 'INR') {
  const amount = (cents || 0) / 100;
  if (currency === 'USD') {
    return `$${amount.toFixed(2)}`;
  }
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatRelativeDate(isoString) {
  if (!isoString) return 'Recently';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export async function fetchAdminConsoleOverview() {
  try {
    const response = await api.get('/admin/console');
    return { data: response.data, fromMock: false };
  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      throw err;
    }
    return { data: MOCK_ADMIN_CONSOLE, fromMock: true };
  }
}

export async function fetchPendingAuthorRequests() {
  try {
    const response = await api.get('/admin/author-requests');
    return Array.isArray(response.data) ? response.data : [];
  } catch {
    return [];
  }
}

export async function approvePendingAuthorRequest(requestId) {
  const response = await api.post(`/admin/author-requests/${requestId}/approve`);
  return response.data;
}

export async function updateAdminUserStatus(userId, status) {
  const response = await api.patch(`/admin/users/${userId}/status`, { status });
  return response.data;
}

export async function updateAdminUserRole(userId, role) {
  const response = await api.patch(`/admin/users/${userId}/role`, { role });
  return response.data;
}

export async function reviewAdminBook(bookId, action, reason = null) {
  const response = await api.patch(`/admin/books/${bookId}/review`, { action, reason });
  return response.data;
}

export async function moderateAdminShort(shortId, action, reason = null) {
  const response = await api.patch(`/admin/shorts/${shortId}/moderate`, { action, reason });
  return response.data;
}

export async function updateAdminOrder(orderId, payload) {
  const response = await api.patch(`/admin/orders/${orderId}`, payload);
  return response.data;
}

export async function resolveAdminReport(reportId, action, resolutionNote = null) {
  const response = await api.patch(`/admin/reports/${reportId}`, { action, resolutionNote });
  return response.data;
}

export async function saveAdminPlatformSettings(settingsPayload) {
  const response = await api.put('/admin/settings', settingsPayload);
  return response.data;
}

export async function saveAdminPaymentConfig(paymentPayload) {
  const response = await api.put('/admin/payment-config', paymentPayload);
  return response.data;
}

export async function testAdminPaymentWebhook(gateway = 'Razorpay') {
  const response = await api.post('/admin/payment-config/test-webhook', { gateway });
  return response.data;
}
