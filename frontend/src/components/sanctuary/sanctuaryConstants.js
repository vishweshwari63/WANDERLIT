export const HIGHLIGHTER_COLORS = [
  {
    key: 'champagne-gold',
    label: 'Champagne Gold',
    hex: '#E5C158',
    rgba: 'rgba(229, 193, 88, 0.42)',
    swatch: '#E5C158',
    glow: 'rgba(229, 193, 88, 0.58)',
  },
  {
    key: 'muted-lavender',
    label: 'Muted Lavender',
    hex: '#9D8EC7',
    rgba: 'rgba(157, 142, 199, 0.42)',
    swatch: '#9D8EC7',
    glow: 'rgba(157, 142, 199, 0.58)',
  },
  {
    key: 'rose-gold',
    label: 'Rose Gold',
    hex: '#E08E9D',
    rgba: 'rgba(224, 142, 157, 0.42)',
    swatch: '#E08E9D',
    glow: 'rgba(224, 142, 157, 0.58)',
  },
  {
    key: 'emerald',
    label: 'Emerald',
    hex: '#5EB88E',
    rgba: 'rgba(94, 184, 142, 0.42)',
    swatch: '#5EB88E',
    glow: 'rgba(94, 184, 142, 0.58)',
  },
];

export const TEXT_INK_COLORS = [
  { key: 'charcoal', label: 'Deep Charcoal Ink', hex: '#1E1B18' },
  { key: 'burgundy', label: 'Burgundy Sepia', hex: '#4A1822' },
  { key: 'espresso', label: 'Warm Espresso', hex: '#3B2A1E' },
];

export const BOOKMARK_PRESETS = [
  {
    id: 'burgundy-silk',
    label: 'Burgundy Silk Tassel',
    shape: 'ribbon',
    primary: '#6E1A2A',
    accent: '#E5C158',
    tagline: 'Velvet weave & braided bullion',
  },
  {
    id: 'gold-feather',
    label: 'Gold Filigree Feather',
    shape: 'feather',
    primary: '#B98E28',
    accent: '#F5E4A4',
    tagline: 'Hand-etched brass quill vane',
  },
  {
    id: 'celestial-moon',
    label: 'Celestial Moon Charm',
    shape: 'banner',
    primary: '#2A2344',
    accent: '#9D8EC7',
    tagline: 'Midnight indigo with silver crescent',
  },
  {
    id: 'botanical-vellum',
    label: 'Pressed Botanical Vellum',
    shape: 'seal',
    primary: '#234033',
    accent: '#D4AF37',
    tagline: 'Sage parchment & wax crest',
  },
];

export const BOOKMARK_SHAPES = [
  { id: 'ribbon', label: 'Ribbon' },
  { id: 'banner', label: 'Banner' },
  { id: 'feather', label: 'Feather' },
  { id: 'seal', label: 'Seal' },
];

export const STICKY_NOTE_COLORS = [
  {
    id: 'warm-ivory',
    label: 'Warm Ivory',
    bg: 'linear-gradient(160deg, #FBF6E8 0%, #EFE4C8 100%)',
    solid: '#F5ECDA',
    border: '#C8A866',
  },
  {
    id: 'soft-lavender',
    label: 'Soft Lavender',
    bg: 'linear-gradient(160deg, #F1ECFB 0%, #DFD5F5 100%)',
    solid: '#E9E2F8',
    border: '#9D8EC7',
  },
  {
    id: 'blush-rose',
    label: 'Blush Rose',
    bg: 'linear-gradient(160deg, #FCECEE 0%, #F2D3D8 100%)',
    solid: '#F7E1E5',
    border: '#D68997',
  },
  {
    id: 'sage-mist',
    label: 'Sage Mist',
    bg: 'linear-gradient(160deg, #ECF7F0 0%, #D2E8DA 100%)',
    solid: '#E0F0E6',
    border: '#72A88B',
  },
  {
    id: 'champagne',
    label: 'Champagne',
    bg: 'linear-gradient(160deg, #FAF0D1 0%, #EDD59B 100%)',
    solid: '#F5E5B8',
    border: '#C99B3B',
  },
];

export const STICKY_TEXT_COLORS = [
  { id: 'espresso', label: 'Espresso', hex: '#241913' },
  { id: 'burgundy', label: 'Burgundy', hex: '#521523' },
  { id: 'charcoal', label: 'Charcoal', hex: '#1B1D24' },
  { id: 'forest', label: 'Forest Ink', hex: '#183629' },
];

export const STICKY_FONT_STYLES = [
  { id: 'serif', label: 'Serif', className: 'font-display' },
  { id: 'script', label: 'Script', className: 'font-script' },
  { id: 'sans', label: 'Sans', className: 'font-body' },
];

/**
 * Generates deterministic, immersive hardcover chapters & numbered pages for any book
 * (honoring backend previewPages/samplePassage/chapters when available).
 */
