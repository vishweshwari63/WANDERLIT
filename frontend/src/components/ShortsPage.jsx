import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Disc3,
  Download,
  Eye,
  Film,
  Heart,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  Send,
  Share2,
  Sparkles,
  Star,
  UploadCloud,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import api from '../services/api';
import {
  downloadReelMedia,
  getSavedReelsMap,
  pushSharedNotification,
  removeSavedReelLocally,
  resolveMediaUrl,
  saveReelLocally,
} from '../services/notificationsStore';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import { useAmbienceAudio } from '../hooks/useAmbienceAudio';
import exploreHeroImg from '../assets/explore_hero.jpeg';
import heroReaderImg from '../assets/hero_reader.jpeg';
import quietLibraryImg from '../assets/Quiet_library.jpeg';
import GoldFiligreeCorner from './GoldFiligreeCorner';
import MyCornerProfile from './MyCornerProfile';
import { GoldSweepButton, ReaderTopBar } from './ReaderPrimitives';
import SparkleBackground from './SparkleBackground';
import FullViewReelOverlay from './shorts/FullViewReelOverlay';
import ShortsFeedControls from './shorts/ShortsFeedControls';

const DEFAULT_MOODS = ['Cozy', 'Mystery', 'Horror', 'Fantasy', 'Romance', 'Poetry', 'Adventure'];

const WINDOW_HOURS = {
  ALL: null,
  '24H': 24,
  '3D': 72,
  '5D': 120,
  '7D': 168,
  '30D': 720,
};

const SCENE_PRESETS = {
  candlelit_scroll: {
    image: quietLibraryImg,
    gradient: 'linear-gradient(160deg, rgba(61,16,28,0.52) 0%, rgba(11,10,12,0.88) 100%)',
    glowColor: '#E5C158',
    hookLabel: 'Forgotten Palm-Leaf Archive',
  },
  starlit_compass: {
    image: heroReaderImg,
    gradient: 'linear-gradient(160deg, rgba(24,36,68,0.48) 0%, rgba(11,10,12,0.88) 100%)',
    glowColor: '#E5C158',
    hookLabel: 'Celestial Cartography',
  },
  midnight_spire: {
    image: exploreHeroImg,
    gradient: 'linear-gradient(160deg, rgba(36,24,52,0.56) 0%, rgba(11,10,12,0.9) 100%)',
    glowColor: '#9D8EC7',
    hookLabel: 'Gaslamp Nocturne',
  },
  rose_letters: {
    image: heroReaderImg,
    gradient: 'linear-gradient(160deg, rgba(84,22,42,0.52) 0%, rgba(11,10,12,0.88) 100%)',
    glowColor: '#D97B93',
    hookLabel: 'Stitched Epistles',
  },
  monsoon_window: {
    image: quietLibraryImg,
    gradient: 'linear-gradient(160deg, rgba(28,38,54,0.56) 0%, rgba(11,10,12,0.9) 100%)',
    glowColor: '#9D8EC7',
    hookLabel: 'Monsoon Veranda Verse',
  },
  crimson_train: {
    image: exploreHeroImg,
    gradient: 'linear-gradient(160deg, rgba(72,14,24,0.58) 0%, rgba(11,10,12,0.92) 100%)',
    glowColor: '#C94B5C',
    hookLabel: 'Midnight Express',
  },
};

function mapAudioKeyToAmbienceId(audioKey = 'quiet_library') {
  switch (audioKey) {
    case 'rain_window':
      return 'rain-on-windowpane';
    case 'coffee_rain':
      return 'coffee-with-rain';
    case 'ocean_waves':
      return 'midnight-ocean-waves';
    case 'fireplace':
      return 'crackling-fireplace';
    case 'cozy_cafe':
      return 'cozy-cafe';
    case 'moonlight':
      return 'moonlight';
    case 'romantic':
      return 'romantic';
    case 'quiet_library':
    default:
      return 'quiet-library';
  }
}

function formatCompactCount(count = 0) {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
}

/** Interleaves reels across moods round-robin so consecutive scrolls feel varied. */
function interleaveByMood(reels) {
  const buckets = new Map();
  reels.forEach((reel) => {
    const primary = (reel.moods?.[0] || 'General').toLowerCase();
    if (!buckets.has(primary)) buckets.set(primary, []);
    buckets.get(primary).push(reel);
  });
  const queues = Array.from(buckets.values());
  const result = [];
  let added = true;
  while (added) {
    added = false;
    for (const q of queues) {
      if (q.length > 0) {
        result.push(q.shift());
        added = true;
      }
    }
  }
  return result;
}

/** Computes weighted recommendation score = views * 0.35 + likes * 0.45 + moodMatchBoost * 0.20 */
function computeAlgorithmScore(reel, selectedMood, affinityMoods) {
  const views = Number(reel.viewsCount || 0);
  const likes = Number(reel.likesCount || 0);
  const reelMoods = (reel.moods || []).map((m) => m.toLowerCase());

  let moodMatchBoost = 0;
  if (selectedMood && reelMoods.includes(selectedMood.toLowerCase())) {
    moodMatchBoost += 25000;
  }
  reelMoods.forEach((m) => {
    moodMatchBoost += (affinityMoods[m] || 0) * 6500;
  });
  if (reel.liked) moodMatchBoost += 4000;
  if (reel.saved) moodMatchBoost += 3500;

  return views * 0.35 + likes * 0.45 + moodMatchBoost * 0.2;
}

