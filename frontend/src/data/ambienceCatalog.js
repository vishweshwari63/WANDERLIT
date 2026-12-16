import quietLibraryImg from '../assets/Quiet_library.jpeg';

export const AMBIENCE_ITEMS = [
  {
    id: 'moonlight',
    title: 'Moonlight',
    mood: 'Silver stillness beneath midnight constellations and quiet wind.',
    soundTag: 'Night Breeze · Chimes',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=1044201863623473820',
    tint: 'linear-gradient(155deg, #161829 0%, #0B0A0C 60%, #2B1321 100%)',
  },
  {
    id: 'cozy-cafe',
    title: 'Cozy Cafe',
    mood: 'Warm espresso steam, soft clinks, and corner-table serenity.',
    soundTag: 'Cafe Murmur · Ceramic',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=606930487331349639',
    tint: 'linear-gradient(155deg, #2D1A14 0%, #121113 60%, #3D101C 100%)',
  },
  {
    id: 'coffee-with-rain',
    title: 'Coffee with Rain',
    mood: 'A steaming porcelain cup beside rain-streaked glass at dusk.',
    soundTag: 'Warm Cafe · Soft Rain',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=415668240630041392',
    tint: 'linear-gradient(155deg, #231819 0%, #0E0D10 58%, #351621 100%)',
  },
  {
    id: 'romantic',
    title: 'Romantic',
    mood: 'Velvet strings, soft candlelight, and unhurried evening warmth.',
    soundTag: 'Velvet Strings · Warmth',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=1102959765028706300',
    tint: 'linear-gradient(155deg, #3D101C 0%, #141015 62%, #2B1726 100%)',
  },
  {
    id: 'quiet-library',
    title: 'Quiet Library',
    mood: 'Oak-bound silence, turning vellum, and distant brass pendulums.',
    soundTag: 'Hushed Hall · Clock',
    mediaType: 'image',
    imageUrl: quietLibraryImg,
    tint: 'linear-gradient(155deg, #241911 0%, #110E11 60%, #3D101C 100%)',
  },
  {
    id: 'midnight-ocean-waves',
    title: 'Midnight Ocean Waves',
    mood: 'Tidal swells rising and receding against moonlit coastal stone.',
    soundTag: 'Deep Surf · Tide',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=153192824820460088',
    tint: 'linear-gradient(155deg, #111D2C 0%, #0B0A0C 62%, #241321 100%)',
  },
  {
    id: 'rain-on-windowpane',
    title: 'Rain on Windowpane',
    mood: 'Steady monsoon droplets tapping gently against leaded glass.',
    soundTag: 'Window Rain · Drops',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=625859679499262227',
    tint: 'linear-gradient(155deg, #191B26 0%, #0D0C10 60%, #2C1220 100%)',
  },
  {
    id: 'crackling-fireplace',
    title: 'Crackling Fireplace',
    mood: 'Cedar embers popping beside an armchair wrapped in amber glow.',
    soundTag: 'Hearth Embers · Crackle',
    mediaType: 'pinterest',
    embedUrl: 'https://assets.pinterest.com/ext/embed.html?id=1138495980836270869',
    tint: 'linear-gradient(155deg, #3B1811 0%, #120E10 58%, #3D101C 100%)',
  },
];

export function buildAmbienceSelectionPayload(item, volume = 75, mixId = null, mixVolume = 45) {
  const safeItem = item || AMBIENCE_ITEMS[0];
  return {
    id: safeItem.id,
    name: safeItem.title,
    tag: safeItem.soundTag,
    mood: safeItem.mood,
    volume,
    mixId: mixId && mixId !== safeItem.id ? mixId : null,
    mixVolume,
    mediaType: safeItem.mediaType,
    mediaSrc: safeItem.embedUrl || safeItem.imageUrl,
    imageUrl: safeItem.imageUrl || null,
    embedUrl: safeItem.embedUrl || null,
    tint: safeItem.tint,
  };
}