export function buildSanctuaryBookPages(book, backendSanctuary = null) {
  const title = backendSanctuary?.title || book?.title || 'The Lost Realm';
  const authorName = backendSanctuary?.authorName || book?.authorName || 'Meera Venkat';
  const genre = backendSanctuary?.genre || book?.realm || 'Fantasy';
  const samplePassage =
    backendSanctuary?.samplePassage ||
    book?.samplePassage ||
    '"Every star we name is a lantern lent to strangers walking the dark centuries after us," she whispered, tracing the gilded meridian across the vellum.';
  const blurb =
    backendSanctuary?.blurb ||
    book?.blurb ||
    'An atmospheric collector edition bound in dark mahogany boards and champagne-gold foil.';
  const previewPages = Array.isArray(book?.previewPages) ? book.previewPages : [];

  const chapterThemes = [
    { title: 'Prologue: The Candlelit Threshold', motif: 'lanterns along rain-washed courtyard stone' },
    { title: 'Chapter 1: Maps Drawn in Gold Leaf', motif: 'celestial astrolabes and folded letters' },
    { title: 'Chapter 2: The Quiet Clockmaker', motif: 'brass pendulums counting forgotten hours' },
    { title: 'Chapter 3: Ink Beneath the Marbled Spine', motif: 'whispered confessions inside bookmargins' },
    { title: 'Chapter 4: The Whispering Archive', motif: 'palm-leaf scrolls stacked beneath vaulted oak' },
    { title: 'Chapter 5: Monsoon Over the Pier', motif: 'salt spray mingling with warm cedar smoke' },
    { title: 'Chapter 6: Voices Across Two Harbours', motif: 'sealed wax stamps gleaming in amber light' },
    { title: 'Chapter 7: Beyond the Gilded Horizon', motif: 'turning toward an uncharted dawn' },
  ];

  const totalChapters = Math.max(
    4,
    Math.min(8, Number(backendSanctuary?.totalChapters || book?.totalChapters || 6))
  );

  const pages = [];
  const chapters = [];
  let pageCursor = 1;

  for (let chIdx = 0; chIdx < totalChapters; chIdx++) {
    const chNumber = chIdx + 1;
    const presetChapter = backendSanctuary?.chapters?.[chIdx];
    const theme = chapterThemes[chIdx % chapterThemes.length];
    const chapterTitle = presetChapter?.title || theme.title;
    const startPage = pageCursor;

    // Generate 4 well-paced literary pages per chapter (ensuring clean even page count / spreads)
    for (let pOffset = 0; pOffset < 4; pOffset++) {
      const pageNum = pageCursor++;
      const previewSnippet = previewPages[pageNum - 1] || null;
      const isChapterOpener = pOffset === 0;

      const paragraphs = [];
      if (pageNum === 1) {
        paragraphs.push(samplePassage.replace(/^"|"$/g, '"'));
        paragraphs.push(
          `${blurb} Seated beneath the quiet amber glow of the reading lamp, the ink seemed almost alive on the cotton-rag leaf—each serif catching a faint gilded reflection as evening deepened outside.`
        );
        paragraphs.push(
          `In ${title}, ${authorName} weaves ${genre.toLowerCase()} into slow, deliberate cadences. Even the margins appear to breathe, inviting unhurried pauses between turns of the page.`
        );
      } else if (previewSnippet) {
        paragraphs.push(previewSnippet.replace(/^Page \d+\s*·\s*/i, ''));
        paragraphs.push(
          `The desk beside the window smelled faintly of cedarwood, beeswax, and aged binding cloth. Across the room, ${theme.motif} marked time not by frantic bells, but by the steady rustle of turned vellum.`
        );
        paragraphs.push(
          `Every sentence carried the quiet weight of a secret kept safe through winter—meant to be read slowly, underlined in warm ink, and remembered long after the candle guttered down.`
        );
      } else if (isChapterOpener) {
        paragraphs.push(
          `At the threshold of ${chapterTitle}, the silence grew deeper and far more attentive. Shadows gathered around ${theme.motif}, leaving only the illuminated open spread glowing against the dark mahogany surface.`
        );
        paragraphs.push(
          `"Notice what hides in the spaces between lines," the archivist wrote at the head of page ${pageNum}. "An ordinary reader races toward the ending; a wanderer lingers where the ink still remembers the hand that held the pen."`
        );
        paragraphs.push(
          `Tracing the margin with two fingers, one could still feel the subtle grain of pressed linen paper—cool at the corner, warm where the lamplight pooled.`
        );
      } else {
        paragraphs.push(
          `Down the winding corridor of ${title}, ${theme.motif} answered every question with another riddle. Pages whispered against one another as though recalling earlier hands, earlier lanterns, and earlier readers who had paused on this very leaf.`
        );
        paragraphs.push(
          `Outside, the air stirred softly against leaded panes; inside, ${authorName}'s prose unfurled in measured arcs of light and shadow—reminding whoever held the volume that every sanctuary is built one deliberate paragraph at a time.`
        );
        paragraphs.push(
          `Before turning forward from page ${pageNum}, a faint crease near the upper corner caught the warm gold reflection—an unspoken invitation to leave a ribbon, a highlight, or a scribbled thought behind.`
        );
      }

      pages.push({
        pageNumber: pageNum,
        chapterNumber: chNumber,
        chapterTitle,
        isChapterOpener,
        dropCapChar: isChapterOpener ? paragraphs[0]?.charAt(0) || 'T' : null,
        paragraphs,
      });
    }

    chapters.push({
      chapterNumber: chNumber,
      title: chapterTitle,
      startPage,
      endPage: pageCursor - 1,
    });
  }

  return {
    title,
    authorName,
    genre,
    chapters,
    pages,
    totalPages: pages.length,
  };
}
