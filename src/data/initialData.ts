import { AuthorProfile, CuratedStory, DiscoveredBook, FolioCollection, Manuscript, MentorAnalysis, VoiceAuthor, WriteUpPost } from '../types';

const G = 'https://lh3.googleusercontent.com/aida-public/';

export const IMAGES = {
  logo: '/logo.png',
  logoDark: '/logo-dark.png',
  onboardingDesk: G + 'AB6AXuC4RDKShlVgtTmMuo4ssTjLbOpL1hBQII1l5UhDqX8BbO95BoR-sqB4nU4A9eW9puW2TDKYkH9ysdhgCjsK6nKXQC1F5kKqpzMjrAuweBUXiTwE4nSCsS4TFuYoDbKxB9-4RipAmZYuyF5c780mtdfL5WQQIQXO7ikNF7DRkBPb8lFJ6oiUT36GJUfHzXDkzAU8l9vNuMa6eD3-dzcwNbw7QD0eU19FPy1GQafLfJg',
  solitudeLibrary: G + 'AB6AXuAI8U78EgXrmyYrwbrNBqCigBslL07oJxPQGxnUfb6sgLuhzfHqdsXPl3YlgDDKA2Kt6Eb69zXQITyiNLP065AH3aIbATCboywxFIGgPtRehD5QxLp4dKUspdHtIKBJaqBen5Gd4JaGe93qTfb88CT9Hp_n7YzVqV6blm34Z0AK26LP_BK61cYSfW97p7_AEjDvE08l8Yi3EsWkcb_7W2b9R9EG2RHWPDbrj7bXKTo',
  copenhagenDesk: G + 'AB6AXuB8H7ztPLH1d_JlNOsBEZA3LxYHojesIsamNtxNGfQjnNKDLyCq7j3hhAf6mwUfxGHn-rbTHXj8le3iXmT8rXNylw26DtqY2-JCAXrpdzMbAgI2Na3KD8RGzE6bQNx8EggkrQWLn7Vjm4EvmqwoZ-IkuCe7UL0aRx7ZYQ-hhl6CxCb27pxFojA8-Dk6oC04r8hIyb8qwtxQ2iyOj4c1LPYhm9TBDnrJynX9u9VhFj4',
  japaneseMa: G + 'AB6AXuBFi35IN5G5V-7WPg3JNLQFSbjqtDkBry-WCg99gCr2Y9mRdz9IUZyMDQ80-r4MxgrKB28M8WgyohFOgK__3LThfqzPk07nwDUmqIsinHAJEPkPbG6mrcx3-YjR9bGumjPqpIUrmraoGO5oIjK2aZw4Jc89MXtFIWuLht41wpYRZ6VQ-6kevsD8UPcB7vhKCtcP5nVVt6meNa48091QekvXRiR7HUCBkt2qRkfmjfI',
  elenaPortrait: G + 'AB6AXuAgIGXrj8VKzxE1AX5GfS55gf5m3k2n2hb4fsGgthLF_iHpCs5l15IVJ-x6k3SVVN8v1YQInYzOiytRYCL5aa2j72981tH2Ls6FsWYh5ZNxvpOOXHu8t4QyqqhYjLrI5Zz5FpFEZSm0lPJnyi8inprshUeAg1X0nqkUoPI0hurezt_j4MzygKMiPK9JqxH8o_dc2p3LmuF7Sazm5l4ew0IKfgmgpFYseehuebBuE_s',
  botanicalStillLife: G + 'AB6AXuBMqHzbjyYbn8j4nrF7Xj134J-X40NS5I1xlVXK1YaHcsSWQEj6jznSWyXGU0At8t2kHAP75iNtaBOxuz2gfhRxepMq_gLOGoePEDBqOVSpVUvniTZ2IQOL-e4ufQc0LOE0mpNkJw2-fWvamKH13tfB7Z-KW6fHRIsoc6tS6cQMffKNzKXuBvIL8-J8bNm27J58kPYdPzsEVDETJhyM9znNliULCZz2EwBzFQ1K4w8',
};

