export type HeroSlide = {
  src: string;
  alt: string;
  position: string;
};

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    src: '/hero/IMG_5403.jpg',
    alt: 'Human and humanoid robot solving a puzzle',
    position: '50% 48%',
  },
  {
    src: '/hero/IMG_5404.jpg',
    alt: 'Developer working inside a luminous digital workspace',
    position: '50% 52%',
  },
  {
    src: '/hero/IMG_5405.jpg',
    alt: 'Editorial mobile commerce experience',
    position: '50% 46%',
  },
] as const;
