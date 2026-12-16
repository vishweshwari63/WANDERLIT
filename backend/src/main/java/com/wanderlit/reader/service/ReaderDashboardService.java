package com.wanderlit.reader.service;

import com.wanderlit.admin.model.AdminShortModeration;
import com.wanderlit.admin.repository.AdminShortModerationRepository;
import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.reader.dto.ReaderDtos.BookRackDto;
import com.wanderlit.reader.dto.ReaderDtos.BookmarkItemDto;
import com.wanderlit.reader.dto.ReaderDtos.CreateHighlightRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateNoteRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateShortCommentRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateShortReelRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateStickyNoteRequest;
import com.wanderlit.reader.dto.ReaderDtos.DailyWelcomeDto;
import com.wanderlit.reader.dto.ReaderDtos.EscapeArtistDto;
import com.wanderlit.reader.dto.ReaderDtos.ExploreBookDto;
import com.wanderlit.reader.dto.ReaderDtos.ExploreCatalogBookDto;
import com.wanderlit.reader.dto.ReaderDtos.FollowToggleResponse;
import com.wanderlit.reader.dto.ReaderDtos.PreferencesResponse;
import com.wanderlit.reader.dto.ReaderDtos.PurchasedBookDto;
import com.wanderlit.reader.dto.ReaderDtos.RackBookDto;
import com.wanderlit.reader.dto.ReaderDtos.RackShelfDto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderBookSanctuaryResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderDashboardResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderExploreResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderNoteDto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderNotificationDto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderOrderDto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderProfileDto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderShortsResponse;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryBookmarkDto;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryChapterDto;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryHighlightDto;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryStickyNoteDto;
import com.wanderlit.reader.dto.ReaderDtos.ShortLikeRequest;
import com.wanderlit.reader.dto.ReaderDtos.ShortLikeResponse;
import com.wanderlit.reader.dto.ReaderDtos.ShortReelCommentDto;
import com.wanderlit.reader.dto.ReaderDtos.ShortReelDto;
import com.wanderlit.reader.dto.ReaderDtos.ShortSaveResponse;
import com.wanderlit.reader.dto.ReaderDtos.ShortViewResponse;
import com.wanderlit.reader.dto.ReaderDtos.ShortStoryDto;
import com.wanderlit.reader.dto.ReaderDtos.StoryProgressDto;
import com.wanderlit.reader.dto.ReaderDtos.TimeOutOfRealityDto;
import com.wanderlit.reader.dto.ReaderDtos.UpdateProgressRequest;
import com.wanderlit.reader.dto.ReaderDtos.UpdateStickyNoteRequest;
import com.wanderlit.reader.dto.ReaderDtos.UpsertBookmarkRequest;
import com.wanderlit.reader.dto.ReaderDtos.WorldLibraryRackResponse;
import com.wanderlit.reader.dto.ReaderDtos.WorldRealmDto;
import com.wanderlit.reader.model.ReaderAuthor;
import com.wanderlit.reader.model.ReaderAuthorFollow;
import com.wanderlit.reader.model.ReaderBook;
import com.wanderlit.reader.model.ReaderBookBookmark;
import com.wanderlit.reader.model.ReaderBookHighlight;
import com.wanderlit.reader.model.ReaderBookProgress;
import com.wanderlit.reader.model.ReaderNote;
import com.wanderlit.reader.model.ReaderNotification;
import com.wanderlit.reader.model.ReaderShort;
import com.wanderlit.reader.model.ReaderShortComment;
import com.wanderlit.reader.model.ReaderShortLike;
import com.wanderlit.reader.model.ReaderShortSave;
import com.wanderlit.reader.model.ReaderStickyNote;
import com.wanderlit.reader.repository.ReaderAuthorFollowRepository;
import com.wanderlit.reader.repository.ReaderAuthorRepository;
import com.wanderlit.reader.repository.ReaderBookBookmarkRepository;
import com.wanderlit.reader.repository.ReaderBookHighlightRepository;
import com.wanderlit.reader.repository.ReaderBookProgressRepository;
import com.wanderlit.reader.repository.ReaderBookRepository;
import com.wanderlit.reader.repository.ReaderNoteRepository;
import com.wanderlit.reader.repository.ReaderNotificationRepository;
import com.wanderlit.reader.repository.ReaderShortCommentRepository;
import com.wanderlit.reader.repository.ReaderShortLikeRepository;
import com.wanderlit.reader.repository.ReaderShortRepository;
import com.wanderlit.reader.repository.ReaderShortSaveRepository;
import com.wanderlit.reader.repository.ReaderStickyNoteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ReaderDashboardService {

    private static final List<WorldRealmDto> WORLD_REALMS = List.of(
        new WorldRealmDto("fantasy", "Fantasy", "Starlit empires, myth & dragon-inked lore", "#E5C158", "#3D101C", 45),
        new WorldRealmDto("horror", "Horror", "Gothic shadows, haunted lore & midnight dread", "#C94B5C", "#3D101C", 45),
        new WorldRealmDto("literature", "Literature", "Tamil & English timeless prose", "#D4AF37", "#2B1822", 45),
        new WorldRealmDto("fiction", "Fiction", "Contemporary human landscapes", "#9D8EC7", "#221830", 45),
        new WorldRealmDto("non-fiction", "Non-Fiction", "Essays, histories & luminous memoirs", "#C79E6B", "#261B12", 45),
        new WorldRealmDto("poetry", "Poetry", "Monsoon verses & gilded stanzas", "#E0A8B8", "#3D101C", 45),
        new WorldRealmDto("romance", "Romance", "Letters across oceans & candlelight", "#D97B93", "#3D101C", 45),
        new WorldRealmDto("self-help", "Self-Help", "Quiet rituals & creative sovereignty", "#8FC7A8", "#162620", 45),
        new WorldRealmDto("mystery", "Mystery", "Brass-bound secrets & midnight clues", "#9D8EC7", "#1C1828", 45)
    );

    private static final List<String[]> COVER_PALETTES = List.of(
        new String[] { "linear-gradient(155deg, #1B2D48 0%, #0E1829 100%)", "#E5C158" },
        new String[] { "linear-gradient(155deg, #52202A 0%, #2B0E15 100%)", "#E5C158" },
        new String[] { "linear-gradient(155deg, #213A2A 0%, #101F16 100%)", "#E5C158" },
        new String[] { "linear-gradient(155deg, #6B4D1E 0%, #3A270D 100%)", "#F5E2A6" },
        new String[] { "linear-gradient(155deg, #282C36 0%, #14161D 100%)", "#E5C158" }
    );

    private record WorldRackBlueprint(
        String[] shelfTitles,
        String[] authors,
        String language,
        String[][] rackTitles
    ) {}

    private static final Map<String, WorldRackBlueprint> WORLD_RACK_BLUEPRINTS = Map.of(
        "fantasy", new WorldRackBlueprint(
            new String[] { "High Fantasy", "Mythic & Legends", "Dark Fantasy" },
            new String[] { "Kavya Sundaram", "Aarav Sen", "Meera Venkat", "Julian Thorne", "Raghavendra Rao" },
            "English & Tamil",
            new String[][] {
                {
                    "The Lost Realm", "Chronicles of Aethelgard", "Shadows of Madurai", "Astra & Echoes", "The Whispering Spire",
                    "Songs of the Kaveri", "The Lost Verse", "Gilded Horizons", "A Mirror in the Mist", "Words of Wind",
                    "The Eternal Gate", "Ancient Lore", "Shadow of the Spire", "Echoes of Time", "The Last Scribe"
                },
                {
                    "The Starlight Cartographer", "Crown of Ivory Ash", "Drakes of the Eastern Sea", "Lanterns of Valoria", "The Obsidian Atlas",
                    "Chola Star-Seers", "Daughters of the Lotus", "Myth of the Silver Bow", "The Banyan Oracle", "River of Seven Moons",
                    "Ashes of the Sun Throne", "Hollows of Black Glass", "Nightwatch of Thornkeep", "The Bloodmoon Grimoire", "Oath of Cinders"
                },
                {
                    "Bastion of Dawn", "The Skyward Loom", "Sovereign of Gales", "The Emerald Citadel", "Key of the Firmament",
                    "Hymns of the Monsoon", "Tides of Sangam", "The Golden Astrolabe", "Legends of the Peacock", "Keeper of Old Stars",
                    "Dusk Over Ravenwatch", "Veil of Forgotten Kings", "Whispers Beneath Stone", "The Pale Sovereign", "Gate of Quiet Ash"
                }
            }
        ),
        "mystery", new WorldRackBlueprint(
            new String[] { "Classic Whodunits", "Gaslamp & Noir", "Arcane Puzzles" },
            new String[] { "Julian Thorne", "Nandini Krishnan", "Eleanor Vance", "Devraj Menon", "Clara Ashford" },
            "English",
            new String[][] {
                {
                    "The Midnight Horologist", "Murder at Malabar House", "The Locked Conservatory", "Alibi in Amber", "Seven Keys to Briarwood",
                    "Fog Over Victoria Pier", "The Brass Magnifier", "Footsteps in Candlelight", "The Velvet Dossier", "Belladonna at Tea",
                    "Cipher of the Old Vault", "The Vanished Archivist", "Ink on the Ledger", "The Thirteenth Guest", "Riddle of the Clocktower"
                },
                {
                    "Case of the Crimson Folio", "Death in the Library Wing", "The Silver Pocketwatch", "Whispers in Compartment 4", "The Portrait's Secret",
                    "Rain on Regent Alley", "The Gaslamp Witness", "Shadows of Dockyard Nine", "A Study in Parchment", "The Night Telegraph",
                    "Labyrinth of Mirrors", "The Missing Manuscript", "Enigma of St. Jude", "The Sealed Envelope", "Clues in Gold Leaf"
                },
                {
                    "Verdict Before Midnight", "The Manor by the Cliff", "Poisoned Ink", "Two Tickets to Ooty", "The Heirloom Mystery",
                    "Midnight Train to Pondicherry", "The Copper Keyhole", "Secrets of the Bookbindery", "The Pale Detective", "Smoke & Brass",
                    "The Astrolabe Cipher", "Doors Without Latches", "The Silent Curio", "Notes from Cellar B", "The Final Deduction"
                }
            }
        ),
        "horror", new WorldRackBlueprint(
            new String[] { "Gothic & Haunted", "Supernatural Dread", "Psychological Horror" },
            new String[] { "Julian Thorne", "Vikramaditya Rao", "Sana Qureshi", "Marcus Hale", "Tanya Bose" },
            "English",
            new String[][] {
                {
                    "The Seventh Platform", "Whispers Beneath the Crypt", "House of Hollow Lanterns", "Candlelight in the Attic", "The Pale Choir",
                    "Bells of Blackwater", "The Bone Conservatory", "Ash in the Belfry", "Midnight at Briarwood", "The Mourning Mirror",
                    "Cold Breath at Dusk", "The Velvet Shroud", "Nocturne for the Lost", "Doorway of Salt", "The Final Vigil"
                },
                {
                    "Echoes in the Ossuary", "The Ash-Bound Folio", "Lanterns of the Mire", "Six Tolls at Midnight", "Ghosts on Deck",
                    "Phantom Signal", "The Catacomb Vault", "Cursed Ink", "Zero Hour at Ravenhill", "Fog Over Kaveri",
                    "Harbour of Wraiths", "Beneath the Viaduct", "Shattered Reliquary", "The Night Undertaker", "Last Train to Hollows"
                },
                {
                    "Shadow at the Threshold", "The Second Key", "Locked Inside", "Watcher at the Gate", "The Unseen Guest",
                    "Curse of the Spire", "Trace of Smoke", "The Haunted Portrait", "Midnight Seance", "Silence After Midnight",
                    "Dark Alley Requiem", "The Iron Coffin", "Haunting in Velvet", "Steps Behind You", "The Velvet Crypt"
                }
            }
        ),
        "literature", new WorldRackBlueprint(
            new String[] { "Tamil & Classical Prose", "Modern Literary Fiction", "Cross-Cultural Voices" },
            new String[] { "Meera Venkat", "Kavya Sundaram", "Ilango Natarajan", "Ananya Subramanian", "Aarav Sen" },
            "Tamil & English",
            new String[][] {
                {
                    "Chronicles of the Lotus Loom", "Courtyard of Tamarind", "Bells of Kumbakonam", "The Palm-Leaf Scroll", "River of Red Earth",
                    "The Monsoon Pavilion", "Quiet Streets of Mylapore", "A Season of Jasmine", "The Porcelain Lamp", "Voices Across the Bridge",
                    "Salt & Saffron", "Letters from Madras", "The Old Bookshop", "Distant Harbours", "Lanterns by the Coast"
                },
                {
                    "Kaveri's Daughter", "The Weaver's Loom", "Evening at the Mandapam", "Songs of the Paddy Field", "Granite & Gold",
                    "House of Four Pillars", "The Silver Anklet", "Train to Tirunelveli", "Memory of Rain", "Pages of Silk",
                    "Two Shores of Dawn", "The Copper Vessel", "Monsoon Notebook", "Tea in Tin Cups", "Footpaths of Old Town"
                },
                {
                    "Gopuram Shadows", "Echoes of Sangam", "The Brass Diya", "Banyan Tree Tales", "Sandalwood Letters",
                    "Morning on Marina", "The Quiet Gardener", "Steps to the River", "Autumn in Nilgiris", "The Glass Jar",
                    "Passage to Jaffna", "Spice & Ink", "The Distant Bell", "Threads of Indigo", "Homeward in Twilight"
                }
            }
        ),
        "fiction", new WorldRackBlueprint(
            new String[] { "Contemporary Journeys", "Magical Realism", "Character Portraits" },
            new String[] { "Aarav Sen", "Meera Venkat", "Rohan Deshmukh", "Nadia Kapoor", "Elena Rostova" },
            "English",
            new String[][] {
                {
                    "Monastery of the Pale Comet", "The Paper Kite", "A Bench in October", "City of Quiet Lamps", "The Glass Balcony",
                    "Orchard of Paper Lanterns", "The Floating Tea House", "Rainmakers of June", "The Clockwork Sparrow", "Saltwater Dreams",
                    "Portrait of an Unknown Painter", "The Third Floor Window", "Winter in Shimla", "Blue Notes at Noon", "The Bookshop Cat"
                },
                {
                    "Bridges Over Fog", "Sunday Market", "The Baker's Almanac", "Echoes on Elm Street", "The Last Ferry",
                    "Garden of Forgotten Clocks", "The Starry Umbrella", "Cloud Collector", "Moonlight on Terrace", "Silver Dust",
                    "Letters to My Brother", "The Violin Repairer", "Café at the Corner", "Autumn Postcards", "The Quiet Hour"
                },
                {
                    "Roads Without Maps", "Before the Train Leaves", "Summer of 1998", "Across the Courtyard", "Small Miracles",
                    "The Painted Door", "Feather in the Wind", "The Night Florist", "Song of the Lighthouse", "Bells of Snow",
                    "Old Photographs", "The Piano Tuner", "A Cup of Darjeeling", "Evening Ferry", "Horizon Line"
                }
            }
        ),
        "non-fiction", new WorldRackBlueprint(
            new String[] { "Maritime & World History", "Essays & Chronicles", "Memoirs & Craft" },
            new String[] { "Kavya Sundaram", "Dr. Arvind Iyer", "Meera Venkat", "Siddharth Nair", "Hannah Sterling" },
            "English",
            new String[][] {
                {
                    "Empires of Spice & Starlight", "Monsoon Navigators", "The Palm-Leaf Archive", "Routes of Old Silk", "Harbours of the Coromandel",
                    "On Slow Reading", "Notes from a Quiet Desk", "Essays on Ink & Paper", "The Art of Marginalia", "Libraries of the World",
                    "Memoir of a Bookbinder", "Letters from the Observatory", "Twenty Years in Print", "The Cartographer's Journal", "Studio by the Sea"
                },
                {
                    "Ships of Cedar & Brass", "Chronicles of Old Madras", "Trade Winds East", "Astronomers of Antiquity", "Stones of Thanjavur",
                    "Why Stories Endure", "Thinking in Chapters", "The Architecture of Prose", "Commonplace Books", "On Solitude & Craft",
                    "Footsteps Through Ladakh", "The Tea Planter's Diary", "Memories in Sepia", "A Life in Bookshops", "Voices of the Guild"
                },
                {
                    "Maps of the Indian Ocean", "Golden Manuscripts", "Ancient Trade Ports", "The Compass Makers", "Stars of the South",
                    "Reading as Sanctuary", "In Praise of Print", "The Quiet Library", "Collected Reflections", "Words That Stay",
                    "Sketches from Kashi", "The Violin Maker's Notes", "Seasons of an Editor", "Diary of a Wanderer", "Pages of Experience"
                }
            }
        ),
        "poetry", new WorldRackBlueprint(
            new String[] { "Monsoon & Nature Verse", "Lyrical Sonnets", "Bilingual Stanzas" },
            new String[] { "Kavya Sundaram", "Meera Venkat", "Zoya Akhtar-Sen", "Tamilchelvan K.", "Nisha Rao" },
            "Tamil & English",
            new String[][] {
                {
                    "Monsoon Sonnets of Mylapore", "Rain on Terracotta", "Leaves of Gold", "Nightfall in Blue", "The Jasmine Breeze",
                    "Sonnets for a Sleepless Sky", "Cadence of Candlelight", "Eighteen Lines of Dawn", "Verses in Silver", "The Quiet Stanza",
                    "Songs in Two Tongues", "Tides & Syllables", "Petals on Wet Stone", "Poems of the Kaveri", "Lantern Verses"
                },
                {
                    "Wind Through Palm Groves", "Mist Over Western Ghats", "Ashes & Dew", "Riverbed Hymns", "Moonrise Elegies",
                    "Odes to Old Bookshops", "Gilded Ballads", "Solitude in Meter", "Starlight Refrains", "Elegy for Paper",
                    "Tamil & English Echoes", "Bells of Evening", "Saffron Horizons", "Salt & Song", "Ink on Silk"
                },
                {
                    "Cloudburst Anthology", "Garden After Rain", "Twilight Couplets", "Whispers of Cedar", "First Light",
                    "Crown of Sonnets", "Velvet Nocturnes", "Letters in Rhyme", "Amber Hours", "Softly Spoken",
                    "Voices of Sangam", "Crosswind Lyrics", "Dawn over Marina", "Moonlit Margins", "The Final Verse"
                }
            }
        ),
        "romance", new WorldRackBlueprint(
            new String[] { "Epistolary & Historical", "Candlelight & Slow Burn", "Coastal Love Stories" },
            new String[] { "Meera Venkat", "Ananya Subramanian", "Clara Ashford", "Rhea Malhotra", "Devika Nair" },
            "Tamil & English",
            new String[][] {
                {
                    "Letters Across the Bay", "Sealed in Wax & Gold", "The Bookbinder's Promise", "Postcards from Pondicherry", "A Waltz in Vienna",
                    "Candlelight at Seven", "Before the Rain Stops", "Tea for Two at Dusk", "The Violinist's Note", "Velvet & Starlight",
                    "Saltwater & Jasmine", "Harbour of Second Chances", "Summer in Fort Kochi", "Moonrise over Marina", "Tides of Returning"
                },
                {
                    "Notes Inside Margin", "The Heirloom Ring", "Winter Ballads", "Across Two Continents", "The Autumn Bride",
                    "Under the Banyan Lamp", "Midnight Coffee Shop", "One Last Chapter", "Paper Cranes in Rain", "Golden Hour",
                    "Lighthouse at Dusk", "Breeze from Rameshwaram", "Villa by the Lagoon", "Footprints in Sand", "When Monsoon Came"
                },
                {
                    "Dear Stranger in Seat 4", "The Old Press Romance", "Ribbons of Silk", "Spring in Kyoto", "A Promise Kept",
                    "Slow Dancing in Library", "Fireflies in Courtyard", "Warmth of Cedar", "Between Two Trains", "Always Yours",
                    "Oceans Between Us", "Sunset on Backwaters", "The Coral Necklace", "Evening Ferry Home", "Forever Beyond"
                }
            }
        ),
        "self-help", new WorldRackBlueprint(
            new String[] { "Deep Reading & Focus", "Creative Sovereignty", "Mindful Rituals" },
            new String[] { "Aarav Sen", "Dr. Maya Krishnan", "Julian Thorne", "Raghavendra Rao", "Elena Rostova" },
            "English",
            new String[][] {
                {
                    "The Quiet Art of Deep Reading", "Reclaiming Attention", "One Hour Offline", "Sanctuary of Focus", "Slow Mind, Sharp Craft",
                    "Publish Without Permission", "The Sovereign Creator", "Daily Pages, Lasting Books", "Writing in Candlelight", "Voice of Your Own",
                    "Morning Rituals for Makers", "Stillness Before Dawn", "The Gentle Discipline", "Breathe Between Chapters", "Clarity in Ink"
                },
                {
                    "Digital Silence", "Reading With Intention", "Memory Palaces", "The Patient Mind", "Notes That Compound",
                    "Artisans of Words", "Finish Your First Draft", "Independent & Unafraid", "Creative Courage", "Building a World",
                    "Evening Wind-Down", "The Tea Table Habit", "Calm Under Pressure", "Less Noise, More Depth", "Anchored in Purpose"
                },
                {
                    "Beyond Distraction", "How to Read a Classic", "The Focused Desk", "Deep Thinking Daily", "Shelf of Wisdom",
                    "The Author's Compass", "Steady Hands", "From Spark to Manuscript", "Crafting Characters", "Long-Term Vision",
                    "Quiet Confidence", "Gratitude in Margin", "Walking Without Screens", "Restorative Solitude", "Light Your Own Lamp"
                }
            }
        )
    );

    private static final List<DailyWelcomeDto> DAILY_QUOTES = List.of(
        new DailyWelcomeDto(
            "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
            "George R.R. Martin"
        ),
        new DailyWelcomeDto(
            "Fairy tales are more than true: not because they tell us that dragons exist, but because they tell us that dragons can be beaten.",
            "Neil Gaiman"
        ),
        new DailyWelcomeDto(
            "Books are a uniquely portable magic.",
            "Stephen King"
        ),
        new DailyWelcomeDto(
            "There is no frigate like a book to take us lands away.",
            "Emily Dickinson"
        )
    );

    private static final List<String> SHORTS_MOODS = List.of(
        "Cozy", "Mystery", "Horror", "Fantasy", "Romance", "Poetry", "Adventure"
    );

    private final UserRepository userRepository;
    private final ReaderAuthorRepository authorRepository;
    private final ReaderBookRepository bookRepository;
    private final ReaderBookProgressRepository progressRepository;
    private final ReaderAuthorFollowRepository followRepository;
    private final ReaderNoteRepository noteRepository;
    private final ReaderNotificationRepository notificationRepository;
    private final ReaderShortRepository shortRepository;
    private final ReaderShortLikeRepository shortLikeRepository;
    private final ReaderShortSaveRepository shortSaveRepository;
    private final ReaderShortCommentRepository shortCommentRepository;
    private final AdminShortModerationRepository shortModerationRepository;
    private final ReaderBookHighlightRepository bookHighlightRepository;
    private final ReaderBookBookmarkRepository bookBookmarkRepository;
    private final ReaderStickyNoteRepository stickyNoteRepository;

    public ReaderDashboardService(
        UserRepository userRepository,
        ReaderAuthorRepository authorRepository,
        ReaderBookRepository bookRepository,
        ReaderBookProgressRepository progressRepository,
        ReaderAuthorFollowRepository followRepository,
        ReaderNoteRepository noteRepository,
        ReaderNotificationRepository notificationRepository,
        ReaderShortRepository shortRepository,
        ReaderShortLikeRepository shortLikeRepository,
        ReaderShortSaveRepository shortSaveRepository,
        ReaderShortCommentRepository shortCommentRepository,
        AdminShortModerationRepository shortModerationRepository,
        ReaderBookHighlightRepository bookHighlightRepository,
        ReaderBookBookmarkRepository bookBookmarkRepository,
        ReaderStickyNoteRepository stickyNoteRepository
    ) {
        this.userRepository = userRepository;
        this.authorRepository = authorRepository;
        this.bookRepository = bookRepository;
        this.progressRepository = progressRepository;
        this.followRepository = followRepository;
        this.noteRepository = noteRepository;
        this.notificationRepository = notificationRepository;
        this.shortRepository = shortRepository;
        this.shortLikeRepository = shortLikeRepository;
        this.shortSaveRepository = shortSaveRepository;
        this.shortCommentRepository = shortCommentRepository;
        this.shortModerationRepository = shortModerationRepository;
        this.bookHighlightRepository = bookHighlightRepository;
        this.bookBookmarkRepository = bookBookmarkRepository;
        this.stickyNoteRepository = stickyNoteRepository;
    }

    @Transactional
    public ReaderDashboardResponse getDashboard(Long userId) {
        User user = requireUser(userId);
        ensureCatalogSeeded();
        ensureShortsSeeded();
        ensureReaderStarterData(user);

        List<ReaderBook> allBooks = bookRepository.findAll();
        List<ReaderAuthor> allAuthors = authorRepository.findAll();
        List<ReaderBookProgress> progresses = progressRepository.findByUserIdOrderByLastReadAtDesc(userId);
        List<ReaderAuthorFollow> follows = followRepository.findByUserId(userId);
        List<ReaderNote> notes = noteRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<ReaderNotification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);

        Set<Long> followedAuthorIds = follows.stream()
            .map(f -> f.getAuthor().getId())
            .collect(Collectors.toSet());

        Map<Long, ReaderBookProgress> progressByBookId = progresses.stream()
            .collect(Collectors.toMap(p -> p.getBook().getId(), p -> p, (a, b) -> a));

        List<StoryProgressDto> stories = progresses.stream()
            .map(this::toStoryDto)
            .toList();

        List<EscapeArtistDto> authors = allAuthors.stream()
            .map(author -> new EscapeArtistDto(
                author.getId(),
                author.getName(),
                author.getRealmSpecialty(),
                author.getBio(),
                author.getAvatarInitials(),
                author.getAccentColor(),
                author.getBaseFollowers() + followRepository.countByAuthorId(author.getId()),
                followedAuthorIds.contains(author.getId())
            ))
            .toList();

        int completedEscapes = (int) progresses.stream().filter(ReaderBookProgress::isCompleted).count();
        int totalEscapes = progresses.size();
        int activeEscapes = Math.max(0, totalEscapes - completedEscapes);
        double hoursAway = Math.round(
            progresses.stream().mapToDouble(ReaderBookProgress::getHoursSpent).sum() * 10.0
        ) / 10.0;

        String topWorlds = progresses.stream()
            .collect(Collectors.groupingBy(p -> p.getBook().getGenre(), Collectors.counting()))
            .entrySet()
            .stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey)
            .orElse("Mythic Fantasy");

        int xp = (completedEscapes * 240) + (activeEscapes * 110) + (notes.size() * 45) + (int) Math.round(hoursAway * 15);
        int level = Math.max(1, (xp / 350) + 1);
        int nextLevelXp = level * 350;
        String tierLabel = level >= 3
            ? "Realm Explorer • Tier III"
            : level == 2
                ? "Lantern Seeker • Tier II"
                : "Guild Initiate • Tier I";

        ReaderProfileDto profile = new ReaderProfileDto(
            user.getFullName(),
            user.getEmail(),
            user.getMobileNumber(),
            tierLabel,
            level,
            xp,
            nextLevelXp,
            user.getThemePreference() != null ? user.getThemePreference() : "dark"
        );

        DailyWelcomeDto dailyWelcome = DAILY_QUOTES.get(
            Math.floorMod(LocalDate.now().getDayOfYear(), DAILY_QUOTES.size())
        );

        List<ReaderNoteDto> noteDtos = notes.stream()
            .map(this::toNoteDto)
            .toList();

        List<ReaderNotificationDto> notificationDtos = notifications.stream()
            .map(n -> new ReaderNotificationDto(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getNotificationType(),
                n.isRead(),
                n.getCreatedAt()
            ))
            .toList();

        List<ExploreBookDto> exploreBooks = allBooks.stream()
            .map(book -> {
                ReaderBookProgress prog = progressByBookId.get(book.getId());
                return new ExploreBookDto(
                    book.getId(),
                    book.getTitle(),
                    book.getAuthor().getName(),
                    book.getGenre(),
                    book.getTotalChapters(),
                    book.getReadingMinutes(),
                    book.getCoverGradient(),
                    book.getCoverAccent(),
                    book.getBlurb(),
                    book.getSamplePassage(),
                    prog != null,
                    prog != null ? prog.getProgressPercent() : 0
                );
            })
            .toList();

        List<ShortStoryDto> shorts = List.of(
            new ShortStoryDto(
                "short-1",
                "The Brass Astrolabe of Kaveri",
                "Kavya Sundaram",
                "Historical Myth",
                "4 min read",
                "When the tide pulled back beneath the stone mandapam, the brass rings aligned not to the north star, but to the memory of a forgotten harbour."
            ),
            new ShortStoryDto(
                "short-2",
                "Tea Leaves in the Clocktower",
                "Julian Thorne",
                "Gaslamp Fantasy",
                "6 min read",
                "Every midnight chime shook dust from the gears and steamed the oolong in Clara's porcelain cup—until the thirteenth bell rang backwards."
            ),
            new ShortStoryDto(
                "short-3",
                "Letters to a Paper Moon",
                "Meera Venkat",
                "Lyrical Fiction",
                "5 min read",
                "She folded every unsent confession into cranes and left them along the rain-slicked parapet, trusting the monsoon wind to carry what ink could not."
            )
        );

        List<ReaderOrderDto> orders = List.of(
            new ReaderOrderDto(
                "ord-101",
                "WL-2026-4091",
                "The Starlight Cartographer (Gilded Hardcover)",
                "Collector Print",
                "Delivered",
                "Nov 18, 2026",
                "$28.00"
            ),
            new ReaderOrderDto(
                "ord-102",
                "WL-2026-4287",
                "Chronicles of the Lotus Loom (Signed Paperback)",
                "Paperback Edition",
                "In Transit",
                "Dec 09, 2026",
                "$19.50"
            )
        );

        return new ReaderDashboardResponse(
            profile,
            dailyWelcome,
            stories,
            authors,
            new TimeOutOfRealityDto(totalEscapes, activeEscapes, completedEscapes, hoursAway, topWorlds),
            noteDtos,
            notificationDtos,
            exploreBooks,
            shorts,
            orders
        );
    }

    @Transactional
    public ReaderExploreResponse getExploreData(Long userId) {
        ReaderDashboardResponse dash = getDashboard(userId);
        List<ReaderBook> dbBooks = bookRepository.findAll();
        Map<Long, StoryProgressDto> progressByBookId = dash.storiesYouHaveLived().stream()
            .collect(Collectors.toMap(StoryProgressDto::bookId, s -> s, (a, b) -> a));

        List<ExploreCatalogBookDto> catalog = buildExploreCatalog(dbBooks, progressByBookId);
        List<ExploreCatalogBookDto> newArrivals = catalog.stream()
            .filter(ExploreCatalogBookDto::newArrival)
            .toList();

        List<WorldRealmDto> worlds = WORLD_REALMS;

        List<BookmarkItemDto> bookmarks = dash.storiesYouHaveLived().stream()
            .map(s -> new BookmarkItemDto(
                s.bookId(),
                s.title(),
                s.authorName(),
                s.genre(),
                s.currentChapter(),
                s.totalChapters(),
                s.progressPercent(),
                s.coverGradient()
            ))
            .toList();

        ReaderBook firstBook = !dbBooks.isEmpty() ? dbBooks.get(0) : null;
        ReaderBook secondBook = dbBooks.size() > 1 ? dbBooks.get(1) : firstBook;
        ReaderBook thirdBook = dbBooks.size() > 2 ? dbBooks.get(2) : firstBook;

        List<PurchasedBookDto> purchasedLibrary = List.of(
            createPurchasedBook("Gilded Fantasy Stack", firstBook, "Collector Hardcover + PDF", "Nov 18, 2026", progressByBookId),
            createPurchasedBook("Gilded Fantasy Stack", secondBook, "Signed Digital & Print Bundle", "Dec 09, 2026", progressByBookId),
            createPurchasedBook("Nocturne Mystery Stack", thirdBook, "Digital Archive Edition", "Dec 11, 2026", progressByBookId)
        ).stream().filter(p -> p.bookId() != null).toList();

        return new ReaderExploreResponse(
            dash.profile(),
            dash.notifications(),
            worlds,
            newArrivals,
            catalog,
            dash.notesYouHaveLeft(),
            bookmarks,
            dash.storiesYouHaveLived(),
            purchasedLibrary
        );
    }

    @Transactional
    public WorldLibraryRackResponse getWorldLibraryRack(Long userId, String worldSlug) {
        ReaderDashboardResponse dash = getDashboard(userId);
        String slug = worldSlug == null ? "" : worldSlug.trim().toLowerCase();

        WorldRealmDto world = WORLD_REALMS.stream()
            .filter(w -> w.id().equalsIgnoreCase(slug) || w.name().equalsIgnoreCase(slug))
            .findFirst()
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "world_not_found",
                "Literary world not found."
            ));

        WorldRackBlueprint blueprint = WORLD_RACK_BLUEPRINTS.get(world.id());
        List<ReaderBook> dbBooks = bookRepository.findAll();
        Map<String, StoryProgressDto> progressByTitle = dash.storiesYouHaveLived().stream()
            .collect(Collectors.toMap(s -> s.title().toLowerCase(), s -> s, (a, b) -> a));
        Long fallbackBookId = !dbBooks.isEmpty() ? dbBooks.get(0).getId() : 1L;

        List<BookRackDto> racks = new java.util.ArrayList<>();
        for (int rackIdx = 0; rackIdx < blueprint.rackTitles().length; rackIdx++) {
            String[] titles = blueprint.rackTitles()[rackIdx];
            List<RackShelfDto> shelves = new java.util.ArrayList<>();

            for (int shelfIdx = 0; shelfIdx < 3; shelfIdx++) {
                String shelfTitle = blueprint.shelfTitles()[shelfIdx];
                String shelfTag = "Rack " + (rackIdx + 1) + " - Shelf " + (shelfIdx + 1);
                List<RackBookDto> shelfBooks = new java.util.ArrayList<>();

                for (int bookSlot = 0; bookSlot < 5; bookSlot++) {
                    int flatIdx = shelfIdx * 5 + bookSlot;
                    String title = titles[flatIdx];
                    String author = blueprint.authors()[(flatIdx + rackIdx) % blueprint.authors().length];
                    String[] palette = COVER_PALETTES.get((bookSlot + shelfIdx + rackIdx) % COVER_PALETTES.size());

                    StoryProgressDto matchedProgress = progressByTitle.get(title.toLowerCase());
                    Long bookId = matchedProgress != null
                        ? matchedProgress.bookId()
                        : dbBooks.stream()
                            .filter(b -> b.getTitle().equalsIgnoreCase(title))
                            .map(ReaderBook::getId)
                            .findFirst()
                            .orElse(fallbackBookId);

                    int progressPct = matchedProgress != null ? matchedProgress.progressPercent() : 0;
                    String blurb = "An exclusive " + world.name() + " (" + shelfTitle + ") edition by " + author + ".";
                    String passage = matchedProgress != null
                        ? matchedProgress.samplePassage()
                        : "\"Every volume on the " + shelfTitle + " shelf opens a quiet threshold into " + world.name() + ".\"";

                    shelfBooks.add(new RackBookDto(
                        bookId,
                        title,
                        author,
                        world.name(),
                        shelfTitle,
                        palette[0],
                        palette[1],
                        blurb,
                        passage,
                        buildTenPagePreview(title, author, passage, blurb),
                        16,
                        progressPct,
                        blueprint.language()
                    ));
                }

                shelves.add(new RackShelfDto(shelfIdx + 1, shelfTitle, shelfTag, shelfBooks));
            }

            racks.add(new BookRackDto(rackIdx + 1, shelves));
        }

        return new WorldLibraryRackResponse(
            dash.profile(),
            dash.notifications(),
            world,
            racks.size(),
            racks
        );
    }

    @Transactional(readOnly = true)
    public byte[] buildBookPdfBytes(Long userId, Long bookId) {
        requireUser(userId);
        ReaderBook book = bookRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        String title = sanitizePdfText(book.getTitle());
        String author = sanitizePdfText(book.getAuthor().getName());
        String excerpt = sanitizePdfText(book.getSamplePassage());

        String stream = "BT\n"
            + "/F1 18 Tf\n54 740 Td\n(WANDERLIT - Collector Digital Edition) Tj\n"
            + "/F1 14 Tf\n0 -32 Td\n(" + title + ") Tj\n"
            + "/F1 11 Tf\n0 -20 Td\n(By " + author + " | " + sanitizePdfText(book.getGenre()) + ") Tj\n"
            + "0 -32 Td\n(" + excerpt + ") Tj\n"
            + "ET\n";

        byte[] streamBytes = stream.getBytes(StandardCharsets.US_ASCII);
        String obj1 = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n";
        String obj2 = "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n";
        String obj3 = "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n";
        String obj4 = "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >> endobj\n";
        String obj5 = "5 0 obj << /Length " + streamBytes.length + " >> stream\n" + stream + "endstream endobj\n";

        StringBuilder pdf = new StringBuilder("%PDF-1.4\n");
        int offset1 = pdf.length();
        pdf.append(obj1);
        int offset2 = pdf.length();
        pdf.append(obj2);
        int offset3 = pdf.length();
        pdf.append(obj3);
        int offset4 = pdf.length();
        pdf.append(obj4);
        int offset5 = pdf.length();
        pdf.append(obj5);
        int xrefOffset = pdf.length();

        pdf.append("xref\n0 6\n");
        pdf.append("0000000000 65535 f \n");
        pdf.append(String.format("%010d 00000 n \n", offset1));
        pdf.append(String.format("%010d 00000 n \n", offset2));
        pdf.append(String.format("%010d 00000 n \n", offset3));
        pdf.append(String.format("%010d 00000 n \n", offset4));
        pdf.append(String.format("%010d 00000 n \n", offset5));
        pdf.append("trailer << /Size 6 /Root 1 0 R >>\nstartxref\n").append(xrefOffset).append("\n%%EOF\n");

        return pdf.toString().getBytes(StandardCharsets.US_ASCII);
    }

    private static String sanitizePdfText(String input) {
        if (input == null) return "";
        String ascii = input.replaceAll("[^\\x20-\\x7E]", " ");
        String escaped = ascii.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)");
        return escaped.length() > 180 ? escaped.substring(0, 177) + "..." : escaped;
    }

    private PurchasedBookDto createPurchasedBook(
        String stackName,
        ReaderBook book,
        String editionLabel,
        String purchasedAt,
        Map<Long, StoryProgressDto> progressByBookId
    ) {
        if (book == null) {
            return new PurchasedBookDto(null, stackName, "", "", "", editionLabel, "", "", purchasedAt, true, List.of(), "", 0, 0);
        }
        StoryProgressDto prog = progressByBookId.get(book.getId());
        return new PurchasedBookDto(
            book.getId(),
            stackName,
            book.getTitle(),
            book.getAuthor().getName(),
            book.getGenre(),
            editionLabel,
            book.getCoverGradient(),
            book.getCoverAccent(),
            purchasedAt,
            true,
            List.of("Online", "PDF", "Print"),
            book.getSamplePassage(),
            book.getTotalChapters(),
            prog != null ? prog.progressPercent() : 0
        );
    }

    private List<ExploreCatalogBookDto> buildExploreCatalog(
        List<ReaderBook> dbBooks,
        Map<Long, StoryProgressDto> progressByBookId
    ) {
        List<String> realmsByIndex = List.of("Fantasy", "Literature", "Mystery", "Fiction");
        List<String> languagesByIndex = List.of("English", "Tamil & English", "English", "English");
        List<String> pricesByIndex = List.of("$14.99", "$12.50", "$15.00", "$13.99");

        List<ExploreCatalogBookDto> result = new java.util.ArrayList<>();
        for (int i = 0; i < dbBooks.size(); i++) {
            ReaderBook b = dbBooks.get(i);
            StoryProgressDto prog = progressByBookId.get(b.getId());
            String realm = realmsByIndex.get(i % realmsByIndex.size());
            String language = languagesByIndex.get(i % languagesByIndex.size());
            result.add(new ExploreCatalogBookDto(
                b.getId(),
                b.getTitle(),
                b.getAuthor().getName(),
                realm,
                language,
                true,
                List.of("Online", "PDF", "Print"),
                b.getTotalChapters(),
                b.getReadingMinutes(),
                b.getCoverGradient(),
                b.getCoverAccent(),
                b.getBlurb(),
                b.getSamplePassage(),
                buildTenPagePreview(b.getTitle(), b.getAuthor().getName(), b.getSamplePassage(), b.getBlurb()),
                prog != null,
                prog != null ? prog.progressPercent() : 0,
                pricesByIndex.get(i % pricesByIndex.size())
            ));
        }

        // Additional independent author arrivals covering remaining Worlds & Vibes
        Long anchorId = !dbBooks.isEmpty() ? dbBooks.get(0).getId() : 1L;
        result.add(new ExploreCatalogBookDto(
            anchorId,
            "Monsoon Sonnets of Mylapore",
            "Kavya Sundaram",
            "Poetry",
            "Tamil & English",
            true,
            List.of("Online", "PDF", "Print"),
            12,
            165,
            "linear-gradient(145deg, #3D101C 0%, #171118 58%, #261626 100%)",
            "#E0A8B8",
            "Bilingual Tamil and English verses written beneath tiled temple verandas during November rains.",
            "\"Between two thunderclaps, the rain spelled out the name we never dared speak aloud.\"",
            buildTenPagePreview(
                "Monsoon Sonnets of Mylapore",
                "Kavya Sundaram",
                "\"Between two thunderclaps, the rain spelled out the name we never dared speak aloud.\"",
                "Bilingual Tamil and English verses written beneath tiled temple verandas during November rains."
            ),
            false,
            0,
            "$11.00"
        ));
        result.add(new ExploreCatalogBookDto(
            dbBooks.size() > 2 ? dbBooks.get(2).getId() : anchorId,
            "The Seventh Platform at Midnight",
            "Julian Thorne",
            "Horror",
            "English",
            true,
            List.of("Online", "PDF"),
            20,
            320,
            "linear-gradient(145deg, #2A0E17 0%, #0D0B0F 60%, #1B1319 100%)",
            "#C94B5C",
            "A night archivist boards an unscheduled express train carrying sealed manuscripts that alter tomorrow's headlines.",
            "\"If the conductor asks for your ticket before the bridge, tell him you already paid in ink.\"",
            buildTenPagePreview(
                "The Seventh Platform at Midnight",
                "Julian Thorne",
                "\"If the conductor asks for your ticket before the bridge, tell him you already paid in ink.\"",
                "A night archivist boards an unscheduled express train carrying sealed manuscripts."
            ),
            false,
            0,
            "$14.00"
        ));
        result.add(new ExploreCatalogBookDto(
            dbBooks.size() > 1 ? dbBooks.get(1).getId() : anchorId,
            "Letters Across the Bay of Bengal",
            "Meera Venkat",
            "Romance",
            "Tamil & English",
            true,
            List.of("Online", "PDF", "Print"),
            15,
            245,
            "linear-gradient(145deg, #3A1322 0%, #151018 58%, #2D1827 100%)",
            "#D97B93",
            "Two bookbinders separated by ocean voyages keep their promise through marginalia hidden inside repaired volumes.",
            "\"Look beneath the marbled endpaper of every volume I send you; my heart is stitched into the spine.\"",
            buildTenPagePreview(
                "Letters Across the Bay of Bengal",
                "Meera Venkat",
                "\"Look beneath the marbled endpaper of every volume I send you; my heart is stitched into the spine.\"",
                "Two bookbinders separated by ocean voyages keep their promise through hidden marginalia."
            ),
            false,
            0,
            "$12.99"
        ));
        result.add(new ExploreCatalogBookDto(
            dbBooks.size() > 3 ? dbBooks.get(3).getId() : anchorId,
            "The Quiet Art of Deep Reading",
            "Aarav Sen",
            "Self-Help",
            "English",
            false,
            List.of("Online", "PDF"),
            10,
            190,
            "linear-gradient(145deg, #16231D 0%, #0E1012 58%, #241920 100%)",
            "#8FC7A8",
            "Practical rituals for reclaiming focus, slowing time, and building a lifelong sanctuary of books.",
            "\"Attention is the last sacred lamp we carry; place it beside pages worth remembering.\"",
            buildTenPagePreview(
                "The Quiet Art of Deep Reading",
                "Aarav Sen",
                "\"Attention is the last sacred lamp we carry; place it beside pages worth remembering.\"",
                "Practical rituals for reclaiming focus, slowing time, and building a lifelong reading sanctuary."
            ),
            false,
            0,
            "$10.50"
        ));
        result.add(new ExploreCatalogBookDto(
            anchorId,
            "Empires of Spice & Starlight",
            "Kavya Sundaram",
            "Non-Fiction",
            "English",
            false,
            List.of("Online", "Print"),
            14,
            280,
            "linear-gradient(145deg, #271C12 0%, #100E11 58%, #35181E 100%)",
            "#C79E6B",
            "A narrative history tracing maritime libraries, palm-leaf scripts, and nocturnal navigators of the Indian Ocean.",
            "\"Every monsoon carried scholars, spice ledgers, and palm-leaf poetry between distant harbours.\"",
            buildTenPagePreview(
                "Empires of Spice & Starlight",
                "Kavya Sundaram",
                "\"Every monsoon carried scholars, spice ledgers, and palm-leaf poetry between distant harbours.\"",
                "A narrative history tracing maritime libraries and palm-leaf scripts across the Indian Ocean."
            ),
            false,
            0,
            "$16.50"
        ));

        return result;
    }

    private static List<String> buildTenPagePreview(
        String title,
        String author,
        String openingPassage,
        String blurb
    ) {
        return List.of(
            "Page 1 · Prologue — " + title + " by " + author + ". " + openingPassage,
            "Page 2 · The candlelight flickered along the carved oak shelves as the first seal of the manuscript parted.",
            "Page 3 · " + blurb,
            "Page 4 · Footsteps echoed softly across the stone courtyard while the ink on the margin still gleamed wet.",
            "Page 5 · Every map drawn in gold leaf pointed away from ordinary streets and toward an older stillness.",
            "Page 6 · On the sixth leaf, a folded note slipped free—addressed in careful cursive to whoever opened the book next.",
            "Page 7 · Shadows lengthened past midnight, yet the pages seemed to hold the warmth of a late afternoon sun.",
            "Page 8 · Between the chapters lay a quiet cadence that slowed breath, thought, and the hurried ticking of clocks.",
            "Page 9 · Turning toward the threshold of Chapter II, the reader caught the scent of cedarwood, rain, and aged vellum.",
            "Page 10 · End of 10-Page Free Preview — Unlock the full edition in Online, PDF, or Collector Print to continue the journey."
        );
    }

    @Transactional
    public FollowToggleResponse toggleFollowAuthor(Long userId, Long authorId, Boolean desiredState) {
        User user = requireUser(userId);
        ReaderAuthor author = authorRepository.findById(authorId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "author_not_found", "Author not found."));

        var existing = followRepository.findByUserIdAndAuthorId(userId, authorId);
        boolean nextFollowing;

        if (desiredState != null) {
            nextFollowing = desiredState;
            if (nextFollowing && existing.isEmpty()) {
                ReaderAuthorFollow follow = new ReaderAuthorFollow();
                follow.setUser(user);
                follow.setAuthor(author);
                followRepository.save(follow);
            } else if (!nextFollowing && existing.isPresent()) {
                followRepository.delete(existing.get());
            }
        } else {
            if (existing.isPresent()) {
                followRepository.delete(existing.get());
                nextFollowing = false;
            } else {
                ReaderAuthorFollow follow = new ReaderAuthorFollow();
                follow.setUser(user);
                follow.setAuthor(author);
                followRepository.save(follow);
                nextFollowing = true;
            }
        }

        long followersCount = author.getBaseFollowers() + followRepository.countByAuthorId(authorId);
        return new FollowToggleResponse(authorId, nextFollowing, followersCount);
    }

    @Transactional
    public StoryProgressDto updateStoryProgress(Long userId, Long bookId, UpdateProgressRequest req) {
        User user = requireUser(userId);
        ReaderBook book = bookRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        ReaderBookProgress progress = progressRepository.findByUserIdAndBookId(userId, bookId)
            .orElseGet(() -> {
                ReaderBookProgress fresh = new ReaderBookProgress();
                fresh.setUser(user);
                fresh.setBook(book);
                return fresh;
            });

        int pct = Math.max(0, Math.min(100, req.progressPercent()));
        progress.setProgressPercent(pct);
        progress.setCompleted(pct >= 100);
        if (req.currentChapter() != null) {
            progress.setCurrentChapter(Math.min(book.getTotalChapters(), Math.max(1, req.currentChapter())));
        } else {
            int computedChapter = Math.max(1, (int) Math.ceil((pct / 100.0) * book.getTotalChapters()));
            progress.setCurrentChapter(Math.min(book.getTotalChapters(), computedChapter));
        }
        if (req.addHours() != null && req.addHours() > 0) {
            progress.setHoursSpent(Math.round((progress.getHoursSpent() + req.addHours()) * 10.0) / 10.0);
        }
        progress.setLastReadAt(Instant.now());

        ReaderBookProgress saved = progressRepository.save(progress);
        return toStoryDto(saved);
    }

    @Transactional
    public ReaderNoteDto createNote(Long userId, CreateNoteRequest req) {
        User user = requireUser(userId);
        ReaderBook book = bookRepository.findById(req.bookId())
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        ReaderNote note = new ReaderNote();
        note.setUser(user);
        note.setBook(book);
        note.setChapterTitle(req.chapterTitle().trim());
        note.setQuoteText(req.quoteText().trim());
        note.setNoteText(req.noteText() != null ? req.noteText().trim() : null);
        note.setPageRef(req.pageRef() != null ? req.pageRef().trim() : "Margin Note");
        note.setCreatedAt(Instant.now());

        return toNoteDto(noteRepository.save(note));
    }

    @Transactional
    public PreferencesResponse updatePreferences(Long userId, String themePreference) {
        User user = requireUser(userId);
        String normalized = "light".equalsIgnoreCase(themePreference) ? "light" : "dark";
        user.setThemePreference(normalized);
        userRepository.save(user);
        return new PreferencesResponse(normalized);
    }

    @Transactional
    public void markNotificationRead(Long userId, Long notificationId) {
        ReaderNotification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "notification_not_found", "Notification not found."));
        if (!notification.getUser().getId().equals(userId)) {
            throw new AuthException(HttpStatus.FORBIDDEN, "forbidden", "Cannot modify another user's notification.");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllNotificationsRead(Long userId) {
        List<ReaderNotification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        notifications.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    private User requireUser(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "user_not_found", "Authenticated user not found."));
    }

    private StoryProgressDto toStoryDto(ReaderBookProgress p) {
        ReaderBook b = p.getBook();
        return new StoryProgressDto(
            p.getId(),
            b.getId(),
            b.getTitle(),
            b.getAuthor().getId(),
            b.getAuthor().getName(),
            b.getGenre(),
            b.getTotalChapters(),
            p.getCurrentChapter(),
            p.getProgressPercent(),
            p.isCompleted(),
            p.getHoursSpent(),
            b.getCoverGradient(),
            b.getCoverAccent(),
            b.getBlurb(),
            b.getSamplePassage(),
            p.getLastReadAt()
        );
    }

    private ReaderNoteDto toNoteDto(ReaderNote n) {
        return new ReaderNoteDto(
            n.getId(),
            n.getBook().getId(),
            n.getBook().getTitle(),
            n.getChapterTitle(),
            n.getQuoteText(),
            n.getNoteText(),
            n.getPageRef(),
            n.getCreatedAt()
        );
    }

    private void ensureCatalogSeeded() {
        if (authorRepository.count() > 0 && bookRepository.count() > 0) {
            return;
        }

        ReaderAuthor a1 = new ReaderAuthor();
        a1.setName("Kavya Sundaram");
        a1.setRealmSpecialty("Mythic & Tamil Fantasy");
        a1.setBio("Weaves Chola-era astronomy, monsoon folklore, and luminous memory palaces.");
        a1.setAvatarInitials("KS");
        a1.setAccentColor("#E5C158");
        a1.setBaseFollowers(1840);

        ReaderAuthor a2 = new ReaderAuthor();
        a2.setName("Julian Thorne");
        a2.setRealmSpecialty("Gaslamp & Clockwork");
        a2.setBio("Architect of misty observatories, nocturnal librarians, and brass-bound mysteries.");
        a2.setAvatarInitials("JT");
        a2.setAccentColor("#9D8EC7");
        a2.setBaseFollowers(1290);

        ReaderAuthor a3 = new ReaderAuthor();
        a3.setName("Meera Venkat");
        a3.setRealmSpecialty("Lyrical Magical Realism");
        a3.setBio("Chronicler of coastal tea houses, salt-stained letters, and quiet awakenings.");
        a3.setAvatarInitials("MV");
        a3.setAccentColor("#D4AF37");
        a3.setBaseFollowers(2150);

        ReaderAuthor a4 = new ReaderAuthor();
        a4.setName("Aarav Sen");
        a4.setRealmSpecialty("Cosmological Sci-Fi");
        a4.setBio("Maps deep-space monasteries where archivists preserve Earth's last spoken ballads.");
        a4.setAvatarInitials("AS");
        a4.setAccentColor("#C79E6B");
        a4.setBaseFollowers(980);

        List<ReaderAuthor> savedAuthors = authorRepository.saveAll(List.of(a1, a2, a3, a4));

        ReaderBook b1 = createBook(
            "The Starlight Cartographer",
            savedAuthors.get(0),
            "Mythic Fantasy",
            18,
            340,
            "linear-gradient(145deg, #2B1221 0%, #141015 58%, #3D101C 100%)",
            "#E5C158",
            "An archivist inherits a celestial atlas whose ink shifts whenever someone forgets a constellation.",
            "\"Every star we name is a lantern lent to strangers walking the dark centuries after us,\" she whispered, tracing the gilded meridian across the vellum."
        );

        ReaderBook b2 = createBook(
            "Chronicles of the Lotus Loom",
            savedAuthors.get(2),
            "Magical Realism",
            14,
            260,
            "linear-gradient(145deg, #1E182B 0%, #121113 55%, #3D101C 100%)",
            "#9D8EC7",
            "Along the Kaveri delta, a weaver's golden thread binds unspoken memories into heirloom silk.",
            "\"Silence is never empty,\" Grandmother murmured beside the loom. \"It is only thread waiting for a steady shuttle.\""
        );

        ReaderBook b3 = createBook(
            "The Midnight Horologist",
            savedAuthors.get(1),
            "Gaslamp Mystery",
            22,
            410,
            "linear-gradient(145deg, #1C1712 0%, #0E0C10 60%, #2F161D 100%)",
            "#D4AF37",
            "Beneath fog-drenched viaducts, a clockmaker repairs timepieces that tick with borrowed moments.",
            "\"Never wind a watch backwards in Candlelight Ward,\" the apprentice warned, watching the escapement catch a spark of amber."
        );

        ReaderBook b4 = createBook(
            "Monastery of the Pale Comet",
            savedAuthors.get(3),
            "Speculative Fiction",
            16,
            290,
            "linear-gradient(145deg, #181424 0%, #0B0A0C 62%, #2B1320 100%)",
            "#9D8EC7",
            "Orbiting archivists transcribe endangered languages onto sapphire plates before the comet's final pass.",
            "\"Even across three light-years of quiet vacuum, a well-turned sentence still arrives warm.\""
        );

        bookRepository.saveAll(List.of(b1, b2, b3, b4));
    }

    private ReaderBook createBook(
        String title,
        ReaderAuthor author,
        String genre,
        int totalChapters,
        int readingMinutes,
        String coverGradient,
        String coverAccent,
        String blurb,
        String samplePassage
    ) {
        ReaderBook b = new ReaderBook();
        b.setTitle(title);
        b.setAuthor(author);
        b.setGenre(genre);
        b.setTotalChapters(totalChapters);
        b.setReadingMinutes(readingMinutes);
        b.setCoverGradient(coverGradient);
        b.setCoverAccent(coverAccent);
        b.setBlurb(blurb);
        b.setSamplePassage(samplePassage);
        return b;
    }

    private void ensureReaderStarterData(User user) {
        Long userId = user.getId();
        List<ReaderBook> books = bookRepository.findAll();
        List<ReaderAuthor> authors = authorRepository.findAll();
        if (books.isEmpty() || authors.isEmpty()) return;

        if (!progressRepository.existsByUserId(userId)) {
            Instant now = Instant.now();

            ReaderBookProgress p1 = new ReaderBookProgress();
            p1.setUser(user);
            p1.setBook(books.get(0));
            p1.setCurrentChapter(13);
            p1.setProgressPercent(72);
            p1.setHoursSpent(6.4);
            p1.setCompleted(false);
            p1.setLastReadAt(now.minus(2, ChronoUnit.HOURS));

            ReaderBookProgress p2 = new ReaderBookProgress();
            p2.setUser(user);
            p2.setBook(books.get(1));
            p2.setCurrentChapter(books.get(1).getTotalChapters());
            p2.setProgressPercent(100);
            p2.setHoursSpent(5.8);
            p2.setCompleted(true);
            p2.setLastReadAt(now.minus(2, ChronoUnit.DAYS));

            ReaderBookProgress p3 = new ReaderBookProgress();
            p3.setUser(user);
            p3.setBook(books.get(2));
            p3.setCurrentChapter(8);
            p3.setProgressPercent(38);
            p3.setHoursSpent(3.2);
            p3.setCompleted(false);
            p3.setLastReadAt(now.minus(5, ChronoUnit.DAYS));

            progressRepository.saveAll(List.of(p1, p2, p3));
        }

        if (!followRepository.existsByUserId(userId)) {
            ReaderAuthorFollow f1 = new ReaderAuthorFollow();
            f1.setUser(user);
            f1.setAuthor(authors.get(0));

            ReaderAuthorFollow f2 = new ReaderAuthorFollow();
            f2.setUser(user);
            f2.setAuthor(authors.get(2));

            followRepository.saveAll(List.of(f1, f2));
        }

        if (!noteRepository.existsByUserId(userId)) {
            Instant now = Instant.now();

            ReaderNote n1 = new ReaderNote();
            n1.setUser(user);
            n1.setBook(books.get(0));
            n1.setChapterTitle("Chapter XIII · Meridian of Ash");
            n1.setQuoteText("Every star we name is a lantern lent to strangers walking the dark centuries after us.");
            n1.setNoteText("Re-read this before starting the final epilogue.");
            n1.setPageRef("p. 214");
            n1.setCreatedAt(now.minus(3, ChronoUnit.HOURS));

            ReaderNote n2 = new ReaderNote();
            n2.setUser(user);
            n2.setBook(books.get(1));
            n2.setChapterTitle("Chapter IX · Monsoon Silk");
            n2.setQuoteText("Silence is never empty. It is only thread waiting for a steady shuttle.");
            n2.setNoteText("Favourite line from Meera Venkat's trilogy.");
            n2.setPageRef("p. 142");
            n2.setCreatedAt(now.minus(2, ChronoUnit.DAYS));

            ReaderNote n3 = new ReaderNote();
            n3.setUser(user);
            n3.setBook(books.get(2));
            n3.setChapterTitle("Chapter V · Candlelight Ward");
            n3.setQuoteText("Never wind a watch backwards in Candlelight Ward.");
            n3.setNoteText("Clue about the missing observatory key.");
            n3.setPageRef("p. 89");
            n3.setCreatedAt(now.minus(5, ChronoUnit.DAYS));

            noteRepository.saveAll(List.of(n1, n2, n3));
        }

        if (!notificationRepository.existsByUserId(userId)) {
            Instant now = Instant.now();

            ReaderNotification notif1 = new ReaderNotification();
            notif1.setUser(user);
            notif1.setTitle("New Chapter Released");
            notif1.setMessage("Kavya Sundaram unlocked Chapter XIV of The Starlight Cartographer.");
            notif1.setNotificationType("CHAPTER");
            notif1.setRead(false);
            notif1.setCreatedAt(now.minus(1, ChronoUnit.HOURS));

            ReaderNotification notif2 = new ReaderNotification();
            notif2.setUser(user);
            notif2.setTitle("Guild Milestone Reached");
            notif2.setMessage("You passed 15 hours out of reality across your sanctuary shelf.");
            notif2.setNotificationType("MILESTONE");
            notif2.setRead(false);
            notif2.setCreatedAt(now.minus(1, ChronoUnit.DAYS));

            notificationRepository.saveAll(List.of(notif1, notif2));
        }
    }

    @Transactional
    public ReaderShortsResponse getShorts(Long userId) {
        ReaderDashboardResponse dash = getDashboard(userId);
        ensureShortsSeeded();

        Set<Long> followedAuthorIds = followRepository.findByUserId(userId).stream()
            .map(f -> f.getAuthor().getId())
            .collect(Collectors.toSet());
        Set<Long> likedShortIds = shortLikeRepository.findByUserId(userId).stream()
            .map(l -> l.getShortReel().getId())
            .collect(Collectors.toSet());
        Set<Long> savedShortIds = shortSaveRepository.findByUserId(userId).stream()
            .map(s -> s.getShortReel().getId())
            .collect(Collectors.toSet());

        List<ShortReelDto> reels = shortRepository.findByModerationStatusOrderByIdAsc("APPROVED").stream()
            .map(reel -> toShortReelDto(reel, followedAuthorIds, likedShortIds, savedShortIds))
            .toList();

        return new ReaderShortsResponse(
            dash.profile(),
            dash.notifications(),
            SHORTS_MOODS,
            reels
        );
    }

    @Transactional
    public ShortLikeResponse toggleShortLike(Long userId, Long shortId, ShortLikeRequest req) {
        User user = requireUser(userId);
        ReaderShort reel = shortRepository.findById(shortId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "short_not_found", "Book reel not found."));

        var existing = shortLikeRepository.findByUserIdAndShortReelId(userId, shortId);
        boolean liked;
        ReaderNotificationDto authorNotification = null;
        if (existing.isPresent()) {
            shortLikeRepository.delete(existing.get());
            liked = false;
        } else {
            ReaderShortLike like = new ReaderShortLike();
            like.setUser(user);
            like.setShortReel(reel);
            shortLikeRepository.save(like);
            liked = true;

            String actorName = req != null && req.actorName() != null && !req.actorName().isBlank()
                ? req.actorName().trim()
                : user.getFullName();
            String reelTitle = req != null && req.reelTitle() != null && !req.reelTitle().isBlank()
                ? req.reelTitle().trim()
                : reel.getTitle();
            authorNotification = dispatchAuthorReelNotification(
                reel,
                user,
                "REEL_LIKE",
                actorName + " liked your reel",
                actorName + " liked \"" + reelTitle + "\"."
            );
        }
        long count = reel.getBaseLikes() + shortLikeRepository.countByShortReelId(shortId);
        return new ShortLikeResponse(shortId, liked, count, authorNotification);
    }

    @Transactional
    public ShortViewResponse recordShortView(Long shortId) {
        ReaderShort reel = shortRepository.findById(shortId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "short_not_found", "Book reel not found."));
        reel.setViewsCount(reel.getViewsCount() + 1L);
        ReaderShort saved = shortRepository.save(reel);
        return new ShortViewResponse(saved.getId(), saved.getViewsCount());
    }

    @Transactional
    public ShortSaveResponse toggleShortSave(Long userId, Long shortId) {
        User user = requireUser(userId);
        ReaderShort reel = shortRepository.findById(shortId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "short_not_found", "Book reel not found."));

        var existing = shortSaveRepository.findByUserIdAndShortReelId(userId, shortId);
        boolean saved;
        if (existing.isPresent()) {
            shortSaveRepository.delete(existing.get());
            saved = false;
        } else {
            ReaderShortSave save = new ReaderShortSave();
            save.setUser(user);
            save.setShortReel(reel);
            shortSaveRepository.save(save);
            saved = true;
        }
        return new ShortSaveResponse(shortId, saved);
    }

    @Transactional
    public ShortReelCommentDto addShortComment(Long userId, Long shortId, CreateShortCommentRequest req) {
        User user = requireUser(userId);
        ReaderShort reel = shortRepository.findById(shortId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "short_not_found", "Book reel not found."));

        ReaderShortComment comment = new ReaderShortComment();
        comment.setUser(user);
        comment.setShortReel(reel);
        comment.setCommentText(req.commentText().trim());
        comment.setCreatedAt(Instant.now());
        ReaderShortComment saved = shortCommentRepository.save(comment);

        String actorName = req.actorName() != null && !req.actorName().isBlank()
            ? req.actorName().trim()
            : user.getFullName();
        String reelTitle = req.reelTitle() != null && !req.reelTitle().isBlank()
            ? req.reelTitle().trim()
            : reel.getTitle();
        String preview = req.commentPreview() != null && !req.commentPreview().isBlank()
            ? req.commentPreview().trim()
            : saved.getCommentText();
        if (preview.length() > 90) {
            preview = preview.substring(0, 87) + "...";
        }
        ReaderNotificationDto authorNotification = dispatchAuthorReelNotification(
            reel,
            user,
            "REEL_COMMENT",
            actorName + " commented on your reel",
            actorName + " on \"" + reelTitle + "\": \"" + preview + "\""
        );

        return new ShortReelCommentDto(
            saved.getId(),
            user.getFullName(),
            saved.getCommentText(),
            saved.getCreatedAt(),
            authorNotification
        );
    }

    private ReaderNotificationDto dispatchAuthorReelNotification(
        ReaderShort reel,
        User actor,
        String eventType,
        String title,
        String message
    ) {
        User targetUser = null;
        if (reel.getCreatedByUserId() != null) {
            targetUser = userRepository.findById(reel.getCreatedByUserId()).orElse(null);
        }
        if (targetUser == null && reel.getAuthor() != null) {
            String authorName = reel.getAuthor().getName();
            targetUser = userRepository.findAll().stream()
                .filter(u -> u.getFullName().equalsIgnoreCase(authorName))
                .findFirst()
                .orElse(null);
        }
        Instant now = Instant.now();
        if (targetUser != null) {
            ReaderNotification notif = new ReaderNotification();
            notif.setUser(targetUser);
            notif.setTitle(title);
            notif.setMessage(message);
            notif.setNotificationType(eventType);
            notif.setRead(false);
            notif.setCreatedAt(now);
            ReaderNotification saved = notificationRepository.save(notif);
            return new ReaderNotificationDto(
                saved.getId(),
                saved.getTitle(),
                saved.getMessage(),
                saved.getNotificationType(),
                saved.isRead(),
                saved.getCreatedAt()
            );
        }
        return new ReaderNotificationDto(null, title, message, eventType, false, now);
    }

    @Transactional
    public ShortReelDto createShortReel(Long userId, CreateShortReelRequest req) {
        User user = requireUser(userId);
        if (!user.getRoles().contains(Role.AUTHOR) && !user.getRoles().contains(Role.ADMIN)) {
            throw new AuthException(
                HttpStatus.FORBIDDEN,
                "forbidden",
                "Only verified authors or realm administrators can publish promotional reels."
            );
        }
        ensureCatalogSeeded();
        ensureShortsSeeded();
        List<ReaderAuthor> authors = authorRepository.findAll();
        List<ReaderBook> books = bookRepository.findAll();
        ReaderAuthor author = authors.get(0);
        ReaderBook matchedBook = books.stream()
            .filter(b -> b.getTitle().equalsIgnoreCase(req.title().trim()))
            .findFirst()
            .orElse(books.isEmpty() ? null : books.get(0));

        String worldSlug = req.worldSlug().trim().toLowerCase();
        String normalizedWorld = WORLD_REALMS.stream()
            .filter(w -> w.id().equalsIgnoreCase(worldSlug) || w.name().equalsIgnoreCase(worldSlug))
            .map(WorldRealmDto::id)
            .findFirst()
            .orElse("fantasy");

        boolean isAdmin = user.getRoles().contains(Role.ADMIN);
        String moderationStatus = isAdmin ? "APPROVED" : "PENDING_REVIEW";

        ReaderShort reel = new ReaderShort();
        reel.setTitle(req.title().trim());
        reel.setBook(matchedBook);
        reel.setAuthor(author);
        reel.setAuthorHandle("@" + user.getFullName().replaceAll("\\s+", "") + "_WANDERLIT");
        reel.setUploaderRole(isAdmin ? "ADMIN" : "AUTHOR");
        reel.setWorldSlug(normalizedWorld);
        reel.setMoods(req.moods().trim());
        reel.setCaption(req.caption().trim());
        reel.setHashtags(
            req.hashtags() != null && !req.hashtags().isBlank()
                ? req.hashtags().trim()
                : "#booktok #wanderlit"
        );
        reel.setRating(4.9);
        reel.setFormats("Read Online • PDF");
        reel.setDurationSeconds(60);
        reel.setBaseLikes(1);
        reel.setSceneTheme("candlelit_scroll");
        reel.setAudioKey(
            req.audioKey() != null && !req.audioKey().isBlank()
                ? req.audioKey().trim()
                : "quiet_library"
        );
        reel.setVideoUrl(
            req.videoUrl() != null && !req.videoUrl().isBlank()
                ? req.videoUrl().trim()
                : null
        );
        reel.setAudioUrl(
            req.audioUrl() != null && !req.audioUrl().isBlank()
                ? req.audioUrl().trim()
                : null
        );
        reel.setViewsCount(1L);
        reel.setModerationStatus(moderationStatus);
        reel.setCreatedByUserId(user.getId());
        reel.setCreatedAt(Instant.now());

        ReaderShort saved = shortRepository.save(reel);

        String primaryMood = java.util.Arrays.stream(saved.getMoods().split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .findFirst()
            .orElse("Fantasy");
        AdminShortModeration mod = new AdminShortModeration();
        mod.setTitle(saved.getTitle());
        mod.setCaption(saved.getCaption());
        mod.setUploadedBy(saved.getAuthorHandle());
        mod.setUploaderRole(saved.getUploaderRole());
        mod.setLinkedBookTitle(matchedBook != null ? matchedBook.getTitle() : saved.getTitle());
        mod.setMood(primaryMood);
        mod.setDurationLabel("0:60 • " + primaryMood);
        mod.setStatus(moderationStatus);
        mod.setVideoUrl(saved.getVideoUrl());
        mod.setReaderShortId(saved.getId());
        mod.setSubmittedAt(Instant.now());
        shortModerationRepository.save(mod);

        return toShortReelDto(saved, Set.of(), Set.of(), Set.of());
    }

    private ShortReelDto toShortReelDto(
        ReaderShort reel,
        Set<Long> followedAuthorIds,
        Set<Long> likedShortIds,
        Set<Long> savedShortIds
    ) {
        String worldName = WORLD_REALMS.stream()
            .filter(w -> w.id().equalsIgnoreCase(reel.getWorldSlug()))
            .map(WorldRealmDto::name)
            .findFirst()
            .orElse("Fantasy");
        List<String> moodsList = java.util.Arrays.stream(reel.getMoods().split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();
        List<ReaderShortComment> dbComments = shortCommentRepository.findByShortReelIdOrderByCreatedAtDesc(reel.getId());
        List<ShortReelCommentDto> commentDtos = dbComments.stream()
            .map(c -> new ShortReelCommentDto(
                c.getId(),
                c.getUser().getFullName(),
                c.getCommentText(),
                c.getCreatedAt(),
                null
            ))
            .toList();
        long likeCount = reel.getBaseLikes() + shortLikeRepository.countByShortReelId(reel.getId());

        return new ShortReelDto(
            reel.getId(),
            reel.getBook() != null ? reel.getBook().getId() : null,
            reel.getTitle(),
            reel.getAuthor().getId(),
            reel.getAuthor().getName(),
            reel.getAuthorHandle(),
            reel.getUploaderRole(),
            reel.getWorldSlug(),
            worldName,
            moodsList,
            reel.getCaption(),
            reel.getHashtags(),
            reel.getRating(),
            reel.getFormats(),
            reel.getDurationSeconds(),
            reel.getViewsCount(),
            likeCount,
            likedShortIds.contains(reel.getId()),
            savedShortIds.contains(reel.getId()),
            followedAuthorIds.contains(reel.getAuthor().getId()),
            Math.max(commentDtos.size(), 18L + (reel.getId() * 7L)),
            reel.getSceneTheme(),
            reel.getAudioKey(),
            reel.getVideoUrl(),
            reel.getAudioUrl(),
            reel.getModerationStatus(),
            reel.getCreatedAt(),
            commentDtos
        );
    }

    private void ensureShortsSeeded() {
        if (shortRepository.findAll().stream().anyMatch(s -> "Shadows of Madurai".equals(s.getTitle()))) {
            return;
        }
        List<ReaderAuthor> authors = authorRepository.findAll();
        List<ReaderBook> books = bookRepository.findAll();
        if (authors.isEmpty() || books.isEmpty()) {
            return;
        }
        ReaderAuthor kavya = authors.get(0);
        ReaderAuthor julian = authors.size() > 1 ? authors.get(1) : kavya;
        ReaderAuthor meera = authors.size() > 2 ? authors.get(2) : kavya;
        ReaderAuthor aarav = authors.size() > 3 ? authors.get(3) : kavya;

        ReaderBook book1 = books.get(0);
        ReaderBook book2 = books.size() > 1 ? books.get(1) : book1;
        ReaderBook book3 = books.size() > 2 ? books.get(2) : book1;

        Instant now = Instant.now();
        List<ReaderShort> seeded = List.of(
            buildShort(
                "Shadows of Madurai",
                book1,
                meera,
                "@AravindK_Author",
                "AUTHOR",
                "fantasy",
                "Cozy,Mystery,Fantasy",
                "Shadows of Madurai — A historical mystery of forgotten palm-leaf manuscripts hidden beneath temple corridors.",
                "#booktok #wanderlit",
                4.8,
                "Read Online • PDF",
                14200,
                38400L,
                "candlelit_scroll",
                "quiet_library",
                now.minus(6, ChronoUnit.HOURS)
            ),
            buildShort(
                "The Starlight Cartographer",
                book1,
                kavya,
                "@KavyaSundaram",
                "AUTHOR",
                "fantasy",
                "Fantasy,Adventure,Cozy",
                "An archivist inherits a celestial atlas whose gilded ink shifts every time someone forgets a constellation.",
                "#mythicfantasy #wanderlit",
                4.9,
                "Read Online • PDF • Print",
                9840,
                29200L,
                "starlit_compass",
                "moonlight",
                now.minus(1, ChronoUnit.DAYS)
            ),
            buildShort(
                "The Midnight Horologist",
                book3,
                julian,
                "@JulianThorne",
                "AUTHOR",
                "mystery",
                "Mystery,Cozy,Horror",
                "Beneath fog-drenched viaducts, a clockmaker repairs antique pocketwatches that tick with borrowed moments.",
                "#gaslampmystery #bookreels",
                4.7,
                "Read Online • PDF",
                7650,
                18700L,
                "midnight_spire",
                "rain_window",
                now.minus(2, ChronoUnit.DAYS)
            ),
            buildShort(
                "Letters Across the Bay",
                book2,
                meera,
                "@MeeraVenkat",
                "AUTHOR",
                "romance",
                "Romance,Cozy,Poetry",
                "Two bookbinders separated by ocean voyages keep their promise through secret marginalia stitched into the spine.",
                "#epistolary #romancereels",
                4.9,
                "Read Online • PDF • Print",
                11300,
                31900L,
                "rose_letters",
                "romantic",
                now.minus(4, ChronoUnit.DAYS)
            ),
            buildShort(
                "Monsoon Sonnets of Mylapore",
                book2,
                kavya,
                "@Kavya_Verses",
                "ADMIN",
                "poetry",
                "Poetry,Cozy,Romance",
                "Bilingual Tamil & English verses written beneath tiled temple verandas while November rain drums the courtyard.",
                "#tamilpoetry #monsoonverse",
                4.8,
                "Read Online • PDF",
                6420,
                14800L,
                "monsoon_window",
                "coffee_rain",
                now.minus(6, ChronoUnit.DAYS)
            ),
            buildShort(
                "The Seventh Platform at Midnight",
                book3,
                julian,
                "@ThorneArchive",
                "AUTHOR",
                "horror",
                "Horror,Mystery,Adventure",
                "A night archivist boards an unscheduled express train carrying sealed manuscripts that rewrite tomorrow's ink.",
                "#bookhorror #midnightexpress",
                4.7,
                "Read Online • PDF",
                8910,
                21400L,
                "crimson_train",
                "fireplace",
                now.minus(12, ChronoUnit.DAYS)
            ),
            buildShort(
                "Bastion of Dawn",
                book1,
                aarav,
                "@AaravSen_Books",
                "ADMIN",
                "fantasy",
                "Adventure,Fantasy",
                "At the rim of the eastern sky-sea, an oath-bound navigator charts the shattered horizon beyond reality.",
                "#epicadventure #wanderlit",
                4.8,
                "Read Online • Print",
                5340,
                12300L,
                "starlit_compass",
                "ocean_waves",
                now.minus(25, ChronoUnit.DAYS)
            )
        );
        shortRepository.saveAll(seeded);
    }

    private ReaderShort buildShort(
        String title,
        ReaderBook book,
        ReaderAuthor author,
        String handle,
        String uploaderRole,
        String worldSlug,
        String moods,
        String caption,
        String hashtags,
        double rating,
        String formats,
        int baseLikes,
        long viewsCount,
        String sceneTheme,
        String audioKey,
        Instant createdAt
    ) {
        ReaderShort s = new ReaderShort();
        s.setTitle(title);
        s.setBook(book);
        s.setAuthor(author);
        s.setAuthorHandle(handle);
        s.setUploaderRole(uploaderRole);
        s.setWorldSlug(worldSlug);
        s.setMoods(moods);
        s.setCaption(caption);
        s.setHashtags(hashtags);
        s.setRating(rating);
        s.setFormats(formats);
        s.setDurationSeconds(60);
        s.setBaseLikes(baseLikes);
        s.setViewsCount(viewsCount);
        s.setSceneTheme(sceneTheme);
        s.setAudioKey(audioKey);
        s.setCreatedAt(createdAt);
        return s;
    }

    @Transactional(readOnly = true)
    public ReaderBookSanctuaryResponse getBookSanctuary(Long userId, Long bookId) {
        requireUser(userId);
        ReaderBook book = bookRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        List<SanctuaryHighlightDto> highlights = bookHighlightRepository
            .findByUserIdAndBookIdOrderByPageNumberAscCreatedAtAsc(userId, bookId)
            .stream()
            .map(this::toHighlightDto)
            .toList();

        SanctuaryBookmarkDto bookmark = bookBookmarkRepository
            .findByUserIdAndBookId(userId, bookId)
            .map(this::toBookmarkDto)
            .orElse(null);

        List<SanctuaryStickyNoteDto> stickyNotes = stickyNoteRepository
            .findByUserIdAndBookIdOrderByCreatedAtAsc(userId, bookId)
            .stream()
            .map(this::toStickyNoteDto)
            .toList();

        int chaptersCount = Math.max(4, Math.min(12, book.getTotalChapters()));
        List<SanctuaryChapterDto> chapters = java.util.stream.IntStream.rangeClosed(1, chaptersCount)
            .mapToObj(ch -> {
                int startPage = ((ch - 1) * 4) + 1;
                int endPage = startPage + 3;
                return new SanctuaryChapterDto(
                    ch,
                    ch == 1 ? "Prologue: The Candlelit Threshold" : "Chapter " + ch + ": Voices in the Margin",
                    startPage,
                    endPage
                );
            })
            .toList();

        return new ReaderBookSanctuaryResponse(
            book.getId(),
            book.getTitle(),
            book.getAuthor().getName(),
            book.getGenre(),
            chaptersCount,
            "/api/reader/books/" + book.getId() + "/download",
            book.getSamplePassage(),
            book.getBlurb(),
            chapters,
            highlights,
            bookmark,
            stickyNotes
        );
    }

    @Transactional
    public SanctuaryHighlightDto addHighlight(Long userId, Long bookId, CreateHighlightRequest req) {
        User user = requireUser(userId);
        ReaderBook book = bookRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        ReaderBookHighlight h = new ReaderBookHighlight();
        h.setUser(user);
        h.setBook(book);
        h.setPageNumber(req.pageNumber());
        h.setSelectedText(req.selectedText().trim());
        h.setColorKey(req.colorKey().trim());
        h.setColorRgba(req.colorRgba().trim());
        h.setNoteLabel(req.noteLabel() != null ? req.noteLabel().trim() : null);
        h.setCreatedAt(Instant.now());

        return toHighlightDto(bookHighlightRepository.save(h));
    }

    @Transactional
    public void deleteHighlight(Long userId, Long bookId, Long highlightId) {
        requireUser(userId);
        ReaderBookHighlight highlight = bookHighlightRepository.findById(highlightId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "highlight_not_found", "Highlight not found."));
        if (!highlight.getUser().getId().equals(userId) || !highlight.getBook().getId().equals(bookId)) {
            throw new AuthException(HttpStatus.FORBIDDEN, "forbidden", "Cannot remove another reader's highlight.");
        }
        bookHighlightRepository.delete(highlight);
    }

    @Transactional
    public SanctuaryBookmarkDto upsertBookmark(Long userId, Long bookId, UpsertBookmarkRequest req) {
        User user = requireUser(userId);
        ReaderBook book = bookRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        ReaderBookBookmark bookmark = bookBookmarkRepository.findByUserIdAndBookId(userId, bookId)
            .orElseGet(() -> {
                ReaderBookBookmark fresh = new ReaderBookBookmark();
                fresh.setUser(user);
                fresh.setBook(book);
                return fresh;
            });

        bookmark.setPageNumber(req.pageNumber());
        if (req.presetId() != null && !req.presetId().isBlank()) {
            bookmark.setPresetId(req.presetId().trim());
        }
        if (req.shape() != null && !req.shape().isBlank()) {
            bookmark.setShape(req.shape().trim());
        }
        if (req.label() != null && !req.label().isBlank()) {
            bookmark.setLabel(req.label().trim());
        }
        if (req.customImageData() != null) {
            bookmark.setCustomImageData(req.customImageData().isBlank() ? null : req.customImageData().trim());
        }
        if (req.closed() != null) {
            bookmark.setClosed(req.closed());
        }
        bookmark.setUpdatedAt(Instant.now());

        return toBookmarkDto(bookBookmarkRepository.save(bookmark));
    }

    @Transactional
    public SanctuaryStickyNoteDto createStickyNote(Long userId, Long bookId, CreateStickyNoteRequest req) {
        User user = requireUser(userId);
        ReaderBook book = bookRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Book not found."));

        ReaderStickyNote note = new ReaderStickyNote();
        note.setUser(user);
        note.setBook(book);
        note.setPageNumber(req.pageNumber());
        note.setSheetPageIndex(req.sheetPageIndex() != null ? req.sheetPageIndex() : 1);
        note.setContent(req.content().trim());
        note.setPageColor(req.pageColor() != null && !req.pageColor().isBlank() ? req.pageColor().trim() : "warm-ivory");
        note.setTextColor(req.textColor() != null && !req.textColor().isBlank() ? req.textColor().trim() : "#241913");
        note.setFontStyle(req.fontStyle() != null && !req.fontStyle().isBlank() ? req.fontStyle().trim() : "serif");
        note.setFontSize(req.fontSize() != null ? req.fontSize() : 15);
        note.setPosX(req.posX() != null ? req.posX() : 72.0);
        note.setPosY(req.posY() != null ? req.posY() : 28.0);
        Instant now = Instant.now();
        note.setCreatedAt(now);
        note.setUpdatedAt(now);

        return toStickyNoteDto(stickyNoteRepository.save(note));
    }

    @Transactional
    public SanctuaryStickyNoteDto updateStickyNote(Long userId, Long bookId, Long noteId, UpdateStickyNoteRequest req) {
        requireUser(userId);
        ReaderStickyNote note = stickyNoteRepository.findById(noteId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "sticky_note_not_found", "Sticky note not found."));
        if (!note.getUser().getId().equals(userId) || !note.getBook().getId().equals(bookId)) {
            throw new AuthException(HttpStatus.FORBIDDEN, "forbidden", "Cannot modify another reader's sticky note.");
        }

        if (req.content() != null && !req.content().isBlank()) {
            note.setContent(req.content().trim());
        }
        if (req.pageColor() != null && !req.pageColor().isBlank()) {
            note.setPageColor(req.pageColor().trim());
        }
        if (req.textColor() != null && !req.textColor().isBlank()) {
            note.setTextColor(req.textColor().trim());
        }
        if (req.fontStyle() != null && !req.fontStyle().isBlank()) {
            note.setFontStyle(req.fontStyle().trim());
        }
        if (req.fontSize() != null) {
            note.setFontSize(req.fontSize());
        }
        if (req.posX() != null) {
            note.setPosX(req.posX());
        }
        if (req.posY() != null) {
            note.setPosY(req.posY());
        }
        if (req.pageNumber() != null && req.pageNumber() >= 1) {
            note.setPageNumber(req.pageNumber());
        }
        if (req.sheetPageIndex() != null && req.sheetPageIndex() >= 1) {
            note.setSheetPageIndex(req.sheetPageIndex());
        }
        note.setUpdatedAt(Instant.now());

        return toStickyNoteDto(stickyNoteRepository.save(note));
    }

    @Transactional
    public void deleteStickyNote(Long userId, Long bookId, Long noteId) {
        requireUser(userId);
        ReaderStickyNote note = stickyNoteRepository.findById(noteId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "sticky_note_not_found", "Sticky note not found."));
        if (!note.getUser().getId().equals(userId) || !note.getBook().getId().equals(bookId)) {
            throw new AuthException(HttpStatus.FORBIDDEN, "forbidden", "Cannot remove another reader's sticky note.");
        }
        stickyNoteRepository.delete(note);
    }

    private SanctuaryHighlightDto toHighlightDto(ReaderBookHighlight h) {
        return new SanctuaryHighlightDto(
            h.getId(),
            h.getBook().getId(),
            h.getPageNumber(),
            h.getSelectedText(),
            h.getColorKey(),
            h.getColorRgba(),
            h.getNoteLabel(),
            h.getCreatedAt()
        );
    }

    private SanctuaryBookmarkDto toBookmarkDto(ReaderBookBookmark b) {
        return new SanctuaryBookmarkDto(
            b.getBook().getId(),
            b.getPageNumber(),
            b.getPresetId(),
            b.getShape(),
            b.getLabel(),
            b.getCustomImageData(),
            b.isClosed(),
            b.getUpdatedAt()
        );
    }

    private SanctuaryStickyNoteDto toStickyNoteDto(ReaderStickyNote n) {
        return new SanctuaryStickyNoteDto(
            n.getId(),
            n.getBook().getId(),
            n.getPageNumber(),
            n.getSheetPageIndex(),
            n.getContent(),
            n.getPageColor(),
            n.getTextColor(),
            n.getFontStyle(),
            n.getFontSize(),
            n.getPosX(),
            n.getPosY(),
            n.getCreatedAt(),
            n.getUpdatedAt()
        );
    }
}