export const INITIAL_PROMPTS = [
  { prompt: 'Describe a room you loved as a child without mentioning its objects.', guidance: 'Focus purely on light, dust, drafts of air, reverberations, and the posture your body naturally held there.', estimatedMinutes: 12 },
  { prompt: 'Recall an evening twilight when nothing happened, yet everything shifted.', guidance: 'Trace the change in temperature across the floorboards and the tone of a distant voice.', estimatedMinutes: 10 },
  { prompt: 'Write about a letter you drafted in thought but refused to commit to paper.', guidance: 'Observe the cadence of unspoken sentences as you walked home through cold rain.', estimatedMinutes: 14 },
  { prompt: 'Detail the cadence of footsteps descending a familiar staircase in silence.', guidance: 'Let the rhythm of the prose mirror the hesitation on the landing.', estimatedMinutes: 8 },
];

export const LITERARY_PREFERENCE_OPTIONS = [
  'Personal Essays',
  'Literary Fiction',
  'Lyric Poetry',
  'Cultural Critique',
  'Philosophy & Memory',
  'Nature & Travelogue',
  'Epistolary & Diaries',
  'Architectural Poetics',
  'Short Stories',
  'Book Criticism',
];

export const HOBBY_SUGGESTIONS = [
  'Calligraphy',
  'Espresso Brewing',
  'Analog Photography',
  'Botanical Sketching',
  'Rare Book Hunting',
  'Birdwatching',
  'Vinyl Listening',
  'Stargazing',
  'Morning Walks',
  'Ceramics & Tea',
  'Film Criticism',
  'Gardening',
];

export const INITIAL_PROFILE: AuthorProfile = {
  id: 'user-elena',
  email: 'elena@elixr.press',
  username: 'elena_rostova',
  name: 'Elena Rostova',
  role: 'Essayist & Narrative Non-Fiction Writer',
  location: 'Stockholm & Paris',
  aboutMe: 'I keep notebooks on how architecture holds memory—stairwells, winter windows, and the quiet choreography of coastal mornings.',
  bio: 'Exploring the tension between physical geography and domestic interiority. Words in The Atlantic, EliXR Review, and Archipelago.',
  preferences: ['Personal Essays', 'Architectural Poetics', 'Epistolary & Diaries'],
  hobbies: ['Calligraphy', 'Espresso Brewing', 'Analog Photography'],
  avatar: IMAGES.elenaPortrait,
  profileCompleted: true,
  readingList: [
    { id: 'book-poetics', title: 'The Poetics of Space', author: 'Gaston Bachelard', year: '1958', status: 'Page 114', infoUrl: 'https://openlibrary.org/search?q=The+Poetics+of+Space+Bachelard' },
    { id: 'book-blue-nights', title: 'Blue Nights', author: 'Joan Didion', year: '2011', status: 'Finished', infoUrl: 'https://openlibrary.org/search?q=Blue+Nights+Joan+Didion' },
    { id: 'book-alphabet', title: 'Alphabet', author: 'Inger Christensen', year: '1981', status: 'Re-reading', infoUrl: 'https://openlibrary.org/search?q=Alphabet+Inger+Christensen' },
  ],
  daysOfPractice: 142,
  wordsCrafted: 48200,
  anthologiesCount: 4,
  pacing: 'Reflective',
  critiqueTone: 'Socratic',
  atmosphere: 'warm',
  fontSize: 'standard',
};

