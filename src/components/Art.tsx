import type { Project } from '../domain/types';

// ภาพประกอบวาดขึ้นใหม่สำหรับแอปนี้
export function Art({ name }: { name: Project['art'] }) {
  if (name === 'island') return <Island />;
  if (name === 'boat') return <Boat />;
  return <Pavilion />;
}

const Island = () => (
  <svg role="img" aria-label="ภาพวาดโรงเรียนบนเกาะมีถังกรองน้ำ" width="100%" height="100%" viewBox="0 0 390 230" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
<rect width="390" height="230" fill="#BFD6E6"></rect><circle cx="312" cy="58" r="27" fill="#F0D48D"></circle>
<path d="M0 126c42-26 78-26 118-8 30-22 74-24 108 0z" fill="#8FB2CB"></path>
<path d="M30 62h62a13 13 0 0 0-13-13 20 20 0 0 0-37-3A13 13 0 0 0 30 62zM214 40h46a10 10 0 0 0-10-10 15 15 0 0 0-27-2 10 10 0 0 0-9 12z" fill="#EAF2F7"></path>
<rect y="124" width="390" height="106" fill="#16365F"></rect>
<path d="M62 164c18-34 62-46 122-46s112 12 138 46z" fill="#3F7F6C"></path><path d="M44 170c30-14 270-14 300 0-40 14-260 14-300 0z" fill="#E6D3A3"></path>
<rect x="128" y="88" width="116" height="54" fill="#FFFFFF"></rect><path d="M118 90l68-34 68 34z" fill="#A6472F"></path>
<rect x="176" y="112" width="20" height="30" fill="#16365F"></rect><rect x="140" y="102" width="22" height="16" fill="#8FB2CB"></rect><rect x="210" y="102" width="22" height="16" fill="#8FB2CB"></rect>
<path d="M186 56V34" stroke="#0B1F3A" strokeWidth="2.5"></path><circle cx="186" cy="33" r="3" fill="#D9B45B"></circle>
<rect x="262" y="104" width="34" height="42" rx="5" fill="#D9B45B"></rect><rect x="262" y="116" width="34" height="5" fill="#B8892B"></rect><rect x="262" y="130" width="34" height="5" fill="#B8892B"></rect><path d="M262 140h-14v8" stroke="#0B1F3A" strokeWidth="4" fill="none"></path>
<path d="M86 152c2-24 0-38-8-52" stroke="#6B4A2B" strokeWidth="6" fill="none" strokeLinecap="round"></path><path d="M78 100c-16-10-30-6-36 6 14-4 24-4 36-6zM78 100c-8-16 0-28 14-30-4 12-8 20-14 30zM78 100c14-10 28-6 34 6-14-2-22-4-34-6z" fill="#2B6355"></path>
<path d="M0 190c22-9 43 9 65 0s43 9 65 0 43 9 65 0 43 9 65 0 43 9 65 0 43 9 65 0v40H0z" fill="#0F2A4C"></path>
<path d="M20 212c10-5 20 5 30 0M170 208c10-5 20 5 30 0M310 212c10-5 20 5 30 0" stroke="#5E86A8" strokeWidth="3" fill="none" strokeLinecap="round"></path></svg>
);

const Boat = () => (
  <svg role="img" aria-label="ภาพวาดเรือประมงเล็กกับกล่องปฐมพยาบาล" width="100%" height="100%" viewBox="0 0 390 230" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
    <rect width="390" height="230" fill="#F3DDB0" /><circle cx="292" cy="96" r="34" fill="#E9B862" />
    <path d="M0 128c30-20 66-24 96-10 26-20 70-20 98 10z" fill="#7F9DB5" /><path d="M250 128c26-18 60-18 86-4 20-10 40-8 54 4z" fill="#9BB4C6" />
    <path d="M318 44q9-9 17 0q8-9 17 0M286 62q7-7 13 0q6-7 13 0" stroke="#16365F" strokeWidth="3" fill="none" strokeLinecap="round" />
    <rect y="126" width="390" height="104" fill="#1F4A78" />
    <path d="M262 136h60M248 146h88M272 156h40" stroke="#E9B862" strokeWidth="3" strokeLinecap="round" />
    <path d="M196 56v52M196 60l44 40h-44" stroke="#0B1F3A" strokeWidth="4" fill="#FFFFFF" strokeLinejoin="round" />
    <rect x="128" y="86" width="56" height="42" rx="4" fill="#FFFFFF" /><path d="M120 86h72l-8-10h-56z" fill="#16365F" />
    <rect x="138" y="96" width="14" height="13" rx="2" fill="#8FB2CB" /><rect x="160" y="96" width="14" height="13" rx="2" fill="#8FB2CB" />
    <rect x="206" y="104" width="34" height="24" rx="4" fill="#FFFFFF" stroke="#A6472F" strokeWidth="2.5" /><path d="M223 109v14M216 116h14" stroke="#A6472F" strokeWidth="4.5" />
    <path d="M78 124h216c-6 26-22 46-46 50H124c-26-6-40-26-46-50z" fill="#A6472F" /><path d="M78 124h216l-4 13H82z" fill="#FFFFFF" /><path d="M98 154h170" stroke="#8A3722" strokeWidth="4" />
    <path d="M0 172c22-9 43 9 65 0s43 9 65 0 43 9 65 0 43 9 65 0 43 9 65 0 43 9 65 0v58H0z" fill="#16365F" />
    <path d="M0 196c22-9 43 9 65 0s43 9 65 0 43 9 65 0 43 9 65 0 43 9 65 0 43 9 65 0v34H0z" fill="#0F2A4C" />
  </svg>
);

