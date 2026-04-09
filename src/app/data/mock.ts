// ─── Show Mode Flag ────────────────────────────────────────────────────────────
// Set to true for GBC YES Show 2026, false for city mode.
export const SHOW_MODE = true;

export interface Category {
  id: string;
  label: string;
  emoji: string;
  color: string;
  gradient: [string, string];
  description: string;
}

export interface Event {
  id: string;
  categoryId: string;
  title: string;
  venue: string;
  neighborhood: string;
  time: string;
  date: string;
  price: string;
  attendees: number;
  description: string;
  image: string;
  lat: number;
  lng: number;
  tags: string[];
}

// ─── GBC Show Mode Types ──────────────────────────────────────────────────────

export interface GBCTeamMember {
  name: string;
  role: string;
  avatar: string;
}

export interface GBCProgram {
  id: string;
  label: string;
  department: string;
  emoji: string;
  color: string;
  gradient: [string, string];
  description: string;
}

export interface GBCProject {
  id: string;
  programId: string;
  projectTitle: string;
  teamMembers: GBCTeamMember[];
  boothNumber: string;
  description: string;
  coverImage: string;
  tags: string[];
  qrCode: string; // QR payload string matched on scan
}

// ─── GBC Data ─────────────────────────────────────────────────────────────────

export const gbcPrograms: GBCProgram[] = [
  {
    id: 'graphic-design',
    label: 'Graphic Design',
    department: 'Design Arts',
    emoji: '✦',
    color: '#FF6B35',
    gradient: ['#FF6B35', '#FF4D4D'],
    description: 'Visual communication, typography, brand systems',
  },
  {
    id: 'interaction-design',
    label: 'Interaction Design',
    department: 'Design Arts',
    emoji: '◎',
    color: '#00D4FF',
    gradient: ['#00D4FF', '#0099CC'],
    description: 'UX, digital interfaces, and product thinking',
  },
  {
    id: 'motion-graphics',
    label: 'Motion Graphics',
    department: 'Design Arts',
    emoji: '▶',
    color: '#BB86FC',
    gradient: ['#BB86FC', '#7B2FBE'],
    description: 'Animation, title sequences, and visual effects',
  },
  {
    id: 'industrial-design',
    label: 'Industrial Design',
    department: 'Design Arts',
    emoji: '◈',
    color: '#00FF88',
    gradient: ['#00FF88', '#00CC66'],
    description: 'Physical products, ergonomics, and materials',
  },
  {
    id: 'photography',
    label: 'Photography',
    department: 'Media Arts',
    emoji: '◉',
    color: '#FFB347',
    gradient: ['#FFB347', '#FF8C00'],
    description: 'Documentary, editorial, and fine art photography',
  },
  {
    id: 'illustration',
    label: 'Illustration',
    department: 'Design Arts',
    emoji: '◆',
    color: '#FF006E',
    gradient: ['#FF006E', '#E91E63'],
    description: 'Narrative illustration, editorial, and character design',
  },
  {
    id: 'advertising',
    label: 'Advertising',
    department: 'Media Arts',
    emoji: '◬',
    color: '#A8FF3E',
    gradient: ['#A8FF3E', '#84CC16'],
    description: 'Campaign strategy, copywriting, and creative direction',
  },
  {
    id: 'brand-strategy',
    label: 'Brand Strategy',
    department: 'Business Design',
    emoji: '⬡',
    color: '#C3A6FF',
    gradient: ['#C3A6FF', '#7B2FBE'],
    description: 'Brand identity, positioning, and experience design',
  },
];

// Avatar pools
const A1 = 'https://images.unsplash.com/photo-1680288608489-768f453b8bd4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A2 = 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A3 = 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A4 = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A5 = 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A6 = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A7 = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';
const A8 = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=80';