export const INITIAL_MANUSCRIPTS: Manuscript[] = [
  {
    id: 'ms-copenhagen', title: 'The Geometry of Winter Light in Copenhagen', genre: 'Personal Essay',
    folioId: 'folio-copenhagen', folioName: 'Copenhagen Notebooks', dateLabel: 'Wednesday, May 14',
    updatedLabel: 'Edited today at 09:42 AM', status: 'draft', privacy: 'Private Draft', progressPercent: 76,
    draftVersion: 'Draft v4.2', reflectionCount: 3, image: IMAGES.copenhagenDesk,
    imageCaption: 'Plate I — The Slant of Amber at Strandgade 14',
    pullQuote: '“We do not invent the hour; we merely grant it ink and an open window.”',
    pullQuoteSource: 'From the Copenhagen Fieldnotes',
    highlightedPhrase: 'In Copenhagen, light does not simply enter a room; it negotiates with the fog, filtering through leaded glass until every surface acquires a quiet, muted luminescence.',
    craftNoteTitle: 'Craft Note · Sensory Cadence',
    craftNoteBody: '“Notice how ‘negotiates with the fog’ grants intentional volition to the season. The sensory texture feels grounded and architectural.”',
    paragraphs: [
      'The morning began with an unexpected slant of amber across the bleached ash floorboards. In Copenhagen, light does not simply enter a room; it negotiates with the fog, filtering through leaded glass until every surface acquires a quiet, muted luminescence.',
      'I had come here to write about silence, but the apartment had its own vocabulary of creaks, copper pipes humming in the walls, and the distant, measured cadence of bicycles cutting through slush in the courtyard below. Each sound became a measure of presence rather than intrusion.',
      'To surrender to the journal is to admit that time possesses grain. You run your thumb along the edge of the cotton rag page, feeling the deckle edge, wondering if the thought was ever truly yours or merely the resonance of the room demanding transcription.',
      'There is something inherently restorative in writing without the urge to persuade. The pen captures the pause before the kettle boils, the weight of wool against winter skin.',
    ],
  },
  {
    id: 'ms-departure', title: 'The Anatomy of Departure', genre: 'Personal Memoir', folioId: 'folio-mediterranean',
    folioName: 'Mediterranean Epistles', dateLabel: 'Saturday, May 10', updatedLabel: 'Edited 2h ago', status: 'draft',
    privacy: 'Private Draft', progressPercent: 62, draftVersion: 'Draft v2.8', reflectionCount: 3,
    paragraphs: [
      'There is a suitcase waiting on the linoleum, half packed with linen shirts and borrowed guilt. We leave things behind in pieces: a folded ticket inside a coat pocket, an unfinished conversation beside the dock, the weight of saltwater on wool.',
      'At dawn the ferry horn carried across the limestone harbor, low and unhurried, as though departing were merely another form of keeping still.',
    ],
  },
  {
    id: 'ms-kyoto', title: 'Notes on Kyoto Rain', genre: 'Fieldnotes', folioId: 'folio-kyoto', folioName: 'Kyoto Fieldnotes',
    dateLabel: 'Thursday, May 8', updatedLabel: 'Yesterday', status: 'draft', privacy: 'Private Draft',
    progressPercent: 35, draftVersion: 'Rough Fragment', reflectionCount: 1,
    paragraphs: [
      'The eaves at Gion drop singular pearls into shallow stone bowls. The cedar shingles darken one by one under early afternoon drizzle, like ink staining rough washi paper in an attic workshop.',
      'Nothing in the garden hurries to dry; even the moss accepts the afternoon as a slow distillation of mist.',
    ],
  },
  {
    id: 'ms-solitude-pub', title: 'The Architecture of Solitude', genre: 'Personal Essay', folioId: 'folio-copenhagen',
    folioName: 'Copenhagen Notebooks', dateLabel: 'Spring Edition', updatedLabel: 'Autumn 2024', status: 'published',
    privacy: 'Ready for Review', draftVersion: 'Published', reflectionCount: 0, issueLabel: 'EliXR Review · Issue 41',
    seasonLabel: 'Autumn 2024', reads: 1840, highlights: 94, image: IMAGES.solitudeLibrary,
    imageCaption: 'Reading Room, Northern Archipelago',
    paragraphs: [
      'We do not write in a vacuum, but inside rooms whose silence carries its own peculiar weight. Monasteries, lighthouses, and the modern writer’s quiet desk all obey a hidden geometry of attention.',
      'The pitch of a ceiling and the coldness of morning floorboards insinuate themselves into our syntax long before we pick up the pen. To arrange a room for contemplation is already to compose the opening paragraph.',
    ],
  },
  {
    id: 'ms-letter-pub', title: 'Letter to a Young Essayist', genre: 'Literary Criticism', folioId: 'folio-mediterranean',
    folioName: 'Mediterranean Epistles', dateLabel: 'Spring 2024', updatedLabel: 'Spring 2024', status: 'published',
    privacy: 'Ready for Review', draftVersion: 'Published', reflectionCount: 0, issueLabel: 'EliXR Review · Issue 39',
    seasonLabel: 'Spring 2024', reads: 3120, highlights: 186,
    paragraphs: ['Advice on patience, typography, and discarding the unnecessary ornament. Wait until the memory cools slightly before naming its emotion; warmth belongs in the texture of the noun, never in the urgency of the adjective.'],
  },
  {
    id: 'ms-linen-stone', title: 'Memory in Linen and Stone', genre: 'Personal Essay', folioId: 'folio-mediterranean',
    folioName: 'Mediterranean Epistles', dateLabel: 'Vol. 42', updatedLabel: 'Winter 2024', status: 'published',
    privacy: 'Ready for Review', draftVersion: 'Published', reflectionCount: 0, issueLabel: 'Quarterly Essay · Vol. 42',
    seasonLabel: 'Winter 2024', reads: 2450, highlights: 142,
    paragraphs: ['Traces left behind in antique textiles and limestone walkways across Île Saint-Louis, where personal archives outlive generations. Every worn threshold holds the quiet arithmetic of returning footsteps.'],
  },
];

