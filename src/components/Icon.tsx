import type { ReactNode } from 'react';

const PATHS = {
  back: <><path d="M15 5l-7 7 7 7"></path></>,
  home: <><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"></path></>,
  book: <><path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h3"></path></>,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"></path></>,
  check: <><path d="M5 12.5l4.5 4.5L19 7.5"></path></>,
  out: <><path d="M12 19V5M6 11l6-6 6 6"></path></>,
  in: <><path d="M12 5v14M6 13l6 6 6-6"></path></>,
  vote: <><path d="M4 13h16v7H4zM8 13V4h8v9M10.5 8.5l1.2 1.2 2-2.2"></path></>,
  paper: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5"></path></>,
  sign: <><path d="M4 19h16M6 15l9-10 3 3-9 9-4 1z"></path></>,
  chev: <><path d="M9 5l7 7-7 7"></path></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></>,
  cross: <><path d="M6 6l12 12M18 6L6 18"></path></>,
  user: <><circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-5 3.5-7 8-7s8 2 8 7"></path></>,
  lock: <><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"></path></>,
  heart: <><path d="M12 20S4 15 4 9.5A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.5C20 15 12 20 12 20z"></path></>,
  photo: <><path d="M4 6h16v13H4zM4 16l5-5 4 4 2-2 5 4"></path><circle cx="15.5" cy="9.5" r="1.2"></circle></>,
  flag: <><path d="M6 21V4h11l-2 4 2 4H6"></path></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, weight = 1.8 }: { name: IconName; size?: number; weight?: number }) {
  return (
    <svg aria-hidden="true" className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </svg>
  );
}

export const Logo = ({ size = 34 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 44 44" fill="none" stroke="#D9B45B" strokeWidth="2.6" strokeLinecap="round">
    <path d="M3 30h38M6 30C10 14 34 14 38 30M14 30v-9M22 30V18M30 30v-9M5 37c4-3 7 3 11 0s7 3 11 0 7 3 12 0" />
  </svg>
);