// Cover image pools
const GD_IMG = 'https://images.unsplash.com/photo-1561070791-2526d30994b5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const IXD_IMG = 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const MOTION_IMG = 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const INDUSTRIAL_IMG = 'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const PHOTO_IMG = 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const ILLUS_IMG = 'https://images.unsplash.com/photo-1515378960530-7c0da6231fb1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const AD_IMG = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const BRAND_IMG = 'https://images.unsplash.com/photo-1558655146-364adaf1fcc9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';

export const gbcProjects: GBCProject[] = [
  // ── Graphic Design ────────────────────────────────────────────────────────
  {
    id: 'gd-01',
    programId: 'graphic-design',
    projectTitle: 'Pulse',
    boothNumber: 'G-01',
    qrCode: 'SPECUFLUX-BOOTH-GD-01',
    coverImage: GD_IMG,
    description:
      'A typographic identity system exploring rhythm and tension in editorial design. Pulse challenges legibility conventions to create visceral reading experiences that reflect the heartbeat of contemporary culture.',
    tags: ['typography', 'editorial', 'identity'],
    teamMembers: [
      { name: 'Jordan Kim', role: 'Lead Designer', avatar: A1 },
      { name: 'Priya Nair', role: 'Art Direction', avatar: A2 },
      { name: 'Luca Ferri', role: 'Production', avatar: A3 },
    ],
  },
  {
    id: 'gd-02',
    programId: 'graphic-design',
    projectTitle: 'Folds',
    boothNumber: 'G-02',
    qrCode: 'SPECUFLUX-BOOTH-GD-02',
    coverImage: GD_IMG,
    description:
      'A modular wayfinding system built around origami geometry. Folds translates physical paper-folding logic into a scalable signage language for public transit environments.',
    tags: ['wayfinding', 'systems', 'signage'],
    teamMembers: [
      { name: 'Mara Santos', role: 'Systems Designer', avatar: A7 },
      { name: 'Owen Blake', role: 'Illustration', avatar: A4 },
    ],
  },
  {
    id: 'gd-03',
    programId: 'graphic-design',
    projectTitle: 'Meridian',
    boothNumber: 'G-03',
    qrCode: 'SPECUFLUX-BOOTH-GD-03',
    coverImage: GD_IMG,
    description:
      'Brand identity for an imagined global cultural journal. Meridian synthesizes influences from Arabic calligraphy, Swiss grid systems, and West African textile patterns into a unified visual language.',
    tags: ['branding', 'global', 'print'],
    teamMembers: [
      { name: 'Aisha Mohammed', role: 'Brand Lead', avatar: A8 },
      { name: 'Felix Dupont', role: 'Typography', avatar: A6 },
      { name: 'Jess Tanaka', role: 'Print Production', avatar: A5 },
    ],
  },

  // ── Interaction Design ────────────────────────────────────────────────────
  {
    id: 'ixd-01',
    programId: 'interaction-design',
    projectTitle: 'Umbra',
    boothNumber: 'I-01',
    qrCode: 'SPECUFLUX-BOOTH-IXD-01',
    coverImage: IXD_IMG,
    description:
      'A privacy-first social app that inverts the attention economy. Umbra gives users granular control over their digital shadow — what is visible, when, and to whom — through a calm, gesture-based interface.',
    tags: ['privacy', 'social', 'mobile'],
    teamMembers: [
      { name: 'Nadia Park', role: 'UX Lead', avatar: A3 },
      { name: 'Cian Murphy', role: 'Prototyping', avatar: A4 },
      { name: 'Sofia Reyes', role: 'Research', avatar: A2 },
    ],
  },
  {
    id: 'ixd-02',
    programId: 'interaction-design',
    projectTitle: 'Groundwork',
    boothNumber: 'I-02',
    qrCode: 'SPECUFLUX-BOOTH-IXD-02',
    coverImage: IXD_IMG,
    description:
      'A civic engagement platform designed for urban planning consultations. Groundwork replaces PDF reports and town halls with participatory mapping tools accessible to non-technical residents.',
    tags: ['civic-tech', 'mapping', 'web'],
    teamMembers: [
      { name: 'Rohan Mehta', role: 'Product Design', avatar: A6 },
      { name: 'Yuna Lee', role: 'Visual Design', avatar: A7 },
    ],
  },
  {
    id: 'ixd-03',
    programId: 'interaction-design',
    projectTitle: 'Tempo',
    boothNumber: 'I-03',
    qrCode: 'SPECUFLUX-BOOTH-IXD-03',
    coverImage: IXD_IMG,
    description:
      'A music practice companion that adapts to a learner\'s emotional state using biometric feedback. Tempo adjusts session intensity, content, and pacing in real time to match how the user is actually feeling.',
    tags: ['health-tech', 'music', 'adaptive'],
    teamMembers: [
      { name: 'Elena Russo', role: 'Interaction Design', avatar: A8 },
      { name: 'Sam Osei', role: 'Engineering', avatar: A1 },
      { name: 'Dani Cruz', role: 'Sound Design', avatar: A5 },
    ],
  },

  // ── Motion Graphics ───────────────────────────────────────────────────────
  {
    id: 'mg-01',
    programId: 'motion-graphics',
    projectTitle: 'Liminal',
    boothNumber: 'M-01',
    qrCode: 'SPECUFLUX-BOOTH-MG-01',
    coverImage: MOTION_IMG,
    description:
      'A three-minute animated short exploring the psychological space between waking and sleep. Liminal uses generative particle systems and field-recorded audio to render shifting states of consciousness.',
    tags: ['animation', 'generative', 'experimental'],
    teamMembers: [
      { name: 'Kai Watanabe', role: 'Director', avatar: A2 },
      { name: 'Ines Bosch', role: 'Animation', avatar: A3 },
    ],
  },
  {
    id: 'mg-02',
    programId: 'motion-graphics',
    projectTitle: 'Signal',
    boothNumber: 'M-02',
    qrCode: 'SPECUFLUX-BOOTH-MG-02',
    coverImage: MOTION_IMG,
    description:
      'A broadcast design package for a fictional climate emergency news network. Signal uses kinetic typography and chromatic data visualization to communicate urgency without resorting to catastrophism.',
    tags: ['broadcast', 'data-viz', 'typography'],
    teamMembers: [
      { name: 'Marco Alves', role: 'Motion Lead', avatar: A6 },
      { name: 'Zara Ahmed', role: 'Typography', avatar: A7 },
      { name: 'Tom Halley', role: '3D Animation', avatar: A4 },
    ],
  },
  {
    id: 'mg-03',
    programId: 'motion-graphics',
    projectTitle: 'Vessel',
    boothNumber: 'M-03',
    qrCode: 'SPECUFLUX-BOOTH-MG-03',
    coverImage: MOTION_IMG,
    description:
      'Interactive projection mapping installation that responds to visitor movement. Vessel uses real-time depth camera data to deform and redirect flowing particle streams across a sculptural surface.',
    tags: ['installation', 'real-time', 'projection'],
    teamMembers: [
      { name: 'Petra Koch', role: 'Creative Direction', avatar: A8 },
      { name: 'Andre Lima', role: 'Technical Artist', avatar: A1 },
    ],
  },

  // ── Industrial Design ─────────────────────────────────────────────────────
  {
    id: 'id-01',
    programId: 'industrial-design',
    projectTitle: 'Threshold',
    boothNumber: 'N-01',
    qrCode: 'SPECUFLUX-BOOTH-ID-01',
    coverImage: INDUSTRIAL_IMG,
    description:
      'A modular mobility aid designed with and for people with degenerative joint conditions. Threshold rethinks the walker as a lifestyle object — reconfigurable, sustainably manufactured, and emotionally dignified.',
    tags: ['accessibility', 'healthcare', 'materials'],
    teamMembers: [
      { name: 'Amara Diallo', role: 'Industrial Designer', avatar: A5 },
      { name: 'Finn Larsen', role: 'Ergonomics', avatar: A4 },
      { name: 'Maya Sundaram', role: 'User Research', avatar: A2 },
    ],
  },
  {
    id: 'id-02',
    programId: 'industrial-design',
    projectTitle: 'Clay',
    boothNumber: 'N-02',
    qrCode: 'SPECUFLUX-BOOTH-ID-02',
    coverImage: INDUSTRIAL_IMG,
    description:
      'A children\'s construction toy set made entirely from compressed local clay. Clay explores indigenous material knowledge and hand-skill development as alternatives to plastic learning systems.',
    tags: ['toys', 'sustainable', 'materials'],
    teamMembers: [
      { name: 'Rosa Jimenez', role: 'Product Design', avatar: A3 },
      { name: 'Bayo Adeola', role: 'Material Research', avatar: A6 },
    ],
  },

  // ── Photography ───────────────────────────────────────────────────────────
  {
    id: 'ph-01',
    programId: 'photography',
    projectTitle: 'Negative Space',
    boothNumber: 'P-01',
    qrCode: 'SPECUFLUX-BOOTH-PH-01',
    coverImage: PHOTO_IMG,
    description:
      'A documentary series on the unofficial economies that sustain underground creative communities in Toronto — repair shops, informal rehearsal spaces, and after-hours studios that exist in the city\'s margins.',
    tags: ['documentary', 'urban', 'community'],
    teamMembers: [
      { name: 'Lena Hoffmann', role: 'Photographer', avatar: A7 },
    ],
  },
  {
    id: 'ph-02',
    programId: 'photography',
    projectTitle: 'Golden Hour',
    boothNumber: 'P-02',
    qrCode: 'SPECUFLUX-BOOTH-PH-02',
    coverImage: PHOTO_IMG,
    description:
      'A conceptual portrait series examining aging and identity through colour temperature. Each sitting uses a single continuous exposure as natural light shifts from warm afternoon to cool dusk.',
    tags: ['portrait', 'conceptual', 'aging'],
    teamMembers: [
      { name: 'Jasper Wong', role: 'Lead Photographer', avatar: A1 },
      { name: 'Camille Lebrun', role: 'Styling', avatar: A8 },
    ],
  },

  // ── Illustration ──────────────────────────────────────────────────────────
  {
    id: 'il-01',
    programId: 'illustration',
    projectTitle: 'Threads',
    boothNumber: 'L-01',
    qrCode: 'SPECUFLUX-BOOTH-IL-01',
    coverImage: ILLUS_IMG,
    description:
      'A graphic novel exploring intergenerational memory in a diasporic South Asian family. Threads weaves together perspectives across four decades using distinct visual registers — sketchy childhood vs precise adulthood.',
    tags: ['narrative', 'graphic-novel', 'diaspora'],
    teamMembers: [
      { name: 'Preethi Iyer', role: 'Writer & Illustrator', avatar: A4 },
      { name: 'Nathan Gross', role: 'Colour & Lettering', avatar: A5 },
    ],
  },
  {
    id: 'il-02',
    programId: 'illustration',
    projectTitle: 'Bestiary',
    boothNumber: 'L-02',
    qrCode: 'SPECUFLUX-BOOTH-IL-02',
    coverImage: ILLUS_IMG,
    description:
      'A contemporary illustrated bestiary of endangered species, combining scientific accuracy with surrealist visual narratives. Each creature is rendered in a style borrowed from the extinct culture most connected to it.',
    tags: ['natural-history', 'surrealism', 'ecology'],
    teamMembers: [
      { name: 'Solange Petit', role: 'Illustrator', avatar: A3 },
    ],
  },

  // ── Advertising ───────────────────────────────────────────────────────────
  {
    id: 'ad-01',
    programId: 'advertising',
    projectTitle: 'Counterweight',
    boothNumber: 'A-01',
    qrCode: 'SPECUFLUX-BOOTH-AD-01',
    coverImage: AD_IMG,
    description:
      'An integrated campaign for a speculative mental health platform targeting young men. Counterweight abandons soft-focus wellness clichés in favour of direct, uncomfortable honesty and community-sourced creative.',
    tags: ['campaign', 'social-impact', 'mental-health'],
    teamMembers: [
      { name: 'Dev Sharma', role: 'Creative Director', avatar: A2 },
      { name: 'Lola Obi', role: 'Copywriter', avatar: A7 },
      { name: 'Ethan Roy', role: 'Art Direction', avatar: A6 },
    ],
  },
  {
    id: 'ad-02',
    programId: 'advertising',
    projectTitle: 'Frequency',
    boothNumber: 'A-02',
    qrCode: 'SPECUFLUX-BOOTH-AD-02',
    coverImage: AD_IMG,
    description:
      'A radio and podcast revival campaign built for Gen Z audiences who have never listened to live radio. Frequency reimagines the medium through parasocial intimacy, ASMR production, and algorithm-resistant scheduling.',
    tags: ['audio', 'gen-z', 'media'],
    teamMembers: [
      { name: 'Chiara Greco', role: 'Strategy', avatar: A8 },
      { name: 'Tobias Weiss', role: 'Creative', avatar: A4 },
    ],
  },

  // ── Brand Strategy ────────────────────────────────────────────────────────
  {
    id: 'bs-01',
    programId: 'brand-strategy',
    projectTitle: 'Common Ground',
    boothNumber: 'B-01',
    qrCode: 'SPECUFLUX-BOOTH-BS-01',
    coverImage: BRAND_IMG,
    description:
      'A community land trust brand built to make complex ownership models legible and desirable to first-time buyers in gentrifying neighbourhoods. Common Ground uses neighbourhood-specific visual dialects to feel local everywhere.',
    tags: ['housing', 'community', 'social-enterprise'],
    teamMembers: [
      { name: 'Kwame Adu', role: 'Brand Strategist', avatar: A1 },
      { name: 'Isabella Chen', role: 'Naming & Voice', avatar: A5 },
      { name: 'Rafa Silva', role: 'Visual Identity', avatar: A3 },
    ],
  },
  {
    id: 'bs-02',
    programId: 'brand-strategy',
    projectTitle: 'Epoch',
    boothNumber: 'B-02',
    qrCode: 'SPECUFLUX-BOOTH-BS-02',
    coverImage: BRAND_IMG,
    description:
      'A heritage brand rebrand strategy for a 90-year-old Canadian outdoor equipment company facing market irrelevance. Epoch honours the brand\'s archival legacy while building a values-forward positioning for a climate-anxious generation.',
    tags: ['heritage', 'rebrand', 'sustainability'],
    teamMembers: [
      { name: 'Steph Bouchard', role: 'Lead Strategist', avatar: A7 },
      { name: 'Omar Hassan', role: 'Research', avatar: A6 },
    ],
  },
];