export const INITIAL_FOLIOS: FolioCollection[] = [
  { id: 'folio-copenhagen', name: 'Copenhagen Notebooks', description: 'Nordic design, solitary harbors, winter light.', essayCount: 6, updatedLabel: 'Updated 2d ago', icon: 'folder_special', accent: 'primary' },
  { id: 'folio-mediterranean', name: 'Mediterranean Epistles', description: 'Aegean salt, epistolary fragments, sunlit limestone.', essayCount: 4, updatedLabel: 'Updated May 10', icon: 'auto_stories', accent: 'secondary' },
  { id: 'folio-kyoto', name: 'Kyoto Fieldnotes', description: 'Shoji shadows, rain on cedar shingles, quiet tea rooms.', essayCount: 3, updatedLabel: 'Updated May 8', icon: 'book_2', accent: 'primary' },
];

export const INITIAL_STORIES: CuratedStory[] = [
  {
    id: 'story-solitude', title: 'The Architecture of Solitude: How Quiet Spaces Shape Prose', author: 'Clara Beauchamp',
    authorRole: 'Contributing Fellow', authorInitials: 'CB', category: 'Personal Essays', readTime: '8 Min Read', badge: 'Essay of the Day',
    excerpt: 'We do not write in a vacuum, but inside rooms whose silence carries its own peculiar weight. The pitch of a ceiling and the coldness of morning floorboards insinuate themselves into our syntax long before we pick up the pen.',
    fullText: [
      'We do not write in a vacuum, but inside rooms whose silence carries its own peculiar weight. The pitch of a ceiling and the coldness of morning floorboards insinuate themselves into our syntax long before we pick up the pen.',
      'In the north wing of an old coastal house, morning arrives sideways through tall arched panes. Dust motes turn slowly in the amber shaft, reminding the writer that stillness is never empty—it is populated by slow attention.',
      'When Gaston Bachelard wrote of intimate immensity, he understood that a walnut desk placed three paces from a window is not merely furniture; it is an instrument for measuring inner weather.',
    ],
    image: IMAGES.solitudeLibrary, bookmarked: false, isFeatured: true, highlightsCount: 312,
  },
  {
    id: 'story-didion', title: 'On Joan Didion’s Sentence Cadence', author: 'Marcus Vance', authorRole: 'The Modern Essay', authorInitials: 'MV',
    category: 'The Craft of Writing', readTime: '5 min read',
    excerpt: 'How parataxis, repeated proper nouns, and deliberate pauses create an unmistakable rhythm of detached clarity.',
    fullText: [
      'Notice how Didion refuses the easy bridge of subordinating conjunctions. Two clauses stand side by side like stones on a dry wall, leaving the reader to feel the gravity between them.',
      'Her notebooks were never depositories of finished wisdom; they were instruments for keeping faith with the physical detail before memory softened it into sentiment.',
    ],
    image: IMAGES.botanicalStillLife, bookmarked: true, highlightsCount: 194,
  },
  {
    id: 'story-anthropocene', title: 'Poetry in the Anthropocene', author: 'Yuna Lin', authorRole: 'Translated from Mandarin', authorInitials: 'YL',
    category: 'Poetry & Prose', readTime: '4 min read',
    excerpt: 'Pressed botanicals, shifting frost lines, and how contemporary lyric verse names what is quietly disappearing.',
    fullText: [
      'To press a fern between cotton-rag pages is to acknowledge both preservation and fragility. Contemporary ecological verse borrows this patience: it observes without spectacle.',
      'In the margins of her field notebook, Lin records dates of first bloom beside fragments of classical Tang prosody, letting centuries converse across a single leaf.',
    ],
    image: IMAGES.onboardingDesk, bookmarked: false, highlightsCount: 128,
  },
  {
    id: 'story-notebooks', title: 'Why We Return to Hand-Bound Notebooks in a Digital Century', author: 'Arthur Pendelton',
    authorRole: 'Book Arts Historian', authorInitials: 'AP', category: 'Cultural Critique', readTime: '6 min read',
    excerpt: 'The visceral resistance of cotton-rag paper offers a sanctuary against algorithmic anxiety and transient thought.',
    fullText: [
      'Every stroke of fountain-pen nib against linen tooth slows the hand down to the speed of genuine reflection. Unlike an infinite scroll, a sewn signature of sixteen pages imposes humane boundaries.',
      'When ink dries into sepia, the page remembers hesitation—the tiny pause where the nib rested while the mind searched for the truest verb.',
    ],
    image: IMAGES.botanicalStillLife, bookmarked: false, highlightsCount: 240,
  },
  {
    id: 'story-scent', title: 'The Language of Scent: Writing What Cannot Be Photographed', author: 'Camille Moreau', authorRole: 'Staff Pick',
    authorInitials: 'CM', category: 'Personal Essays', readTime: '10 min read', badge: 'Staff Pick',
    excerpt: 'Olfactory metaphors resist digital reproduction, creating an intimate communion between prose and olfactory memory.',
    fullText: [
      'A photograph can archive the amber glass flask, the dried lavender stem, and the slant of late afternoon sun, yet it remains powerless before the aroma of crushed bergamot and damp wool.',
      'Only prose—patient, associative, rooted in the body—can summon a vanished autumn afternoon by naming the resin on a pine door.',
    ],
    image: IMAGES.onboardingDesk, bookmarked: false, highlightsCount: 165,
  },
  {
    id: 'story-trieste', title: 'A Winter in Trieste: On James Joyce’s Coffee and Notebooks', author: 'Leo Sterling', authorRole: 'Literary Travelogue',
    authorInitials: 'LS', category: 'Literary Fiction', readTime: '7 min read',
    excerpt: 'Wandering the windblown Adriatic port where exile was transformed into the symphonic cadence of Dubliners.',
    fullText: [
      'When the Bora wind sweeps down from the limestone plateau into Piazza Unità, one understands why the cafes of Trieste became warm sanctuaries of ink and conversation.',
      'Over marble tables stained with espresso rings, exile ceases to be absence and becomes a sharper lens on home.',
    ],
    image: IMAGES.copenhagenDesk, bookmarked: false, highlightsCount: 148,
  },
];

