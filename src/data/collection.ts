export interface ArtworkPiece {
  id: string;
  index: number;
  title: string;
  displayTitle: string;
  medium: string;
  size: string;
  wing: 'wing1' | 'centerpiece' | 'wing2';
  wingLabel: string;
  concept: string;
  poem: string[];
  /** Primary image(s) inside /assets/artworks/ */
  images: {
    src: string;
    label?: string;
    aspect: number; // width / height
    scaleHeight: number; // 3D physical height in meters
  }[];
  /** Placement in 3D museum coordinates */
  placement: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    /** Ideal viewing camera coordinates */
    viewX: number;
    viewZ: number;
    lookOffsetY?: number;
  };
  frameStyle: 'walnut-gold' | 'ebony-silver' | 'heritage-gold';
}

export interface TourStop {
  id: string;
  kind: 'atrium' | 'artwork' | 'sanctuary';
  label: string;
  sublabel: string;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  artworkId?: string;
}

export const ARTIST_INFO = {
  name: 'Jyoti Garg',
  tagline: 'Pencil Art | Charcoal Art | Acrylic on Canvas | Oil on Canvas',
  portrait: './assets/artist-portrait.jpg',
  qrCode: './assets/instagram-qr.png',
  email: 'jyotigarg64@gmail.com',
  instagramHandle: '@visualjourneywith_jyoti',
  instagramUrl: 'https://instagram.com/visualjourneywith_jyoti',
  signOff: 'Forever learning, forever creating.',
  statementParagraphs: [
    'I stand at the intersection of structural discipline and creative expression. An Agriculture Engineer by education and an artist by instinct, my work emerges from the dialogue between precision and intuition, logic and emotion.',
    'Art has always been a part of my life, though for many years it quietly coexisted with the responsibilities of home and family. Returning to it has felt less like a new beginning and more like rediscovering a long-awaited voice. What once served as a personal refuge has evolved into a purposeful practice.',
    'I work across pencil, charcoal, acrylic, and oil, each medium offering a unique way to explore form, texture, mood, and meaning. My engineering background continues to influence my approach, providing a foundation of structure upon which I build layers of creative expression.',
    'For me, the canvas is a space of exploration and growth—where observation becomes interpretation and experience transforms into art. I approach every work with curiosity, embracing both discovery and uncertainty as essential parts of the creative journey.',
  ],
};