// ─── GBC Helpers ─────────────────────────────────────────────────────────────

export const getProjectsByProgram = (programId: string): GBCProject[] =>
  gbcProjects.filter((p) => p.programId === programId);

export const getProgramById = (id: string): GBCProgram | undefined =>
  gbcPrograms.find((p) => p.id === id);

export const getProjectById = (id: string): GBCProject | undefined =>
  gbcProjects.find((p) => p.id === id);

export const getProjectByQR = (qrCode: string): GBCProject | undefined =>
  gbcProjects.find((p) => p.qrCode === qrCode);

// ─── City Mode (unchanged) ────────────────────────────────────────────────────

export const categories: Category[] = [
  {
    id: 'comedy',
    label: 'Comedy',
    emoji: '😂',
    color: '#FF6B35',
    gradient: ['#FF6B35', '#FF4D4D'],
    description: 'Stand-up, improv, and laugh-out-loud nights',
  },
  {
    id: 'music',
    label: 'Music',
    emoji: '🎵',
    color: '#00D4FF',
    gradient: ['#00D4FF', '#0099CC'],
    description: 'Live gigs, concerts, and underground shows',
  },
  {
    id: 'sports',
    label: 'Sports',
    emoji: '⚡',
    color: '#00FF88',
    gradient: ['#00FF88', '#00CC66'],
    description: 'Games, matches, and sports watch parties',
  },
  {
    id: 'art',
    label: 'Art',
    emoji: '🎨',
    color: '#BB86FC',
    gradient: ['#BB86FC', '#9B59B6'],
    description: 'Galleries, installations, and creative openings',
  },
  {
    id: 'food',
    label: 'Food',
    emoji: '🍜',
    color: '#FFB347',
    gradient: ['#FFB347', '#FF8C00'],
    description: 'Pop-ups, food festivals, and tastings',
  },
  {
    id: 'night',
    label: 'Nightlife',
    emoji: '🌙',
    color: '#C3A6FF',
    gradient: ['#C3A6FF', '#7B2FBE'],
    description: 'Clubs, bars, raves, and after-hours',
  },
  {
    id: 'fitness',
    label: 'Fitness',
    emoji: '💪',
    color: '#A8FF3E',
    gradient: ['#A8FF3E', '#84CC16'],
    description: 'Group workouts, classes, and outdoor runs',
  },
  {
    id: 'tech',
    label: 'Tech',
    emoji: '⚡',
    color: '#00FFF0',
    gradient: ['#00FFF0', '#00BCD4'],
    description: 'Hackathons, meetups, and product launches',
  },
  {
    id: 'fashion',
    label: 'Fashion',
    emoji: '👗',
    color: '#FF006E',
    gradient: ['#FF006E', '#E91E63'],
    description: 'Shows, pop-ups, and brand launches',
  },
  {
    id: 'gaming',
    label: 'Gaming',
    emoji: '🎮',
    color: '#7C3AED',
    gradient: ['#A78BFA', '#7C3AED'],
    description: 'Esports, tournaments, and LAN parties',
  },
];