export const MA_ANTHOLOGY_ESSAYS = [
  'I. Shoji Shadows & The Interval of Breath — Kenji Morita',
  'II. Typographic Silence on Cotton Rag — Elena Rostova',
  'III. The Unfinished Tea Bowl — Haruki Sato',
  'IV. Listening to Timber Settle at Dusk — Clara Beauchamp',
  'V. White Space as Narrative Gravity — Julian Vane',
  'VI. Marginalia on Returning Home — Mira Thorne',
];

export const INITIAL_AUTHORS: VoiceAuthor[] = [
  { id: 'auth-elena', name: 'Elena Rostova', username: 'elena_rostova', discipline: 'Narrative Non-Fiction', bio: "Author of 'The Cartography of Solitude'. Chronicler of northern coasts.", avatar: IMAGES.elenaPortrait, following: true },
  { id: 'auth-julian', name: 'Julian Vane', username: 'julian_vane', discipline: 'Aesthetics & Form', bio: 'Writing on quiet architecture, typography history, and tactile book arts.', avatar: IMAGES.copenhagenDesk, following: false },
  { id: 'auth-mira', name: 'Mira Thorne', username: 'mira_thorne', discipline: 'Lyric Poetry', bio: 'Prize-winning lyricist exploring translation, myth, and seasonal decay.', avatar: IMAGES.botanicalStillLife, following: false },
];