const Pavilion = () => (
  <svg role="img" aria-label="ภาพวาดศาลาริมทะเล" width="100%" height="100%" viewBox="0 0 390 230" preserveAspectRatio="xMidYMid slice" style={{ display: 'block' }}>
    <rect width="390" height="230" fill="#CFE3DD" /><circle cx="338" cy="44" r="24" fill="#F0D48D" />
    <path transform="translate(-6 44)" d="M250 50h58a12 12 0 0 0-12-12 18 18 0 0 0-33-3 12 12 0 0 0-13 15z" fill="#F4FAF8" />
    <path d="M0 132c40-22 84-22 122-4 38-20 78-20 110 0 40-18 100-20 158 4z" fill="#8DB8AB" />
    <rect y="130" width="390" height="100" fill="#1F4A78" />
    <path d="M0 178h390v52H0z" fill="#E6D3A3" /><path d="M0 178c40-10 90 6 140-2s110 8 160 0 60-4 90 0v10H0z" fill="#D8C08A" />
    <path d="M140 92v84M178 92v84M216 92v84M254 92v84" stroke="#6B4A2B" strokeWidth="8" />
    <path d="M122 170h150v12H122z" fill="#8A6239" /><path d="M140 144h38M216 144h38" stroke="#6B4A2B" strokeWidth="6" />
    <path d="M108 96l89-46 89 46z" fill="#A6472F" /><path d="M146 66l51-28 51 28z" fill="#C2583B" /><path d="M197 38V24" stroke="#0B1F3A" strokeWidth="3" /><circle cx="197" cy="22" r="4" fill="#D9B45B" />
    <path d="M178 182l-10 18h58l-10-18z" fill="#8A6239" />
    <path d="M332 188c4-32 2-52-8-70" stroke="#6B4A2B" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d="M324 118c-20-14-38-8-46 8 18-6 30-4 46-8zM324 118c-8-20 4-34 20-36-4 14-10 24-20 36zM324 118c18-12 36-6 42 10-16-4-28-4-42-10z" fill="#2B6355" />
  </svg>
);

/** ฉากหัวแอป: สะพานทองเหลืองเหนือทะเลยามค่ำ */
export const Scene = () => (
  <svg aria-hidden="true" className="scene" viewBox="0 0 390 150" preserveAspectRatio="xMidYMax slice">
    <circle cx="318" cy="38" r="20" fill="#F0D48D" />
    <path d="M0 96c46-22 96-20 138-2 44-20 96-20 132 0 38-14 80-14 120 2v54H0z" fill="#16365F" />
    <g fill="none" stroke="#D9B45B" strokeLinecap="round">
      <path d="M-10 104h410" strokeWidth="5" /><path d="M24 104C84 14 306 14 366 104" strokeWidth="5" />
      <path d="M72 104V63M114 104V44M156 104V35M195 104V33M234 104V35M276 104V44M318 104V63" strokeWidth="2.5" />
    </g>
    <path d="M0 122c22-8 43 8 65 0s43 8 65 0 43 8 65 0 43 8 65 0 43 8 65 0 43 8 65 0v28H0z" fill="#1F4A78" />
    <path d="M0 136c22-8 43 8 65 0s43 8 65 0 43 8 65 0 43 8 65 0 43 8 65 0 43 8 65 0v14H0z" fill="#2A5A8C" />
  </svg>
);
