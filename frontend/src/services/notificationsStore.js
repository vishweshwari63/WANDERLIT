import { BACKEND_ORIGIN } from './api';

const NOTIFICATIONS_STORAGE_KEY = 'wanderlit_shared_notifications_v1';
const SAVED_REELS_STORAGE_KEY = 'wanderlit_saved_reels_v1';
const SAVED_REELS_CACHE_NAME = 'wanderlit-saved-reels-v1';
const NOTIFICATIONS_EVENT = 'wanderlit:notifications-updated';

export function resolveMediaUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${BACKEND_ORIGIN}${normalizedPath}`;
}

export function getSharedNotifications() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushSharedNotification(notification) {
  if (typeof window === 'undefined' || !notification) return [];
  const nextItem = {
    id: notification.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: notification.title || 'WANDERLIT Dispatch',
    message: notification.message || '',
    type: notification.type || notification.eventType || 'REEL_EVENT',
    read: Boolean(notification.read),
    createdAt: notification.createdAt || notification.timestamp || new Date().toISOString(),
    authorId: notification.authorId ?? null,
    actorName: notification.actorName || '',
    reelTitle: notification.reelTitle || '',
  };
  const existing = getSharedNotifications();
  const deduped = existing.filter((n) => String(n.id) !== String(nextItem.id));
  const updated = [nextItem, ...deduped].slice(0, 25);
  try {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(NOTIFICATIONS_EVENT, { detail: updated }));
  return updated;
}

export function markSharedNotificationRead(id) {
  if (typeof window === 'undefined') return [];
  const updated = getSharedNotifications().map((n) =>
    String(n.id) === String(id) ? { ...n, read: true } : n
  );
  try {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(NOTIFICATIONS_EVENT, { detail: updated }));
  return updated;
}

export function markAllSharedNotificationsRead() {
  if (typeof window === 'undefined') return [];
  const updated = getSharedNotifications().map((n) => ({ ...n, read: true }));
  try {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(NOTIFICATIONS_EVENT, { detail: updated }));
  return updated;
}

export function subscribeSharedNotifications(listener) {
  if (typeof window === 'undefined') return () => {};
  const handler = () => listener(getSharedNotifications());
  window.addEventListener(NOTIFICATIONS_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(NOTIFICATIONS_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function getSavedReelsMap() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SAVED_REELS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveReelLocally(reel) {
  if (typeof window === 'undefined' || !reel?.id) return;
  const map = getSavedReelsMap();
  map[String(reel.id)] = {
    id: reel.id,
    title: reel.title,
    authorName: reel.authorName,
    authorHandle: reel.authorHandle,
    worldSlug: reel.worldSlug,
    moods: reel.moods,
    caption: reel.caption,
    hashtags: reel.hashtags,
    videoUrl: reel.videoUrl || null,
    audioUrl: reel.audioUrl || null,
    savedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(SAVED_REELS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }

  // Opportunistically cache media blob in Cache Storage for offline availability
  const mediaUrls = [resolveMediaUrl(reel.videoUrl), resolveMediaUrl(reel.audioUrl)].filter(Boolean);
  if (mediaUrls.length > 0 && 'caches' in window) {
    try {
      const cache = await window.caches.open(SAVED_REELS_CACHE_NAME);
      await Promise.allSettled(
        mediaUrls.map(async (url) => {
          const resp = await fetch(url, { credentials: url.startsWith(BACKEND_ORIGIN) ? 'include' : 'omit' });
          if (resp.ok) {
            await cache.put(url, resp.clone());
          }
        })
      );
    } catch {
      // Ignore CORS/offline cache errors silently
    }
  }
}

export function removeSavedReelLocally(reelId) {
  if (typeof window === 'undefined' || !reelId) return;
  const map = getSavedReelsMap();
  delete map[String(reelId)];
  try {
    window.localStorage.setItem(SAVED_REELS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function triggerBrowserDownload(href, filename) {
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function downloadReelMedia(reel) {
  if (!reel) return { ok: false, mode: 'none' };
  const safeSlug = (reel.title || 'wanderlit-reel')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const resolvedVideo = resolveMediaUrl(reel.videoUrl);
  const resolvedAudio = resolveMediaUrl(reel.audioUrl);
  const targetUrl = resolvedVideo || resolvedAudio;

  if (targetUrl) {
    const ext = resolvedVideo
      ? (targetUrl.match(/\.(mp4|webm|mov|m4v|ogg)(?:$|\?)/i)?.[1] || 'mp4')
      : (targetUrl.match(/\.(mp3|wav|ogg|m4a)(?:$|\?)/i)?.[1] || 'mp3');
    const filename = `${safeSlug}.${ext}`;

    try {
      const response = await fetch(targetUrl, {
        credentials: targetUrl.startsWith(BACKEND_ORIGIN) ? 'include' : 'omit',
      });
      if (!response.ok) throw new Error('Fetch failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      triggerBrowserDownload(objectUrl, filename);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
      return { ok: true, mode: 'blob', filename };
    } catch {
      // Cross-origin CORS fallback: direct anchor download / open
      triggerBrowserDownload(targetUrl, filename);
      return { ok: true, mode: 'direct', filename };
    }
  }

  // Fallback for scene-based 60s reels without an external MP4 asset
  const storyCardContent = [
    `WANDERLIT 60s Book Reel — ${reel.title}`,
    `Author: ${reel.authorName} (${reel.authorHandle})`,
    `World: ${reel.worldName} | Moods: ${(reel.moods || []).join(', ')}`,
    '',
    reel.caption,
    '',
    reel.hashtags || '#wanderlit #booktok',
    `Library Link: ${window.location.origin}/explore/world/${reel.worldSlug}?book=${encodeURIComponent(reel.title)}`,
  ].join('\n');
  const blob = new Blob([storyCardContent], { type: 'text/plain;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const filename = `${safeSlug}-reel-card.txt`;
  triggerBrowserDownload(objectUrl, filename);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
  return { ok: true, mode: 'card', filename };
}