export const ARTWORKS: ArtworkPiece[] = [
  {
    id: 'resilience-in-bloom',
    index: 1,
    title: 'Resilience in Bloom',
    displayTitle: 'Resilience in Bloom',
    medium: 'Acrylic on Canvas',
    size: '18" × 24"',
    wing: 'wing1',
    wingLabel: 'Wing I · Pigment & Awakening',
    concept:
      'The vibrant blossom stands as a testament to the strength found in delicacy and the persistence of life in even the most rugged of spaces.',
    poem: [
      'The rock is old, the bloom is new,',
      'Both holding firm, both pushing through.',
      'For beauty is not a fragile thing,',
      'It is the strength that learns to spring.',
    ],
    images: [
      {
        src: './assets/artworks/01-resilience-in-bloom.jpg',
        aspect: 387 / 505,
        scaleHeight: 1.52,
      },
    ],
    placement: {
      x: -5.08,
      y: 2.05,
      z: -6.0,
      rotY: Math.PI / 2,
      viewX: -2.4,
      viewZ: -6.0,
    },
    frameStyle: 'walnut-gold',
  },
  {
    id: 'unbound',
    index: 2,
    title: 'Unbound',
    displayTitle: 'Unbound',
    medium: 'Acrylic on Canvas',
    size: '24" × 24"',
    wing: 'wing1',
    wingLabel: 'Wing I · Pigment & Awakening',
    concept: "'Unbound' is about the soul breaking free from its own borders.",
    poem: [
      'No longer anchored to the heavy ground………',
      'In ribbons of light, her spirit is found.',
      'With eyes turned inward to a rhythm unknown……….',
      'she dances the path that is hers alone…………..',
    ],
    images: [
      {
        src: './assets/artworks/02-unbound.jpg',
        aspect: 966 / 1013,
        scaleHeight: 1.56,
      },
    ],
    placement: {
      x: 5.08,
      y: 2.05,
      z: -6.0,
      rotY: -Math.PI / 2,
      viewX: 2.4,
      viewZ: -6.0,
    },
    frameStyle: 'walnut-gold',
  },
  {
    id: 'blossoms-of-awakening',
    index: 3,
    title: 'Blossoms of Awakening',
    displayTitle: 'Blossoms of Awakening',
    medium: 'Acrylic on Canvas',
    size: '24" × 36"',
    wing: 'wing1',
    wingLabel: 'Wing I · Pigment & Awakening',
    concept:
      'The vibrant painting captures the profound essence of inner peace and spiritual connection amidst a gentle, flowing landscape.',
    poem: [
      'A gentle bow, a quiet grace,',
      'Reflected in this sacred space.',
      'The light in me, so calm and true,',
      'Awakens to the light in you.',
    ],
    images: [
      {
        src: './assets/artworks/03-blossoms-of-awakening.jpg',
        aspect: 613 / 912,
        scaleHeight: 1.82,
      },
    ],
    placement: {
      x: -5.08,
      y: 2.1,
      z: -13.0,
      rotY: Math.PI / 2,
      viewX: -2.2,
      viewZ: -13.0,
    },
    frameStyle: 'walnut-gold',
  },
  {
    id: 'flutter-of-thoughts',
    index: 4,
    title: 'A Flutter of Thoughts',
    displayTitle: 'A Flutter of Thoughts',
    medium: 'Acrylic on Canvas',
    size: '18" × 24"',
    wing: 'wing1',
    wingLabel: 'Wing I · Pigment & Awakening',
    concept:
      "A flutter of thoughts — suggests the birds are a physical representation of the girl's mind or thoughts.",
    poem: [
      'The shore stays still, the tide rolls in,',
      'and every thought has found its wings.',
    ],
    images: [
      {
        src: './assets/artworks/04-flutter-of-thoughts.jpg',
        aspect: 831 / 1100,
        scaleHeight: 1.54,
      },
    ],
    placement: {
      x: 5.08,
      y: 2.05,
      z: -13.0,
      rotY: -Math.PI / 2,
      viewX: 2.4,
      viewZ: -13.0,
    },
    frameStyle: 'walnut-gold',
  },
  {
    id: 'whispers-of-the-winged',
    index: 5,
    title: 'Whispers of the Winged',
    displayTitle: 'Whispers of the Winged (Triptych)',
    medium: 'Acrylic on Canvas',
    size: '12" × 12" & 18" × 18"',
    wing: 'wing1',
    wingLabel: 'Wing I · Pigment & Awakening',
    concept:
      "'Whispers of the Winged' captures the magical feeling of peering through a garden window and seeing nature in perfect harmony.",
    poem: [
      'A flash of Blue, a stroke of Gold,',
      'In Circular worlds, the story unfolds.',
      'Between the petals and the quiet nest,',
      'The feathered travelers come to rest…..',
    ],
    images: [
      {
        src: './assets/artworks/06a-whispers-lilac-songbird.jpg',
        label: 'Study I · Lilac Songbird',
        aspect: 511 / 463,
        scaleHeight: 0.92,
      },
      {
        src: './assets/artworks/06b-whispers-garden-nest.jpg',
        label: 'Study II · Garden Nest',
        aspect: 503 / 462,
        scaleHeight: 1.24,
      },
      {
        src: './assets/artworks/06c-whispers-moonlit-duet.jpg',
        label: 'Study III · Moonlit Duet',
        aspect: 503 / 465,
        scaleHeight: 0.92,
      },
    ],
    placement: {
      x: -5.08,
      y: 2.08,
      z: -20.0,
      rotY: Math.PI / 2,
      viewX: -1.65,
      viewZ: -20.0,
    },
    frameStyle: 'walnut-gold',
  },
  {
    id: 'eternal-resonance',
    index: 6,
    title: 'Eternal Resonance',
    displayTitle: 'Eternal Resonance',
    medium: 'Oil on Canvas',
    size: '24" × 36"',
    wing: 'wing1',
    wingLabel: 'Wing I · Pigment & Awakening',
    concept:
      "Back-to-back, yet heart to heart, speaks to a connection that doesn't rely on sight, but on a shared soul.",
    poem: [
      'Like two shores of a single sea,',
      'they face the tides of destiny.',
      'Though horizons pull their gaze apart,',
      'the resonance beats in a single heart.',
    ],
    images: [
      {
        src: './assets/artworks/07-eternal-resonance.jpg',
        aspect: 968 / 1223,
        scaleHeight: 1.82,
      },
    ],
    placement: {
      x: 5.08,
      y: 2.1,
      z: -20.0,
      rotY: -Math.PI / 2,
      viewX: 2.2,
      viewZ: -20.0,
    },
    frameStyle: 'heritage-gold',
  },
  {
    id: 'kurukshetra',
    index: 7,
    title: 'Kurukshetra',
    displayTitle: 'Kurukshetra (Parthasarthy)',
    medium: 'Acrylic on Canvas',
    size: '36" × 48"',
    wing: 'centerpiece',
    wingLabel: 'Grand Rotunda Centerpiece',
    concept:
      "Scene from 'Mahabharata' features Lord Krishna as charioteer (Parthasarthy) and Arjuna, the warrior on the battlefield of Kurukshetra.",
    poem: [
      'The arrows fly, the flags unfurl,',
      'In the golden morning light………….',
      'But the center of the turning world',
      "is where 'DHARMA' finds its might……..",
    ],
    images: [
      {
        src: './assets/artworks/05-kurukshetra.jpg',
        aspect: 1258 / 932,
        scaleHeight: 1.98,
      },
    ],
    placement: {
      x: 0,
      y: 2.22,
      z: -26.15,
      rotY: 0,
      viewX: 0,
      viewZ: -22.2,
      lookOffsetY: 0.05,
    },
    frameStyle: 'heritage-gold',
  },
  {
    id: 'melodies-in-bloom',
    index: 8,
    title: 'Melodies in Bloom',
    displayTitle: 'Melodies in Bloom',
    medium: 'Charcoal Art',
    size: 'A1 (24" × 33")',
    wing: 'wing2',
    wingLabel: 'Wing II · Shadow & Soul',
    concept:
      'This piece is a visual translation of growth, suggesting that every blossom has its own tempo and every shadow its own hum……….',
    poem: [
      'A seed is just a song……',
      'Waiting for the light......',
      'Watch how beautifully it sings',
      'when it steps out from the night.',
    ],
    images: [
      {
        src: './assets/artworks/08-melodies-in-bloom.jpg',
        aspect: 394 / 534,
        scaleHeight: 1.75,
      },
    ],
    placement: {
      x: -5.08,
      y: 2.08,
      z: -34.0,
      rotY: Math.PI / 2,
      viewX: -2.2,
      viewZ: -34.0,
    },
    frameStyle: 'ebony-silver',
  },
  {
    id: 'untamed',
    index: 9,
    title: 'Untamed',
    displayTitle: 'Untamed',
    medium: 'Charcoal Art',
    size: 'A2 (18" × 24")',
    wing: 'wing2',
    wingLabel: 'Wing II · Shadow & Soul',
    concept:
      "Untamed reminds us that even though 'The Cub' looks soft, it belongs to the wild.",
    poem: [
      'Soft as velvet, sharp as flint,',
      'In those eyes, a golden glint.',
      'Born of shadow, charcoal and dust.',
      "A wild heart seeking a predator's trust.",
      'Young and quiet, yet unchained –',
      "Forever fierce, forever 'UNTAMED'.",
    ],
    images: [
      {
        src: './assets/artworks/09-untamed.jpg',
        aspect: 393 / 507,
        scaleHeight: 1.54,
      },
    ],
    placement: {
      x: 5.08,
      y: 2.05,
      z: -34.0,
      rotY: -Math.PI / 2,
      viewX: 2.4,
      viewZ: -34.0,
    },
    frameStyle: 'ebony-silver',
  },
  {
    id: 'the-softest-shield',
    index: 10,
    title: 'The Softest Shield',
    displayTitle: 'The Softest Shield',
    medium: 'Charcoal Art',
    size: 'A2 (18" × 24")',
    wing: 'wing2',
    wingLabel: 'Wing II · Shadow & Soul',
    concept:
      'This art piece captures a fleeting tender moment between a deer and her fawn, the quiet strength of maternal love…….',
    poem: [
      'A curve of Neck, a watchful eye,',
      'Beneath the vast and silver sky.',
      'In velvet grass and charcoal trace,',
      'She guards the small and speckled grace.',
    ],
    images: [
      {
        src: './assets/artworks/10-softest-shield.jpg',
        aspect: 393 / 516,
        scaleHeight: 1.54,
      },
    ],
    placement: {
      x: -5.08,
      y: 2.05,
      z: -41.0,
      rotY: Math.PI / 2,
      viewX: -2.4,
      viewZ: -41.0,
    },
    frameStyle: 'ebony-silver',
  },
  {
    id: 'the-divine-echo',
    index: 11,
    title: 'The Divine Echo',
    displayTitle: 'The Divine Echo',
    medium: 'Charcoal Art',
    size: 'A1 (24" × 33")',
    wing: 'wing2',
    wingLabel: 'Wing II · Shadow & Soul',
    concept: 'Suggests their eternal connection beyond the physical world.',
    poem: [
      'She is longing, He the rest,',
      'the steady heartbeat in the chest.',
      'He is the ocean, deep and blue.',
      'She is the wave that carries through…….',
    ],
    images: [
      {
        src: './assets/artworks/11-divine-echo.jpg',
        aspect: 389 / 514,
        scaleHeight: 1.75,
      },
    ],
    placement: {
      x: 5.08,
      y: 2.08,
      z: -41.0,
      rotY: -Math.PI / 2,
      viewX: 2.2,
      viewZ: -41.0,
    },
    frameStyle: 'ebony-silver',
  },
  {
    id: 'unspoken-promise',
    index: 12,
    title: 'Unspoken Promise',
    displayTitle: 'Unspoken Promise',
    medium: 'Pencil Art',
    size: '12" × 16"',
    wing: 'wing2',
    wingLabel: 'Wing II · Shadow & Soul',
    concept:
      'This art piece depicts the silent vow a mother makes to never let go her support to her child……',
    poem: [
      'A world too vast, a sky too wide.',
      'With nowhere left for small to hide,',
      'But in the curve of one sure hand,',
      'Is all the earth and all the land.',
    ],
    images: [
      {
        src: './assets/artworks/12-unspoken-promise.jpg',
        aspect: 651 / 940,
        scaleHeight: 1.38,
      },
    ],
    placement: {
      x: -5.08,
      y: 2.0,
      z: -48.0,
      rotY: Math.PI / 2,
      viewX: -2.5,
      viewZ: -48.0,
    },
    frameStyle: 'ebony-silver',
  },
  {
    id: 'inner-radiance',
    index: 13,
    title: 'Inner Radiance',
    displayTitle: 'Inner Radiance',
    medium: 'Pencil Art',
    size: '8" × 12"',
    wing: 'wing2',
    wingLabel: 'Wing II · Shadow & Soul',
    concept:
      'This art piece tells that time may wear the stone and dim the gold, but the light within remains untouched.',
    poem: [
      "It isn't gold that catches the light, But the fire held within.",
      'A stillness brighter than the sun, where the Universe can begin.',
      'The lips are silent, the eyes are closed. Yet the power fills the place –',
      'The grandest temple the final storm, Held by a quiet face.',
    ],
    images: [
      {
        src: './assets/artworks/13-inner-radiance.jpg',
        aspect: 855 / 1099,
        scaleHeight: 1.32,
      },
    ],
    placement: {
      x: 5.08,
      y: 2.0,
      z: -48.0,
      rotY: -Math.PI / 2,
      viewX: 2.5,
      viewZ: -48.0,
    },
    frameStyle: 'ebony-silver',
  },
];