export const INITIAL_WRITEUPS: WriteUpPost[] = [
  {
    id: 'post-copenhagen-light',
    authorId: 'user-elena',
    authorName: 'Elena Rostova',
    authorUsername: 'elena_rostova',
    authorAvatar: IMAGES.elenaPortrait,
    authorRole: 'Essayist · Stockholm & Paris',
    title: 'How Winter Light Negotiates with Fog',
    content: 'In Copenhagen, light does not simply enter a room; it negotiates with the fog, filtering through leaded glass until every surface acquires a quiet, muted luminescence.\n\nI had come here to write about silence, but the apartment had its own vocabulary of creaks, copper pipes humming in the walls, and the distant cadence of bicycles parting the slush below.',
    category: 'Personal Essay',
    tags: ['copenhagen', 'architecture', 'morningpages'],
    image: IMAGES.copenhagenDesk,
    paperTheme: 'warm',
    readTime: '2 min read',
    createdAt: '2026-11-28T09:15:00.000Z',
    likes: ['auth-julian', 'auth-mira'],
    bookmarks: ['auth-julian'],
    comments: [
      {
        id: 'cmt-1',
        authorId: 'auth-julian',
        authorName: 'Julian Vane',
        authorUsername: 'julian_vane',
        authorAvatar: IMAGES.copenhagenDesk,
        text: 'That verb “negotiates” carries the whole Nordic winter in one stroke.',
        createdAt: '2026-11-28T10:02:00.000Z',
      },
    ],
  },
  {
    id: 'post-shoji-interval',
    authorId: 'auth-julian',
    authorName: 'Julian Vane',
    authorUsername: 'julian_vane',
    authorAvatar: IMAGES.copenhagenDesk,
    authorRole: 'Aesthetics & Form',
    title: 'Notes on Negative Space & Cedar',
    content: 'Ma is not the absence of ornament, nor merely an empty margin. It is the poised interval that allows a single cedar beam, a tea bowl, or an unadorned sentence to breathe.\n\nWhen we strip away hurried transitions in prose, the reader hears the resonance left behind in the quiet between clauses.',
    category: 'Cultural Critique',
    tags: ['ma', 'typography', 'minimalism'],
    image: IMAGES.japaneseMa,
    paperTheme: 'sepia',
    readTime: '2 min read',
    createdAt: '2026-11-27T17:40:00.000Z',
    likes: ['user-elena'],
    bookmarks: [],
    comments: [],
  },
  {
    id: 'post-autumn-sycamores',
    authorId: 'auth-mira',
    authorName: 'Mira Thorne',
    authorUsername: 'mira_thorne',
    authorAvatar: IMAGES.botanicalStillLife,
    authorRole: 'Lyric Poetry',
    title: 'Three Stanzas Before Rain',
    content: 'The afternoon light tilts across the floorboards,\nmeasuring what we kept and what we surrendered\nto the pale whisper of the turning sycamores.\n\nOutside, the stone basin collects a single leaf—\nas if autumn only signs its name in water.',
    category: 'Lyric Poetry',
    tags: ['verse', 'autumn', 'fieldnotes'],
    paperTheme: 'nocturne',
    readTime: '1 min read',
    createdAt: '2026-11-26T20:10:00.000Z',
    likes: ['user-elena', 'auth-julian'],
    bookmarks: ['user-elena'],
    comments: [
      {
        id: 'cmt-2',
        authorId: 'user-elena',
        authorName: 'Elena Rostova',
        authorUsername: 'elena_rostova',
        authorAvatar: IMAGES.elenaPortrait,
        text: '“Autumn only signs its name in water” — unforgettable closing line.',
        createdAt: '2026-11-26T21:05:00.000Z',
      },
    ],
  },
  {
    id: 'post-bergamot-memory',
    authorId: 'auth-clara',
    authorName: 'Clara Beauchamp',
    authorUsername: 'clara_beauchamp',
    authorAvatar: IMAGES.solitudeLibrary,
    authorRole: 'Contributing Fellow',
    title: 'What Cannot Be Photographed',
    content: 'A camera can archive the amber glass flask, the dried lavender stem, and the slant of late afternoon sun, yet it remains powerless before the aroma of crushed bergamot and damp wool.\n\nOnly prose—patient, associative, rooted in the body—can summon a vanished room by naming the resin on a pine door.',
    category: 'Personal Essay',
    tags: ['sensory', 'memory', 'craft'],
    image: IMAGES.botanicalStillLife,
    paperTheme: 'sage',
    readTime: '2 min read',
    createdAt: '2026-11-25T14:20:00.000Z',
    likes: ['auth-mira'],
    bookmarks: [],
    comments: [],
  },
];