function MiniBookCover({ title, accentColor = '#E5C158', sceneTheme = 'candlelit_scroll' }) {
  const preset = SCENE_PRESETS[sceneTheme] || SCENE_PRESETS.candlelit_scroll;
  return (
    <div
      className="relative h-20 w-14 shrink-0 rounded-lg border border-[#E5C158]/45 overflow-hidden shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
      style={{ background: preset.gradient }}
    >
      <img
        src={preset.image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-lighten"
      />
      <div
        aria-hidden="true"
        className="absolute inset-1 rounded border opacity-70"
        style={{ borderColor: accentColor }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end p-1.5 bg-gradient-to-t from-[#0B0A0C]/90 via-transparent to-transparent">
        <span className="font-display text-[9px] font-semibold leading-tight text-[#F5F2EB] line-clamp-2 text-center">
          {title}
        </span>
      </div>
    </div>
  );
}

function QuickMatchModal({ moods, onClose, onSelectMatch }) {
  const [chosenMood, setChosenMood] = useState(moods[0] || 'Mystery');
  const [pace, setPace] = useState('immersive');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0A0C]/80 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        className="relative w-full max-w-lg rounded-3xl border border-[#E5C158]/40 bg-[#141015]/95 p-6 sm:p-8 text-[#F5F2EB] shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
      >
        <GoldFiligreeCorner positionClass="top-2.5 left-2.5" sizeClass="w-6 h-6" />
        <GoldFiligreeCorner positionClass="top-2.5 right-2.5 rotate-90" sizeClass="w-6 h-6" />

        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 font-quest text-[10px] uppercase tracking-[0.24em] text-[#E5C158]">
              <Clock className="w-3 h-3" />
              60-Second TBR Rescue
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
              Quick Book Match
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick match"
            className="h-8 w-8 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] hover:bg-[#3D101C]/45 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7]">
              1. Pick Tonight&apos;s Literary Mood
            </label>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setChosenMood(mood)}
                  className={`rounded-full px-3.5 py-1.5 font-quest text-xs border transition-all cursor-pointer ${
                    chosenMood === mood
                      ? 'bg-[#E5C158] text-[#0B0A0C] border-[#E5C158] font-semibold'
                      : 'border-[#E5C158]/30 text-[#F5F2EB]/85 hover:border-[#E5C158]'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-quest text-[11px] uppercase tracking-wider text-[#9D8EC7]">
              2. Preferred Escape Energy
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'gentle', label: 'Slow & Cozy' },
                { id: 'immersive', label: 'Deep World' },
                { id: 'twist', label: 'Page-Turner' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPace(opt.id)}
                  className={`rounded-xl px-3 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                    pace === opt.id
                      ? 'bg-[#3D101C]/75 border-[#E5C158] text-[#F2D675]'
                      : 'bg-[#0B0A0C]/65 border-[#E5C158]/25 text-[#F5F2EB]/75 hover:border-[#E5C158]/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-xs font-quest uppercase tracking-wider text-[#9D8EC7] hover:text-[#F5F2EB] cursor-pointer"
            >
              Cancel
            </button>
            <GoldSweepButton
              onClick={() => onSelectMatch(chosenMood)}
              className="px-6 py-2.5 text-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Reveal Matching Reel</span>
            </GoldSweepButton>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function PublishReelModal({ onClose, onCreated }) {
  const [title, setTitle] = useState('');
  const [worldSlug, setWorldSlug] = useState('fantasy');
  const [moods, setMoods] = useState('Cozy');
  const [videoFile, setVideoFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('#booktok #wanderlit');
  const [videoUrl, setVideoUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const videoPickerRef = useRef(null);

  const handleVideoFileSelect = (file) => {
    if (!file) return;
    setVideoFile(file);
    setErr('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr('');
    try {
      let resolvedVideoUrl = videoUrl.trim() || null;
      if (videoFile) {
        const formData = new FormData();
        formData.append('file', videoFile);
        const uploadRes = await api.post('/reader/shorts/upload-video', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        resolvedVideoUrl = uploadRes.data?.videoUrl || resolvedVideoUrl;
      }

      const response = await api.post('/reader/shorts', {
        title,
        worldSlug,
        moods,
        caption,
        hashtags,
        videoUrl: resolvedVideoUrl,
        audioUrl: audioUrl.trim() || null,
      });
      onCreated(response.data);
      onClose();
    } catch (error) {
      setErr(error.response?.data?.message || 'Unable to publish reel right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0A0C]/80 backdrop-blur-md p-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        className="relative w-full max-w-lg rounded-3xl border border-[#E5C158]/40 bg-[#141015]/95 p-6 sm:p-8 text-[#F5F2EB] shadow-[0_30px_80px_rgba(0,0,0,0.85)] space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
              Author &amp; Admin Studio
            </span>
            <h3 className="font-display text-2xl font-semibold">Publish 60s Book Reel</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish reel modal"
            className="h-8 w-8 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {err && <p className="text-xs text-[#E05252]">{err}</p>}

        <div className="space-y-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book title (e.g. Shadows of Madurai)"
            className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3.5 py-2.5 text-sm focus:border-[#E5C158] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={worldSlug}
              onChange={(e) => setWorldSlug(e.target.value)}
              className="rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2.5 text-sm focus:border-[#E5C158] focus:outline-none"
            >
              <option value="fantasy">Fantasy</option>
              <option value="mystery">Mystery</option>
              <option value="horror">Horror</option>
              <option value="romance">Romance</option>
              <option value="poetry">Poetry</option>
              <option value="literature">Literature</option>
              <option value="fiction">Fiction</option>
              <option value="non-fiction">Non-Fiction</option>
              <option value="self-help">Self-Help</option>
            </select>
            <select
              aria-label="Reel mood"
              value={moods}
              onChange={(e) => setMoods(e.target.value)}
              className="rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2.5 text-sm focus:border-[#E5C158] focus:outline-none"
            >
              {DEFAULT_MOODS.map((m) => (
                <option key={m} value={m}>
                  Mood: {m}
                </option>
              ))}
            </select>
          </div>

          {/* Upload Video Dropzone */}
          <div className="space-y-1.5">
            <label className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#E5C158]">
              Upload Video Reel (.MP4 / .WEBM / .MOV)
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleVideoFileSelect(e.dataTransfer?.files?.[0]);
              }}
              onClick={() => videoPickerRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') videoPickerRef.current?.click();
              }}
              className={`rounded-2xl border-2 border-dashed p-4 text-center transition-all cursor-pointer ${
                dragActive
                  ? 'border-[#E5C158] bg-[#E5C158]/10'
                  : 'border-[#E5C158]/35 bg-[#0B0A0C]/70 hover:border-[#E5C158]/75'
              }`}
            >
              <input
                ref={videoPickerRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/*"
                onChange={(e) => handleVideoFileSelect(e.target.files?.[0])}
                className="hidden"
              />
              <div className="mx-auto h-9 w-9 rounded-xl bg-[#E5C158]/15 border border-[#E5C158]/35 text-[#E5C158] flex items-center justify-center mb-1.5">
                <UploadCloud className="w-4 h-4" />
              </div>
              <div className="font-quest text-xs uppercase tracking-wider text-[#F2D675]">
                {videoFile
                  ? `${videoFile.name} (${Math.max(0.1, videoFile.size / (1024 * 1024)).toFixed(1)} MB)`
                  : 'Click or Drag & Drop 60s Video File'}
              </div>
              <p className="text-[11px] text-[#9D8EC7] mt-0.5">MP4, WebM or MOV up to 50 MB</p>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-quest text-[10px] uppercase tracking-[0.2em] text-[#9D8EC7]">
              Description of Video
            </label>
            <textarea
              required
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="60-second promotional hook & book pitch..."
              className="w-full rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3.5 py-2.5 text-sm focus:border-[#E5C158] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder="#booktok #wanderlit"
              className="rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2 text-xs focus:border-[#E5C158] focus:outline-none"
            />
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="External MP4 URL (optional)"
              className="rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2 text-xs focus:border-[#E5C158] focus:outline-none"
            />
            <input
              type="url"
              value={audioUrl}
              onChange={(e) => setAudioUrl(e.target.value)}
              placeholder="Audio track URL (optional)"
              className="rounded-xl border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-3 py-2 text-xs focus:border-[#E5C158] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2 text-xs text-[#9D8EC7] cursor-pointer"
          >
            Cancel
          </button>
          <GoldSweepButton type="submit" disabled={submitting} className="px-6 py-2.5 text-xs">
            <Film className="w-3.5 h-3.5" />
            <span>{submitting ? 'Publishing...' : 'Publish Reel'}</span>
          </GoldSweepButton>
        </div>
      </motion.form>
    </div>
  );
}

export default function ShortsPage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [shortsData, setShortsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Feed filters & modes
  const [selectedMood, setSelectedMood] = useState(null);
  const [feedMode, setFeedMode] = useState('mixed'); // 'mixed' | 'recommended'
  const [sortBy, setSortBy] = useState('LATEST'); // 'LATEST' | 'OLDEST' | 'MOST_LIKED' | 'MOST_VIEWED'
  const [postedWindow, setPostedWindow] = useState('ALL'); // 'ALL' | '24H' | '3D' | '5D' | '7D' | '30D'
  const [referenceNowMs, setReferenceNowMs] = useState(() => Date.now());
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedLocalMap, setSavedLocalMap] = useState(() => getSavedReelsMap());

  // Playback, vertical feed & full view state
  const [activeIndex, setActiveIndex] = useState(0);
  const [isReelPlaying, setIsReelPlaying] = useState(true);
  const [elapsedInReel, setElapsedInReel] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [volume, setVolume] = useState(75);
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const [downloadingReelId, setDownloadingReelId] = useState(null);

  // Modals & notifications
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickMatchOpen, setQuickMatchOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const feedContainerRef = useRef(null);
  const reelSlotRefs = useRef([]);
  const videoRefs = useRef({});
  const fullViewVideoRef = useRef(null);
  const reelAudioRef = useRef(null);
  const recordedViewsRef = useRef(new Set());
  const audio = useAmbienceAudio();

  const loadShorts = useCallback(async () => {
    try {
      const response = await api.get('/reader/shorts');
      setShortsData(response.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load WANDERLIT Shorts right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await api.get('/reader/shorts');
        if (active) {
          setShortsData(response.data);
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(err.response?.data?.message || 'Unable to load WANDERLIT Shorts right now.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? '' : prev));
    }, 2800);
  }, []);

  const moods = shortsData?.moods?.length ? shortsData.moods : DEFAULT_MOODS;
  const allReels = useMemo(() => shortsData?.reels || [], [shortsData?.reels]);

  // Mood affinity map from user's liked/saved reels for Recommended algorithm
  const affinityMoods = useMemo(() => {
    const counts = {};
    allReels.forEach((r) => {
      if (r.liked || r.saved) {
        (r.moods || []).forEach((m) => {
          const k = m.toLowerCase();
          counts[k] = (counts[k] || 0) + (r.liked ? 2 : 1);
        });
      }
    });
    return counts;
  }, [allReels]);

  const visibleReels = useMemo(() => {
    let list = [...allReels];

    // 1. Saved-only filter (checks backend saved or local saved cache)
    if (savedOnly) {
      const savedMatches = list.filter(
        (r) => r.saved || Boolean(savedLocalMap[String(r.id)])
      );
      list = savedMatches;
    }

    // 2. Posted By (time window) filter
    const maxHours = WINDOW_HOURS[postedWindow];
    if (maxHours != null) {
      const cutoffMs = referenceNowMs - maxHours * 3600 * 1000;
      list = list.filter((r) => {
        if (!r.createdAt) return true;
        return new Date(r.createdAt).getTime() >= cutoffMs;
      });
    }

    // 3. Mood pill filter (if selected)
    if (selectedMood) {
      const moodFiltered = list.filter((reel) =>
        (reel.moods || []).some((m) => m.toLowerCase() === selectedMood.toLowerCase())
      );
      if (moodFiltered.length > 0) {
        list = moodFiltered;
      }
    }

    // 4. Sort selector
    list.sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      if (sortBy === 'OLDEST') return ta - tb;
      if (sortBy === 'MOST_LIKED') return (b.likesCount || 0) - (a.likesCount || 0);
      if (sortBy === 'MOST_VIEWED') return (b.viewsCount || 0) - (a.viewsCount || 0);
      return tb - ta; // LATEST
    });

    // 5. Feed Mode: Mixed-Up Moods vs Recommended (Algorithm)
    if (feedMode === 'recommended') {
      list.sort(
        (a, b) =>
          computeAlgorithmScore(b, selectedMood, affinityMoods) -
          computeAlgorithmScore(a, selectedMood, affinityMoods)
      );
    } else if (!selectedMood && sortBy === 'LATEST') {
      list = interleaveByMood(list);
    }

    return list;
  }, [
    allReels,
    savedOnly,
    savedLocalMap,
    postedWindow,
    referenceNowMs,
    selectedMood,
    sortBy,
    feedMode,
    affinityMoods,
  ]);

  const safeIndex = visibleReels.length > 0 ? Math.min(activeIndex, visibleReels.length - 1) : 0;
  const activeReel = visibleReels[safeIndex] || null;

  const nextUpReels = useMemo(() => {
    if (visibleReels.length <= 1) return [];
    const list = [];
    for (let i = 1; i <= Math.min(4, visibleReels.length - 1); i++) {
      list.push({
        reel: visibleReels[(safeIndex + i) % visibleReels.length],
        targetIndex: (safeIndex + i) % visibleReels.length,
      });
    }
    return list;
  }, [visibleReels, safeIndex]);

  // Smoothly scroll vertical container to a specific reel index
  const scrollToReelIndex = useCallback(
    (targetIdx) => {
      if (visibleReels.length === 0) return;
      const bounded = ((targetIdx % visibleReels.length) + visibleReels.length) % visibleReels.length;
      setActiveIndex(bounded);
      setElapsedInReel(0);
      setIsReelPlaying(true);
      const slotEl = reelSlotRefs.current[bounded];
      if (slotEl && !fullViewOpen) {
        slotEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [visibleReels.length, fullViewOpen, prefersReducedMotion]
  );

  const stepReel = useCallback(
    (delta) => {
      if (visibleReels.length <= 1) return;
      scrollToReelIndex(safeIndex + delta);
    },
    [visibleReels.length, safeIndex, scrollToReelIndex]
  );

  // IntersectionObserver on vertical snap feed so centered reel becomes active automatically
  useEffect(() => {
    const rootEl = feedContainerRef.current;
    if (!rootEl || visibleReels.length === 0 || fullViewOpen) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio)) {
            bestEntry = entry;
          }
        }
        if (bestEntry) {
          const idx = Number(bestEntry.target.getAttribute('data-reel-index'));
          if (!Number.isNaN(idx)) {
            setActiveIndex((prev) => {
              if (prev !== idx) {
                setElapsedInReel(0);
                setIsReelPlaying(true);
              }
              return idx;
            });
          }
        }
      },
      { root: rootEl, threshold: [0.55, 0.75] }
    );

    reelSlotRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [visibleReels, fullViewOpen]);

  // Record a view once per reel when it becomes active
  useEffect(() => {
    if (!activeReel?.id || recordedViewsRef.current.has(activeReel.id)) return;
    recordedViewsRef.current.add(activeReel.id);
    api
      .post(`/shorts/${activeReel.id}/view`)
      .then((res) => {
        setShortsData((prev) =>
          prev
            ? {
                ...prev,
                reels: prev.reels.map((r) =>
                  r.id === activeReel.id ? { ...r, viewsCount: res.data.viewsCount } : r
                ),
              }
            : prev
        );
      })
      .catch(() => {
        // ignore non-fatal view telemetry error
      });
  }, [activeReel?.id]);

  // Synchronized <video>, <audio>, and Web Audio soundscape playback for ONLY the active reel
  useEffect(() => {
    // Pause and mute all inactive reel <video> elements
    Object.entries(videoRefs.current).forEach(([idStr, vid]) => {
      if (!vid) return;
      const isCurrent = activeReel && String(activeReel.id) === idStr && !fullViewOpen;
      if (!isCurrent) {
        vid.pause();
        vid.muted = true;
      }
    });

    if (!activeReel) return;

    const resolvedVideo = resolveMediaUrl(activeReel.videoUrl);
    const resolvedAudio = resolveMediaUrl(activeReel.audioUrl);
    const activeVideoEl = fullViewOpen
      ? fullViewVideoRef.current
      : videoRefs.current[String(activeReel.id)];
    const audioEl = reelAudioRef.current;
    const normalizedVol = Math.max(0, Math.min(1, volume / 100));

    // Sync active <video>
    if (activeVideoEl && resolvedVideo) {
      activeVideoEl.volume = normalizedVol;
      activeVideoEl.muted = !audioEnabled || Boolean(resolvedAudio);
      if (isReelPlaying) {
        activeVideoEl.play().catch(() => {
          // Graceful browser autoplay fallback: retry muted so video still plays
          activeVideoEl.muted = true;
          activeVideoEl.play().catch(() => {});
          setAudioEnabled(false);
        });
      } else {
        activeVideoEl.pause();
      }
    }

    // Sync separate <audio> track if provided
    if (audioEl) {
      if (resolvedAudio && audioEnabled && isReelPlaying) {
        if (audioEl.src !== resolvedAudio) {
          audioEl.src = resolvedAudio;
        }
        audioEl.volume = normalizedVol;
        audioEl.play().catch(() => {
          setAudioEnabled(false);
        });
      } else {
        audioEl.pause();
      }
    }

    // Sync procedural Web Audio ambience fallback when reel has no external video/audio URL
    const needsFallbackAmbience = !resolvedVideo && !resolvedAudio;
    const targetAmbienceId = mapAudioKeyToAmbienceId(activeReel.audioKey);
    audio.setVolume(volume);
    if (needsFallbackAmbience && audioEnabled && isReelPlaying) {
      if (audio.activeId !== targetAmbienceId || !audio.isPlaying) {
        audio.selectAndPlay(targetAmbienceId).catch(() => {});
      }
    } else if (audio.isPlaying) {
      audio.togglePlayPause().catch(() => {});
    }
  }, [activeReel, isReelPlaying, audioEnabled, volume, fullViewOpen, audio]);

  // 60-second animated timeline progress while playing
  useEffect(() => {
    if (!isReelPlaying || !activeReel || prefersReducedMotion) return undefined;
    const duration = activeReel.durationSeconds || 60;
    const timer = window.setInterval(() => {
      setElapsedInReel((prev) => (prev + 0.25 >= duration ? 0 : prev + 0.25));
    }, 250);
    return () => window.clearInterval(timer);
  }, [isReelPlaying, activeReel, prefersReducedMotion]);

  // Keyboard navigation (Up/Down/Left/Right) when no modal/fullview is capturing it
  useEffect(() => {
    const onKeyDown = (e) => {
      if (commentsOpen || quickMatchOpen || publishOpen || fullViewOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepReel(1);
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepReel(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commentsOpen, quickMatchOpen, publishOpen, fullViewOpen, stepReel]);

  const handleMoodSelect = (mood) => {
    setSelectedMood((prev) => (prev === mood ? null : mood));
    setActiveIndex(0);
    setElapsedInReel(0);
    setIsReelPlaying(true);
    feedContainerRef.current?.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const handleToggleReelPlay = () => {
    setIsReelPlaying((prev) => !prev);
  };

  const handleToggleAudio = async (e) => {
    e?.stopPropagation?.();
    if (!activeReel) return;
    const nextEnabled = !audioEnabled;
    setAudioEnabled(nextEnabled);

    const resolvedAudio = resolveMediaUrl(activeReel.audioUrl);
    const resolvedVideo = resolveMediaUrl(activeReel.videoUrl);
    if (nextEnabled) {
      if (resolvedAudio && reelAudioRef.current) {
        reelAudioRef.current.src = resolvedAudio;
        reelAudioRef.current.volume = volume / 100;
        reelAudioRef.current.play().catch(() => {});
      } else if (resolvedVideo) {
        const vid = fullViewOpen
          ? fullViewVideoRef.current
          : videoRefs.current[String(activeReel.id)];
        if (vid) {
          vid.muted = false;
          vid.volume = volume / 100;
          vid.play().catch(() => {});
        }
      } else {
        await audio.selectAndPlay(mapAudioKeyToAmbienceId(activeReel.audioKey));
      }
      setIsReelPlaying(true);
    }
  };

  const handleToggleLike = async (e, targetReel = activeReel) => {
    e?.stopPropagation?.();
    if (!targetReel) return;
    const willLike = !targetReel.liked;
    const actorName = shortsData?.profile?.fullName || user?.fullName || 'A reader';
    const timestamp = new Date().toISOString();

    setShortsData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        reels: prev.reels.map((r) =>
          r.id === targetReel.id
            ? {
                ...r,
                liked: willLike,
                likesCount: r.likesCount + (willLike ? 1 : -1),
              }
            : r
        ),
      };
    });

    try {
      const res = await api.post(`/shorts/${targetReel.id}/like`, {
        authorId: targetReel.authorId,
        eventType: 'REEL_LIKE',
        actorName,
        reelTitle: targetReel.title,
        timestamp,
      });

      if (res.data?.liked) {
        const notifPayload = res.data.authorNotification || {
          title: `${actorName} liked your reel`,
          message: `${actorName} liked "${targetReel.title}".`,
          type: 'REEL_LIKE',
          authorId: targetReel.authorId,
          actorName,
          reelTitle: targetReel.title,
          createdAt: timestamp,
        };
        pushSharedNotification(notifPayload);
      }

      setShortsData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          reels: prev.reels.map((r) =>
            r.id === targetReel.id
              ? { ...r, liked: res.data.liked, likesCount: res.data.likesCount }
              : r
          ),
        };
      });
    } catch {
      loadShorts();
    }
  };

  const handleToggleSave = async (e, targetReel = activeReel) => {
    e?.stopPropagation?.();
    if (!targetReel) return;
    const nextSaved = !targetReel.saved;

    setShortsData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        reels: prev.reels.map((r) => (r.id === targetReel.id ? { ...r, saved: nextSaved } : r)),
      };
    });

    if (nextSaved) {
      await saveReelLocally(targetReel);
    } else {
      removeSavedReelLocally(targetReel.id);
    }
    setSavedLocalMap(getSavedReelsMap());

    try {
      const res = await api.post(`/shorts/${targetReel.id}/save`);
      showToast(res.data.saved ? 'Saved to your device' : 'Removed from saved reels.');
    } catch {
      showToast(nextSaved ? 'Saved to your device' : 'Removed from saved reels.');
    }
  };

  const handleDownloadReel = async (e, targetReel = activeReel) => {
    e?.stopPropagation?.();
    if (!targetReel || downloadingReelId === targetReel.id) return;
    setDownloadingReelId(targetReel.id);
    try {
      const result = await downloadReelMedia(targetReel);
      if (result.ok) {
        showToast(
          result.mode === 'card'
            ? `Downloaded ${result.filename} to your device.`
            : `Downloading ${result.filename}...`
        );
      }
    } catch {
      showToast('Unable to download reel right now.');
    } finally {
      setDownloadingReelId(null);
    }
  };

  const handleToggleFollow = async (e, targetReel = activeReel) => {
    e?.stopPropagation?.();
    if (!targetReel?.authorId) return;
    const targetAuthorId = targetReel.authorId;
    setShortsData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        reels: prev.reels.map((r) =>
          r.authorId === targetAuthorId ? { ...r, following: !r.following } : r
        ),
      };
    });
    try {
      const res = await api.post(`/authors/${targetAuthorId}/follow`);
      setShortsData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          reels: prev.reels.map((r) =>
            r.authorId === targetAuthorId ? { ...r, following: res.data.following } : r
          ),
        };
      });
    } catch {
      loadShorts();
    }
  };

  const handleShareReel = async (e, targetReel = activeReel) => {
    e?.stopPropagation?.();
    if (!targetReel) return;
    const shareUrl = `${window.location.origin}/explore/world/${targetReel.worldSlug}?book=${encodeURIComponent(
      targetReel.title
    )}`;
    try {
      await navigator.clipboard?.writeText(shareUrl);
      showToast('Copied direct library link to clipboard.');
    } catch {
      showToast(`Share ${targetReel.title} from WANDERLIT Shorts`);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!activeReel || !commentText.trim() || commentSubmitting) return;
    setCommentSubmitting(true);
    const actorName = shortsData?.profile?.fullName || user?.fullName || 'A reader';
    const preview = commentText.trim().slice(0, 90);
    const timestamp = new Date().toISOString();

    try {
      const res = await api.post(`/shorts/${activeReel.id}/comments`, {
        commentText: commentText.trim(),
        authorId: activeReel.authorId,
        eventType: 'REEL_COMMENT',
        actorName,
        reelTitle: activeReel.title,
        commentPreview: preview,
        timestamp,
      });

      const notifPayload = res.data?.authorNotification || {
        title: `${actorName} commented on your reel`,
        message: `${actorName} on "${activeReel.title}": "${preview}"`,
        type: 'REEL_COMMENT',
        authorId: activeReel.authorId,
        actorName,
        reelTitle: activeReel.title,
        createdAt: timestamp,
      };
      pushSharedNotification(notifPayload);

      setShortsData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          reels: prev.reels.map((r) =>
            r.id === activeReel.id
              ? {
                  ...r,
                  commentsCount: (r.commentsCount || 0) + 1,
                  comments: [res.data, ...(r.comments || [])],
                }
              : r
          ),
        };
      });
      setCommentText('');
      showToast('Comment posted & author notified.');
    } catch {
      showToast('Unable to post comment right now.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleTakeMeToBook = (e, targetReel = activeReel) => {
    e?.stopPropagation?.();
    if (!targetReel) return;
    navigate(
      `/explore/world/${encodeURIComponent(targetReel.worldSlug || 'fantasy')}?book=${encodeURIComponent(
        targetReel.title
      )}`
    );
  };

  const handleNavSelect = (tabId) => {
    if (tabId === 'home') navigate('/dashboard');
    else if (tabId === 'explore') navigate('/explore');
    else if (tabId === 'shorts') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else if (tabId === 'orders') navigate('/dashboard?tab=orders');
  };

  const handleMarkNotificationRead = async (id) => {
    setShortsData((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          }
        : prev
    );
    try {
      await api.post(`/reader/notifications/${id}/read`);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    setShortsData((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
          }
        : prev
    );
    try {
      await api.post('/reader/notifications/read-all');
    } catch {
      // ignore
    }
  };

  const profile = shortsData?.profile;
  const displayName = profile?.fullName || user?.fullName || 'Wanderer';
  const canPublish =
    Array.isArray(user?.roles) && (user.roles.includes('AUTHOR') || user.roles.includes('ADMIN'));

  const pageBg = isDark ? 'bg-[#0B0A0C] text-[#F5F2EB]' : 'bg-[#F6EEDD] text-[#1F1712]';
  const glassCard = isDark
    ? 'bg-[#141015]/82 border-[#E5C158]/28 text-[#F5F2EB]'
    : 'bg-[#FFFBF1]/90 border-[#B98E28]/35 text-[#1F1712]';
  const subText = isDark ? 'text-[#9D8EC7]' : 'text-[#6A5A7E]';

  const activePreset = activeReel
    ? SCENE_PRESETS[activeReel.sceneTheme] || SCENE_PRESETS.candlelit_scroll
    : SCENE_PRESETS.candlelit_scroll;
  const progressPct = activeReel
    ? Math.min(100, (elapsedInReel / Math.max(1, activeReel.durationSeconds || 60)) * 100)
    : 0;
  const savedCount = Object.keys(savedLocalMap).length;

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden font-body transition-colors duration-300 ${pageBg}`}
    >
      {isDark && <SparkleBackground />}

      {/* Hidden synchronized audio element for reels with dedicated audioUrl */}
      <audio ref={reelAudioRef} loop preload="auto" className="hidden" />

      {/* Atmospheric Deep Charcoal + Dark Burgundy + Champagne Gold Portal Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 22% 16%, rgba(61, 16, 28, 0.52) 0%, transparent 48%), radial-gradient(circle at 76% 36%, rgba(229, 193, 88, 0.12) 0%, transparent 45%)'
            : 'radial-gradient(circle at 22% 16%, rgba(229, 193, 88, 0.18) 0%, transparent 48%), radial-gradient(circle at 76% 36%, rgba(157, 142, 199, 0.14) 0%, transparent 45%)',
        }}
      />

      <ReaderTopBar
        activeTab="shorts"
        onSelectTab={handleNavSelect}
        isDark={isDark}
        notifications={shortsData?.notifications || []}
        notificationsOpen={notificationsOpen}
        onToggleNotifications={() => setNotificationsOpen((p) => !p)}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllRead}
        profile={profile}
        displayName={displayName}
        onOpenProfile={() => {
          setNotificationsOpen(false);
          setProfileOpen(true);
        }}
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {loading ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#E5C158]/30 border-t-[#E5C158] animate-spin" />
            <p className="font-quest text-xs uppercase tracking-[0.22em] text-[#E5C158]">
              Tuning Your 60s Book Reels...
            </p>
          </div>
        ) : errorMsg ? (
          <div className={`rounded-3xl border p-8 text-center space-y-4 ${glassCard}`}>
            <p className="text-sm text-[#E05252]">{errorMsg}</p>
            <button
              type="button"
              onClick={loadShorts}
              className="rounded-full px-5 py-2 font-quest text-xs uppercase tracking-wider bg-[#E5C158] text-[#0B0A0C] font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* 1. FIXED AS-IS: Hero Banner: Overwhelmed by your TBR? */}
            <motion.section
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.45 }}
              className={`relative rounded-2xl border overflow-hidden px-6 sm:px-9 py-6 sm:py-7 backdrop-blur-xl ${glassCard}`}
              style={{
                boxShadow: isDark
                  ? '0 22px 60px rgba(0,0,0,0.68), 0 0 38px rgba(229,193,88,0.08)'
                  : '0 18px 46px rgba(45,28,12,0.1)',
              }}
            >
              <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-6 h-6" />
              <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass="w-6 h-6" />
              <GoldFiligreeCorner positionClass="bottom-2 right-2 rotate-180" sizeClass="w-6 h-6" />
              <GoldFiligreeCorner positionClass="bottom-2 left-2 -rotate-90" sizeClass="w-6 h-6" />

              {/* Right-side blended illuminated open-book atmosphere */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-72 md:w-96 overflow-hidden"
              >
                <img
                  src={heroReaderImg}
                  alt=""
                  className="h-full w-full object-cover object-center opacity-55"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: isDark
                      ? 'linear-gradient(90deg, #141015 4%, rgba(20,16,21,0.45) 48%, rgba(20,16,21,0.18) 100%)'
                      : 'linear-gradient(90deg, #FFFBF1 6%, rgba(255,251,241,0.5) 50%, rgba(255,251,241,0.2) 100%)',
                  }}
                />
              </div>

              <div className="relative z-10 max-w-xl space-y-3">
                <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
                  Overwhelmed by your <span className="italic text-[#E5C158]">TBR?</span>
                </h1>
                <p className={`text-sm sm:text-base ${isDark ? 'text-[#F5F2EB]/78' : 'text-[#4A3828]'}`}>
                  Find your exact next read in 60 sec.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setQuickMatchOpen(true)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                      isDark
                        ? 'border-[#E5C158]/40 bg-[#0B0A0C]/75 text-[#F5F2EB] hover:border-[#E5C158] hover:shadow-[0_0_20px_rgba(229,193,88,0.28)]'
                        : 'border-[#B98E28]/45 bg-[#FFFDF7] text-[#1F1712] hover:border-[#B98E28]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-[#E5C158]" />
                    <span>Start Quick Match</span>
                  </button>
                </div>
              </div>
            </motion.section>

            {/* 2. FIXED AS-IS: Mood Selector Pill Strip */}
            <section className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 -inset-y-2 rounded-full blur-2xl opacity-35"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 50%, rgba(229,193,88,0.28), transparent 72%)',
                }}
              />

              <div
                className={`relative rounded-full border px-4 sm:px-6 py-2.5 backdrop-blur-xl flex items-center gap-3 overflow-x-auto ${glassCard}`}
                style={{ scrollbarWidth: 'none' }}
              >
                <span className="font-display text-base sm:text-lg whitespace-nowrap shrink-0 pr-1">
                  What mood looking for?
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  {moods.map((mood) => {
                    const isActive = selectedMood === mood;
                    return (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => handleMoodSelect(mood)}
                        className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#E5C158]/22 border-[#E5C158] text-[#F2D675] shadow-[0_0_18px_rgba(229,193,88,0.34)]'
                            : isDark
                              ? 'bg-[#0B0A0C]/65 border-[#E5C158]/24 text-[#F5F2EB]/80 hover:border-[#E5C158]/65 hover:text-[#F2D675]'
                              : 'bg-[#FFFDF7] border-[#B98E28]/30 text-[#4A3828] hover:border-[#B98E28]'
                        }`}
                      >
                        {mood}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 3. Feed Mode, Sort, Posted-By Controls + Vertical Instagram Reels Stage */}
            <motion.section
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.4 }}
              className="space-y-5 pt-1"
            >
              <ShortsFeedControls
                feedMode={feedMode}
                onChangeFeedMode={(mode) => {
                  setFeedMode(mode);
                  setActiveIndex(0);
                  feedContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                }}
                sortBy={sortBy}
                onChangeSortBy={(nextSort) => {
                  setSortBy(nextSort);
                  setActiveIndex(0);
                  feedContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                }}
                postedWindow={postedWindow}
                onChangePostedWindow={(win) => {
                  setReferenceNowMs(Date.now());
                  setPostedWindow(win);
                  setActiveIndex(0);
                  feedContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                }}
                savedOnly={savedOnly}
                onToggleSavedOnly={() => {
                  setSavedOnly((prev) => !prev);
                  setActiveIndex(0);
                  feedContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                }}
                savedCount={savedCount}
                canPublish={canPublish}
                onOpenPublish={() => setPublishOpen(true)}
                selectedMood={selectedMood}
                onClearMood={() => handleMoodSelect(selectedMood)}
                isDark={isDark}
                totalReelsCount={visibleReels.length}
              />

              {visibleReels.length === 0 ? (
                <div className={`rounded-3xl border p-10 text-center space-y-3 ${glassCard}`}>
                  <p className="font-display text-2xl font-semibold">
                    No reels match your current filter window
                  </p>
                  <p className={`text-xs ${subText}`}>
                    Try switching Posted By back to &ldquo;All Time&rdquo; or clearing the Saved
                    filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPostedWindow('ALL');
                      setSavedOnly(false);
                      setSelectedMood(null);
                    }}
                    className="rounded-full px-5 py-2 font-quest text-xs uppercase tracking-wider bg-[#E5C158] text-[#0B0A0C] font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left / Center: Vertical Snap-Y Instagram Reels Feed */}
                  <div className="lg:col-span-7 flex items-center justify-center gap-3 sm:gap-4">
                    <div
                      ref={feedContainerRef}
                      aria-label="Vertical book reels feed"
                      className="w-full max-w-[380px] h-[calc(100vh-11rem)] min-h-[540px] max-h-[680px] overflow-y-auto snap-y snap-mandatory no-scrollbar rounded-3xl space-y-5"
                    >
                      {visibleReels.map((reel, idx) => {
                        const preset =
                          SCENE_PRESETS[reel.sceneTheme] || SCENE_PRESETS.candlelit_scroll;
                        const isActiveSlot = idx === safeIndex;
                        const resolvedVideo = resolveMediaUrl(reel.videoUrl);
                        const hasSeparateAudio = Boolean(resolveMediaUrl(reel.audioUrl));

                        return (
                          <div
                            key={reel.id}
                            ref={(el) => {
                              reelSlotRefs.current[idx] = el;
                            }}
                            data-reel-index={idx}
                            onClick={() => {
                              if (isActiveSlot) handleToggleReelPlay();
                              else scrollToReelIndex(idx);
                            }}
                            className="relative snap-start h-full w-full rounded-3xl border-2 border-[#E5C158]/60 overflow-hidden bg-[#0B0A0C] text-[#F5F2EB] cursor-pointer select-none shadow-[0_26px_70px_rgba(0,0,0,0.82),0_0_32px_rgba(229,193,88,0.2)]"
                          >
                            {resolvedVideo ? (
                              <video
                                ref={(el) => {
                                  if (el) videoRefs.current[String(reel.id)] = el;
                                  else delete videoRefs.current[String(reel.id)];
                                }}
                                src={resolvedVideo}
                                loop
                                playsInline
                                muted={!isActiveSlot || !audioEnabled || hasSeparateAudio}
                                className="absolute inset-0 h-full w-full object-cover"
                              />
                            ) : (
                              <div className="absolute inset-0 overflow-hidden">
                                <motion.img
                                  src={preset.image}
                                  alt={reel.title}
                                  animate={
                                    isActiveSlot && isReelPlaying && !prefersReducedMotion
                                      ? { scale: [1.03, 1.1, 1.03] }
                                      : { scale: 1.04 }
                                  }
                                  transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
                                  className="h-full w-full object-cover object-center"
                                />
                                <div
                                  className="absolute inset-0"
                                  style={{ background: preset.gradient }}
                                />
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C] via-[#0B0A0C]/20 to-[#0B0A0C]/55"
                                />

                                <div className="absolute inset-x-6 top-16 flex flex-col items-center text-center pointer-events-none">
                                  <span className="rounded-full px-2.5 py-0.5 bg-[#0B0A0C]/70 border border-[#E5C158]/40 font-quest text-[9px] uppercase tracking-[0.2em] text-[#E5C158] mb-3">
                                    60s Reel • {reel.worldName}
                                  </span>
                                  <div className="w-24 h-32 rounded-xl border border-[#E5C158]/55 bg-[#141015]/85 p-2.5 flex flex-col justify-between shadow-[0_14px_34px_rgba(0,0,0,0.75)]">
                                    <span className="font-quest text-[8px] uppercase tracking-wider text-[#E5C158]/80">
                                      {preset.hookLabel}
                                    </span>
                                    <span className="font-display text-sm font-semibold leading-tight text-[#F5F2EB]">
                                      {reel.title}
                                    </span>
                                    <span className="text-[9px] text-[#9D8EC7] truncate">
                                      {reel.authorName}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Top 60-sec Progress Bar */}
                            <div className="absolute top-3 inset-x-3.5 z-20 flex items-center gap-2">
                              <div className="h-1 flex-1 rounded-full bg-[#F5F2EB]/20 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#F2D675] to-[#E5C158] transition-all duration-200"
                                  style={{ width: isActiveSlot ? `${progressPct}%` : '0%' }}
                                />
                              </div>
                              <span className="font-quest text-[9px] text-[#F5F2EB]/85 tabular-nums">
                                {isActiveSlot
                                  ? `${Math.max(1, Math.round(60 - (progressPct / 100) * 60))}s`
                                  : '60s'}
                              </span>
                            </div>

                            {/* Top-left Play/Pause & Audio Pill + Top-right Full View Toggle */}
                            <div
                              className="absolute top-7 inset-x-3.5 z-20 flex items-center justify-between gap-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={handleToggleReelPlay}
                                  aria-label={isReelPlaying ? 'Pause reel' : 'Play reel'}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#0B0A0C]/70 border border-[#E5C158]/35 px-2.5 py-1 text-[10px] text-[#F5F2EB] backdrop-blur-sm cursor-pointer"
                                >
                                  {isActiveSlot && isReelPlaying ? (
                                    <Pause className="w-3 h-3 text-[#E5C158]" />
                                  ) : (
                                    <Play className="w-3 h-3 text-[#E5C158]" />
                                  )}
                                  <span>{isActiveSlot && isReelPlaying ? 'Playing' : 'Paused'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={handleToggleAudio}
                                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-quest text-[9px] uppercase tracking-wider backdrop-blur-sm cursor-pointer ${
                                    audioEnabled && isActiveSlot
                                      ? 'bg-[#E5C158] text-[#0B0A0C] border-[#F2D675] font-semibold'
                                      : 'bg-[#0B0A0C]/75 text-[#E5C158] border-[#E5C158]/35'
                                  }`}
                                >
                                  {audioEnabled && isActiveSlot ? (
                                    <Volume2 className="w-3 h-3" />
                                  ) : (
                                    <VolumeX className="w-3 h-3" />
                                  )}
                                  <span>
                                    {audioEnabled && isActiveSlot ? 'Audio On' : 'Tap for Audio'}
                                  </span>
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  if (!isActiveSlot) scrollToReelIndex(idx);
                                  setFullViewOpen(true);
                                }}
                                aria-label="Expand reel to Full View"
                                className="inline-flex items-center gap-1 rounded-full bg-[#0B0A0C]/75 border border-[#E5C158]/40 px-2.5 py-1 font-quest text-[9px] uppercase tracking-wider text-[#F2D675] hover:border-[#E5C158] cursor-pointer"
                              >
                                <Maximize2 className="w-3 h-3" />
                                <span>Full View</span>
                              </button>
                            </div>

                            {isActiveSlot && !isReelPlaying && (
                              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0B0A0C]/35 pointer-events-none">
                                <div className="h-14 w-14 rounded-full bg-[#0B0A0C]/80 border border-[#E5C158]/60 flex items-center justify-center text-[#E5C158] shadow-xl">
                                  <Play className="w-6 h-6 ml-0.5" />
                                </div>
                              </div>
                            )}

                            {/* Right-edge Vertical Social Actions Rail */}
                            <div
                              className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-3.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.85 }}
                                onClick={(e) => handleToggleLike(e, reel)}
                                aria-label="Like book reel"
                                className="flex flex-col items-center gap-0.5 text-[#F5F2EB] hover:scale-110 transition-transform cursor-pointer"
                              >
                                <Heart
                                  className={`w-5 h-5 ${
                                    reel.liked ? 'fill-[#E5C158] text-[#E5C158]' : 'text-[#F2D675]'
                                  }`}
                                />
                                <span className="font-quest text-[10px]">
                                  {formatCompactCount(reel.likesCount)}
                                </span>
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
                                onClick={() => {
                                  if (!isActiveSlot) scrollToReelIndex(idx);
                                  setCommentsOpen(true);
                                }}
                                aria-label="Open comments"
                                className="flex flex-col items-center gap-0.5 text-[#F5F2EB] hover:scale-110 transition-transform cursor-pointer"
                              >
                                <MessageCircle className="w-5 h-5 text-[#F2D675]" />
                                <span className="font-quest text-[10px]">
                                  {formatCompactCount(reel.commentsCount)}
                                </span>
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
                                onClick={(e) => handleShareReel(e, reel)}
                                aria-label="Share book reel"
                                className="flex flex-col items-center gap-0.5 text-[#F5F2EB] hover:scale-110 transition-transform cursor-pointer"
                              >
                                <Share2 className="w-5 h-5 text-[#F2D675]" />
                                <span className="font-quest text-[10px]">Share</span>
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
                                onClick={(e) => handleToggleSave(e, reel)}
                                aria-label="Save book reel"
                                className="flex flex-col items-center gap-0.5 text-[#F5F2EB] hover:scale-110 transition-transform cursor-pointer"
                              >
                                <Bookmark
                                  className={`w-5 h-5 ${
                                    reel.saved ? 'fill-[#E5C158] text-[#E5C158]' : 'text-[#F2D675]'
                                  }`}
                                />
                                <span className="font-quest text-[10px]">
                                  {reel.saved ? 'Saved' : 'Save'}
                                </span>
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
                                disabled={downloadingReelId === reel.id}
                                onClick={(e) => handleDownloadReel(e, reel)}
                                aria-label="Download reel"
                                className="flex flex-col items-center gap-0.5 text-[#F5F2EB] hover:scale-110 transition-transform cursor-pointer disabled:opacity-50"
                              >
                                <Download className="w-5 h-5 text-[#F2D675]" />
                                <span className="font-quest text-[10px]">
                                  {downloadingReelId === reel.id ? '...' : 'Download'}
                                </span>
                              </motion.button>

                              <button
                                type="button"
                                onClick={handleToggleAudio}
                                aria-label={audioEnabled ? 'Mute reel audio' : 'Play reel audio'}
                                className={`h-8 w-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                                  audioEnabled && isActiveSlot
                                    ? 'bg-[#E5C158] text-[#0B0A0C] border-[#F5E2A6] shadow-[0_0_16px_rgba(229,193,88,0.65)]'
                                    : 'bg-[#0B0A0C]/80 text-[#E5C158] border-[#E5C158]/50'
                                }`}
                              >
                                <Disc3
                                  className={`w-4 h-4 ${
                                    audioEnabled && isActiveSlot && !prefersReducedMotion
                                      ? 'animate-spin'
                                      : ''
                                  }`}
                                />
                              </button>
                            </div>

                            {/* Bottom-left Author Overlay + Caption + Gold "Take me to book" CTA */}
                            <div
                              className="absolute inset-x-3.5 bottom-3.5 z-20 space-y-2.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="pr-14 space-y-1.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-[#F5F2EB]">
                                    <span className="h-5 w-5 rounded-full bg-[#3D101C] border border-[#E5C158]/60 inline-flex items-center justify-center font-quest text-[9px] text-[#E5C158]">
                                      {(reel.authorName || 'A').slice(0, 1)}
                                    </span>
                                    {reel.authorHandle}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => handleToggleFollow(e, reel)}
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                                      reel.following
                                        ? 'bg-[#0B0A0C]/80 border border-[#E5C158]/60 text-[#E5C158]'
                                        : 'bg-[#E5C158] text-[#0B0A0C] hover:bg-[#F2D675]'
                                    }`}
                                  >
                                    {reel.following ? 'Following' : '+ Follow'}
                                  </button>
                                </div>

                                <p className="text-[11px] leading-snug text-[#F5F2EB]/90 line-clamp-2">
                                  {reel.caption}{' '}
                                  <span className="text-[#E5C158] font-medium">{reel.hashtags}</span>
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => handleTakeMeToBook(e, reel)}
                                className="w-full rounded-xl bg-gradient-to-r from-[#F2D675] via-[#E5C158] to-[#D4AF37] px-3.5 py-2 text-[#0B0A0C] shadow-[0_8px_24px_rgba(229,193,88,0.38)] hover:brightness-105 transition-all cursor-pointer text-center"
                              >
                                <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>Take me to book →</span>
                                </div>
                                <div className="text-[9px] font-medium opacity-80 leading-tight">
                                  Direct to Library where this book is present
                                </div>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Vertical Up / Down Stepper Rail */}
                    {visibleReels.length > 1 && (
                      <div className="hidden sm:flex flex-col items-center gap-3">
                        <motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                          onClick={() => stepReel(-1)}
                          aria-label="Previous reel"
                          className={`h-10 w-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                            isDark
                              ? 'bg-[#141015]/85 border-[#E5C158]/35 text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                              : 'bg-[#FFFDF7] border-[#B98E28]/45 text-[#8B6211]'
                          }`}
                        >
                          <ChevronUp className="w-5 h-5" />
                        </motion.button>
                        <span className="font-quest text-[11px] text-[#9D8EC7] tabular-nums">
                          {safeIndex + 1}/{visibleReels.length}
                        </span>
                        <motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                          onClick={() => stepReel(1)}
                          aria-label="Next reel"
                          className={`h-10 w-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                            isDark
                              ? 'bg-[#141015]/85 border-[#E5C158]/35 text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/45'
                              : 'bg-[#FFFDF7] border-[#B98E28]/45 text-[#8B6211]'
                          }`}
                        >
                          <ChevronDown className="w-5 h-5" />
                        </motion.button>
                      </div>
                    )}
                  </div>

                  {/* Right Panel: Shorts Details, Audio Volume, Full View, Download & NEXT UP */}
                  {activeReel && (
                    <aside
                      className={`lg:col-span-5 relative rounded-2xl border p-5 sm:p-6 backdrop-blur-xl space-y-4 ${glassCard}`}
                      style={{
                        boxShadow: isDark
                          ? '0 22px 54px rgba(0,0,0,0.68)'
                          : '0 18px 42px rgba(45,28,12,0.1)',
                      }}
                    >
                      <GoldFiligreeCorner positionClass="top-2 left-2" sizeClass="w-5 h-5" />
                      <GoldFiligreeCorner positionClass="top-2 right-2 rotate-90" sizeClass="w-5 h-5" />
                      <GoldFiligreeCorner
                        positionClass="bottom-2 right-2 rotate-180"
                        sizeClass="w-5 h-5"
                      />
                      <GoldFiligreeCorner
                        positionClass="bottom-2 left-2 -rotate-90"
                        sizeClass="w-5 h-5"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold">Shorts Details</h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleToggleAudio}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5C158]/30 px-2.5 py-1 font-quest text-[9px] uppercase tracking-wider text-[#E5C158] cursor-pointer"
                          >
                            {audioEnabled ? (
                              <Volume2 className="w-3 h-3" />
                            ) : (
                              <VolumeX className="w-3 h-3" />
                            )}
                            <span>{audioEnabled ? 'Audio On' : 'Unmute'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setFullViewOpen(true)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5C158]/40 bg-[#3D101C]/50 px-2.5 py-1 font-quest text-[9px] uppercase tracking-wider text-[#F2D675] hover:border-[#E5C158] cursor-pointer"
                          >
                            <Maximize2 className="w-3 h-3" />
                            <span>Full View</span>
                          </button>
                        </div>
                      </div>

                      {/* Volume Slider */}
                      <div className="flex items-center gap-3 rounded-xl border border-[#E5C158]/18 bg-[#0B0A0C]/45 px-3 py-2">
                        <span className="font-quest text-[10px] uppercase tracking-wider text-[#9D8EC7]">
                          Volume
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={audioEnabled ? volume : 0}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setVolume(val);
                            if (val > 0 && !audioEnabled) setAudioEnabled(true);
                            if (val === 0) setAudioEnabled(false);
                          }}
                          aria-label="Shorts volume"
                          className="flex-1 accent-[#E5C158] cursor-pointer"
                        />
                        <span className="font-quest text-[10px] text-[#E5C158] w-8 text-right">
                          {audioEnabled ? `${volume}%` : '0%'}
                        </span>
                      </div>

                      {/* Mini Book Cover + Title + Author + Star Rating + Views */}
                      <div className="flex items-start gap-3.5">
                        <MiniBookCover
                          title={activeReel.title}
                          sceneTheme={activeReel.sceneTheme}
                        />
                        <div className="min-w-0 space-y-1 flex-1">
                          <div className="font-display text-xl font-semibold leading-tight">
                            {activeReel.title}
                          </div>
                          <div className={`text-xs ${subText}`}>{activeReel.authorName}</div>
                          <div className="flex flex-wrap items-center gap-3 pt-0.5">
                            <div className="flex items-center gap-0.5 text-[#E5C158] text-xs font-semibold">
                              {[1, 2, 3, 4, 5].map((starIdx) => (
                                <Star
                                  key={starIdx}
                                  className="w-3 h-3 fill-[#E5C158] text-[#E5C158]"
                                />
                              ))}
                              <span className="ml-1 font-quest">
                                {activeReel.rating?.toFixed(1) || '4.8'}
                              </span>
                            </div>
                            <span className={`inline-flex items-center gap-1 font-quest text-[10px] ${subText}`}>
                              <Eye className="w-3 h-3 text-[#9D8EC7]" />
                              {formatCompactCount(activeReel.viewsCount || 0)} views
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed opacity-85">
                        {activeReel.caption}{' '}
                        <span className="text-[#E5C158] font-medium">{activeReel.hashtags}</span>
                      </p>

                      {/* Mood Tags & Format Pill + Download Reel Button */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full border px-3 py-1 font-quest text-[10px] tracking-wide ${
                              isDark
                                ? 'border-[#E5C158]/28 bg-[#0B0A0C]/65 text-[#F5F2EB]/90'
                                : 'border-[#B98E28]/35 bg-[#FFFDF7] text-[#4A3828]'
                            }`}
                          >
                            {activeReel.formats || 'Read Online • PDF'}
                          </span>
                          {(activeReel.moods || []).map((m) => (
                            <span
                              key={m}
                              className="rounded-full px-2.5 py-0.5 bg-[#9D8EC7]/15 border border-[#9D8EC7]/35 font-quest text-[10px] text-[#9D8EC7]"
                            >
                              {m}
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          disabled={downloadingReelId === activeReel.id}
                          onClick={(e) => handleDownloadReel(e, activeReel)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C158]/40 bg-[#0B0A0C]/75 px-3.5 py-1.5 font-quest text-[10px] uppercase tracking-wider text-[#E5C158] hover:border-[#E5C158] hover:bg-[#3D101C]/45 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>
                            {downloadingReelId === activeReel.id
                              ? 'Downloading...'
                              : 'Download Reel'}
                          </span>
                        </button>
                      </div>

                      {/* Next Up Thumbnail Queue */}
                      {nextUpReels.length > 0 && (
                        <div className="pt-3 border-t border-[#E5C158]/15 space-y-2.5">
                          <div className="font-quest text-[10px] uppercase tracking-wider opacity-75">
                            Next Up
                          </div>
                          <div className="grid grid-cols-4 gap-2.5">
                            {nextUpReels.map(({ reel, targetIndex }) => {
                              const preset =
                                SCENE_PRESETS[reel.sceneTheme] || SCENE_PRESETS.candlelit_scroll;
                              return (
                                <button
                                  key={reel.id}
                                  type="button"
                                  onClick={() => scrollToReelIndex(targetIndex)}
                                  title={reel.title}
                                  className="group relative aspect-[3/4] rounded-xl border border-[#E5C158]/30 overflow-hidden hover:border-[#E5C158] transition-all cursor-pointer"
                                >
                                  <img
                                    src={preset.image}
                                    alt={reel.title}
                                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A0C]/90 via-transparent to-transparent flex items-end p-1.5">
                                    <span className="font-display text-[9px] leading-tight text-[#F5F2EB] line-clamp-2 text-left">
                                      {reel.title}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </aside>
                  )}
                </div>
              )}
            </motion.section>
          </>
        )}
      </main>

      {/* Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-full border border-[#E5C158]/50 bg-[#141015]/95 px-5 py-2 text-xs text-[#F2D675] shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full View Overlay (Instagram Reels Fullscreen) */}
      <AnimatePresence>
        {fullViewOpen && activeReel && (
          <FullViewReelOverlay
            reel={activeReel}
            preset={activePreset}
            activeIndex={safeIndex}
            totalCount={visibleReels.length}
            isPlaying={isReelPlaying}
            progressPct={progressPct}
            audioEnabled={audioEnabled}
            volume={volume}
            downloading={downloadingReelId === activeReel.id}
            onChangeVolume={(val) => {
              setVolume(val);
              if (val > 0 && !audioEnabled) setAudioEnabled(true);
              if (val === 0) setAudioEnabled(false);
            }}
            onTogglePlay={handleToggleReelPlay}
            onToggleAudio={handleToggleAudio}
            onStep={stepReel}
            onClose={() => setFullViewOpen(false)}
            onLike={(e) => handleToggleLike(e, activeReel)}
            onOpenComments={() => setCommentsOpen(true)}
            onShare={(e) => handleShareReel(e, activeReel)}
            onSave={(e) => handleToggleSave(e, activeReel)}
            onDownload={(e) => handleDownloadReel(e, activeReel)}
            onFollow={(e) => handleToggleFollow(e, activeReel)}
            onTakeMeToBook={(e) => handleTakeMeToBook(e, activeReel)}
            videoRef={fullViewVideoRef}
          />
        )}
      </AnimatePresence>

      {/* Modals & Drawers */}
      <AnimatePresence>
        {quickMatchOpen && (
          <QuickMatchModal
            moods={moods}
            onClose={() => setQuickMatchOpen(false)}
            onSelectMatch={(mood) => {
              setSelectedMood(mood);
              setActiveIndex(0);
              setElapsedInReel(0);
              setIsReelPlaying(true);
              setQuickMatchOpen(false);
              showToast(`Matched you with ${mood} book reels.`);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {commentsOpen && activeReel && (
          <div className="fixed inset-0 z-[55] flex items-center justify-center bg-[#0B0A0C]/80 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-md rounded-3xl border border-[#E5C158]/40 bg-[#141015]/95 p-6 text-[#F5F2EB] space-y-4 shadow-[0_28px_72px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-quest text-[10px] uppercase tracking-[0.22em] text-[#E5C158]">
                    Reader Reactions
                  </span>
                  <h3 className="font-display text-xl font-semibold">{activeReel.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCommentsOpen(false)}
                  aria-label="Close comments"
                  className="h-8 w-8 rounded-full border border-[#E5C158]/30 inline-flex items-center justify-center text-[#E5C158] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
                {(activeReel.comments || []).length === 0 ? (
                  <p className="text-xs text-[#9D8EC7]">
                    No reader notes yet—be the first to leave your reaction.
                  </p>
                ) : (
                  activeReel.comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="rounded-xl border border-[#E5C158]/20 bg-[#0B0A0C]/70 p-3 space-y-1"
                    >
                      <div className="text-[11px] font-semibold text-[#E5C158]">
                        {comment.authorName}
                      </div>
                      <p className="text-xs text-[#F5F2EB]/90">{comment.commentText}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your thought on this 60s pitch..."
                  className="flex-1 rounded-full border border-[#E5C158]/30 bg-[#0B0A0C]/80 px-4 py-2 text-xs focus:border-[#E5C158] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={commentSubmitting || !commentText.trim()}
                  aria-label="Post comment"
                  className="h-9 w-9 rounded-full bg-[#E5C158] text-[#0B0A0C] inline-flex items-center justify-center disabled:opacity-45 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {publishOpen && (
          <PublishReelModal
            onClose={() => setPublishOpen(false)}
            onCreated={(newReel) => {
              if (newReel?.moderationStatus === 'PENDING_REVIEW') {
                showToast(
                  'Submitted for Admin approval. It will feed into Reader & Author Shorts once approved.'
                );
                return;
              }
              setShortsData((prev) =>
                prev ? { ...prev, reels: [newReel, ...(prev.reels || [])] } : prev
              );
              setSelectedMood(null);
              setActiveIndex(0);
              showToast('Published your 60s promotional reel.');
            }}
          />
        )}
      </AnimatePresence>

      <MyCornerProfile
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={profile}
      />
    </div>
  );
}