export const TOUR_STOPS: TourStop[] = [
  {
    id: 'atrium-welcome',
    kind: 'atrium',
    label: 'Entrance Atrium',
    sublabel: 'Meet Jyoti Garg',
    camPos: [0, 1.72, 10.2],
    lookAt: [0, 1.9, 3.2],
  },
  {
    id: 'atrium-portrait',
    kind: 'atrium',
    label: 'The Artist',
    sublabel: 'Jyoti Garg · Portrait & Disciplines',
    camPos: [-1.15, 1.72, 7.6],
    lookAt: [-3.4, 2.0, 5.6],
  },
  {
    id: 'atrium-statement',
    kind: 'atrium',
    label: 'Artist Statement',
    sublabel: 'Engineering Precision & Creative Instinct',
    camPos: [1.15, 1.72, 7.6],
    lookAt: [3.4, 2.0, 5.6],
  },
  ...ARTWORKS.map((art): TourStop => ({
    id: art.id,
    kind: 'artwork',
    label: `${String(art.index).padStart(2, '0')} / 13 · ${art.title}`,
    sublabel: `${art.medium} · ${art.size}`,
    camPos: [art.placement.viewX, 1.72, art.placement.viewZ],
    lookAt: [art.placement.x, art.placement.y + (art.placement.lookOffsetY ?? 0), art.placement.z],
    artworkId: art.id,
  })),
  {
    id: 'collector-sanctuary',
    kind: 'sanctuary',
    label: 'Collector’s Sanctuary',
    sublabel: 'Connect with Jyoti Garg',
    camPos: [0, 1.72, -52.2],
    lookAt: [0, 1.95, -57.6],
  },
];