export const INITIAL_DISCOVER_BOOKS: DiscoveredBook[] = [
  {
    id: 'book-poetics-of-space',
    title: 'The Poetics of Space',
    author: 'Gaston Bachelard',
    year: '1958',
    description: 'A classic phenomenological inquiry into how intimate spaces—attics, corners, drawers, and shells—shape human imagination and memory.',
    whyItFits: 'Resonates deeply with architectural poetics and contemplative personal essays.',
    subjects: ['Architecture', 'Phenomenology', 'Memory'],
    infoUrl: 'https://openlibrary.org/search?q=The+Poetics+of+Space',
    source: 'EliXR Literary Index',
  },
  {
    id: 'book-in-praise-of-shadows',
    title: 'In Praise of Shadows',
    author: 'Jun’ichirō Tanizaki',
    year: '1933',
    description: 'A luminous essay on Japanese aesthetics, exploring lacquerware, paper screens, candlelight, and the quiet beauty found in dimness.',
    whyItFits: 'Pairs naturally with negative space (Ma), tactile materials, and quiet observation.',
    subjects: ['Aesthetics', 'Japan', 'Essays'],
    infoUrl: 'https://openlibrary.org/search?q=In+Praise+of+Shadows',
    source: 'EliXR Literary Index',
  },
  {
    id: 'book-slouching-bethlehem',
    title: 'Slouching Towards Bethlehem',
    author: 'Joan Didion',
    year: '1968',
    description: 'Razor-sharp essays on 1960s California culture, personal notebook keeping, and the discipline of observing physical details.',
    whyItFits: 'Essential study in parataxis, sentence cadence, and clear-eyed literary journalism.',
    subjects: ['Essays', 'Literary Journalism', 'Craft'],
    infoUrl: 'https://openlibrary.org/search?q=Slouching+Towards+Bethlehem',
    source: 'EliXR Literary Index',
  },
  {
    id: 'book-invisible-cities',
    title: 'Invisible Cities',
    author: 'Italo Calvino',
    year: '1972',
    description: 'Marco Polo describes fifty-five imagined cities to Kublai Khan in crystalline prose poems about desire, signs, and memory.',
    whyItFits: 'Masterclass in lyrical brevity, poetic world-building, and imaginative restraint.',
    subjects: ['Literary Fiction', 'Poetics', 'Translation'],
    infoUrl: 'https://openlibrary.org/search?q=Invisible+Cities+Calvino',
    source: 'EliXR Literary Index',
  },
];

export const DEFAULT_MENTOR_ANALYSIS: MentorAnalysis = {
  resonanceLabel: 'High Resonance',
  voiceAssessment: 'Exceptional musicality in the tricolon phrasing (“creaks, copper pipes humming... cadence of bicycles”). The acoustic pacing pulls the reader inward with calm dignity.',
  targetPhrase: 'cutting through slush', suggestedPhrase: 'parting the slush',
  tuningRationale: 'grants tighter sensory resonance and tactile resistance against the bicycle tires.',
  sensoryTitle: 'Deepen Sensory Texture', sensorySubtitle: 'Tactile grounding in early morning',
  sensoryPrompt: 'The sound is vividly rendered. Would introducing the tactile chill of damp wool or the faint smell of cooling radiator iron heighten the solitude?',
  sensorySeeds: ['Cold enamel bath', 'Damp wool scarf', 'Linseed floorwax'],
  metaphorTitle: 'Unpack the Metaphor of ‘Silence’', metaphorSubtitle: 'Thematic tension in Chapter IV',
  metaphorQuestion: 'Silence is framed as an expectation broken by mechanical life. Is the silence you seek an escape, or an honest confrontation?',
  marginaliaPrompts: [
    { prompt: 'What object did you deliberately leave behind when you packed the brown leather suitcase?', effect: 'Ignites concrete regret' },
    { prompt: 'Introduce an unresolved, spoken question from a stranger at the bakery counter.', effect: 'Breaks the internal monologue' },
  ],
};