const COMEDY_IMG = 'https://images.unsplash.com/photo-1641903806973-17eaf2d2634f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const MUSIC_IMG = 'https://images.unsplash.com/photo-1696136543834-8e0e90cea1ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const SPORTS_IMG = 'https://images.unsplash.com/photo-1770698693897-ee89c1f7aea2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const ART_IMG = 'https://images.unsplash.com/photo-1596649300028-340ad0ec6146?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const ROOFTOP_IMG = 'https://images.unsplash.com/photo-1617354839314-9476d4ca8a3d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const NIGHT_IMG = 'https://images.unsplash.com/photo-1550218585-5a4e6bc59ebb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const FOOD_IMG = 'https://images.unsplash.com/photo-1771980589836-a18bec351059?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const FITNESS_IMG = 'https://images.unsplash.com/photo-1758274535230-3641d0632878?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const TECH_IMG = 'https://images.unsplash.com/photo-1762158008280-3dcb1d1cbd99?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const FASHION_IMG = 'https://images.unsplash.com/photo-1762430815620-fcca603c240c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';
const GAMING_IMG = 'https://images.unsplash.com/photo-1758179762049-615d9aac58ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800';

export const events: Event[] = [
  // Comedy
  {
    id: 'c1', categoryId: 'comedy', title: 'Open Mic Night', venue: 'The Improv', neighborhood: 'Hollywood',
    time: '9 PM', date: 'Tonight', price: '$12', attendees: 234, image: COMEDY_IMG,
    lat: 34.0922, lng: -118.3237, tags: ['standup', 'improv', '18+'],
    description: `LA's most electric open mic. New faces, wild sets, and the occasional genius. First drink on the house.`,
  },
  {
    id: 'c2', categoryId: 'comedy', title: 'Late Night Laughs', venue: 'Laugh Factory', neighborhood: 'Sunset Strip',
    time: '11 PM', date: 'Tonight', price: '$18', attendees: 189, image: NIGHT_IMG,
    lat: 34.0969, lng: -118.3459, tags: ['standup', 'late-night', '21+'],
    description: `The strip's most legendary comedy club goes late. Surprise guests every weekend.`,
  },
  {
    id: 'c3', categoryId: 'comedy', title: 'Sketch Showcase', venue: 'UCB Theatre', neighborhood: 'Los Feliz',
    time: '7 PM', date: 'Fri Mar 27', price: 'Free', attendees: 312, image: COMEDY_IMG,
    lat: 34.0780, lng: -118.2934, tags: ['sketch', 'improv', 'all-ages'],
    description: `UCB's best ensembles perform original sketch sets. Absolutely wild, completely free.`,
  },
  {
    id: 'c4', categoryId: 'comedy', title: 'Roast Battle', venue: 'Dynasty Typewriter', neighborhood: 'Koreatown',
    time: '8:30 PM', date: 'Sat Mar 28', price: '$20', attendees: 156, image: ROOFTOP_IMG,
    lat: 34.0617, lng: -118.3002, tags: ['roast', '21+', 'interactive'],
    description: `Gladiatorial comedy. Two comics. One winner. You decide. Come prepared to get got.`,
  },
  {
    id: 'c5', categoryId: 'comedy', title: 'Queer Comedy Hour', venue: 'The Chapel', neighborhood: 'Silver Lake',
    time: '8 PM', date: 'Sun Mar 29', price: '$15', attendees: 278, image: COMEDY_IMG,
    lat: 34.0862, lng: -118.2697, tags: ['queer', 'standup', 'inclusive'],
    description: `A celebration of queer voices in comedy.`,
  },
  {
    id: 'c6', categoryId: 'comedy', title: 'Midnight Roast', venue: 'Flappers Comedy Club', neighborhood: 'Burbank',
    time: '11:30 PM', date: 'Tonight', price: '$22', attendees: 198, image: NIGHT_IMG,
    lat: 34.1809, lng: -118.3090, tags: ['roast', 'late-night', '21+'],
    description: `The rawest roast in the valley. Nothing is off limits. Drinks mandatory.`,
  },
  // Music
  {
    id: 'm1', categoryId: 'music', title: 'Underground Rave', venue: 'Resident', neighborhood: 'Downtown',
    time: '10 PM', date: 'Tonight', price: '$25', attendees: 512, image: MUSIC_IMG,
    lat: 34.0407, lng: -118.2468, tags: ['techno', 'rave', '21+'],
    description: `Downtown's premier underground venue.`,
  },
  {
    id: 'm2', categoryId: 'music', title: 'Jazz After Dark', venue: 'Blue Whale', neighborhood: 'Little Tokyo',
    time: '9 PM', date: 'Tonight', price: '$20', attendees: 145, image: NIGHT_IMG,
    lat: 34.0484, lng: -118.2428, tags: ['jazz', 'live', 'intimate'],
    description: `LA's most intimate jazz room.`,
  },
  {
    id: 'm3', categoryId: 'music', title: 'Indie Showcase', venue: 'The Echo', neighborhood: 'Echo Park',
    time: '8 PM', date: 'Fri Mar 28', price: '$15', attendees: 387, image: MUSIC_IMG,
    lat: 34.0780, lng: -118.2567, tags: ['indie', 'rock', 'local'],
    description: `Three bands. One night. Echo Park's most beloved venue.`,
  },
  // Sports
  {
    id: 's1', categoryId: 'sports', title: 'Lakers vs Warriors', venue: 'Crypto.com Arena', neighborhood: 'Downtown',
    time: '7:30 PM', date: 'Tonight', price: '$89', attendees: 18997, image: SPORTS_IMG,
    lat: 34.0430, lng: -118.2673, tags: ['nba', 'basketball', 'all-ages'],
    description: `Rivals collide. Stakes are high, energy is higher.`,
  },
  // Art
  {
    id: 'a1', categoryId: 'art', title: 'LACMA Night', venue: 'LACMA', neighborhood: 'Mid-Wilshire',
    time: '6 PM', date: 'Fri Mar 27', price: '$25', attendees: 1200, image: ART_IMG,
    lat: 34.0639, lng: -118.3592, tags: ['museum', 'art', 'all-ages'],
    description: `Extended evening hours at the finest art museum on the West Coast.`,
  },
  {
    id: 'a2', categoryId: 'art', title: 'Street Art Tour', venue: 'Arts District', neighborhood: 'Arts District',
    time: '4 PM', date: 'Sat Mar 28', price: '$20', attendees: 67, image: ART_IMG,
    lat: 34.0407, lng: -118.2325, tags: ['street-art', 'tour', 'walking'],
    description: `Two-hour guided tour through LA's open-air gallery.`,
  },
  // Food
  {
    id: 'f1', categoryId: 'food', title: 'Night Market', venue: 'Grand Park', neighborhood: 'Downtown',
    time: '5 PM', date: 'Tonight', price: 'Free entry', attendees: 3400, image: FOOD_IMG,
    lat: 34.0553, lng: -118.2468, tags: ['market', 'street-food', 'all-ages'],
    description: `50+ vendors. Every cuisine, every vibe.`,
  },
  // Nightlife
  {
    id: 'n1', categoryId: 'night', title: 'Club Tonic Presents', venue: 'Academy LA', neighborhood: 'Hollywood',
    time: '10 PM', date: 'Tonight', price: '$30', attendees: 1200, image: NIGHT_IMG,
    lat: 34.0922, lng: -118.3237, tags: ['club', 'house', '21+'],
    description: `Three rooms. Ten DJs. One legendary night.`,
  },
  // Fitness
  {
    id: 'fit1', categoryId: 'fitness', title: 'Sunrise Flow Yoga', venue: 'Runyon Canyon', neighborhood: 'Hollywood Hills',
    time: '6:30 AM', date: 'Tomorrow', price: 'Free', attendees: 145, image: FITNESS_IMG,
    lat: 34.1123, lng: -118.3401, tags: ['yoga', 'outdoor', 'all-levels'],
    description: `City views and mountain air.`,
  },
  // Tech
  {
    id: 't1', categoryId: 'tech', title: 'LA Tech Week', venue: 'Hammer Museum', neighborhood: 'Westwood',
    time: '6 PM', date: 'Tonight', price: 'Free', attendees: 890, image: TECH_IMG,
    lat: 34.0591, lng: -118.4438, tags: ['startup', 'networking', 'all-ages'],
    description: `The biggest gathering of LA's tech community.`,
  },
  // Fashion
  {
    id: 'fa1', categoryId: 'fashion', title: 'LA Fashion Week', venue: 'Petersen Museum', neighborhood: 'Mid-Wilshire',
    time: '7 PM', date: 'Tonight', price: '$75', attendees: 1500, image: FASHION_IMG,
    lat: 34.0615, lng: -118.3612, tags: ['runway', 'designer', '18+'],
    description: `Six designers. One iconic venue.`,
  },
  // Gaming
  {
    id: 'g1', categoryId: 'gaming', title: 'Valorant Tournament', venue: 'HyperX Esports Arena', neighborhood: 'Burbank',
    time: '3 PM', date: 'Sat Mar 28', price: '$15', attendees: 780, image: GAMING_IMG,
    lat: 34.1866, lng: -118.3085, tags: ['esports', 'competitive', '16+'],
    description: `$10K prize pool. Top teams from across the region.`,
  },
];

export const getEventsByCategory = (categoryId: string) =>
  events.filter((e) => e.categoryId === categoryId);

export const getCategoryById = (id: string) =>
  categories.find((c) => c.id === id);