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
  <svg role="img" aria-label="ภาพวาดเรือประมงเล็ก" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="-43 4 170 80"><rect x="-43" width="170" height="84" fill="#BFD6E6"></rect><circle cx="64" cy="20" r="9" fill="#F0D48D"></circle><rect x="-43" y="52" width="170" height="32" fill="#16365F"></rect><path d="M12 44h60l-9 18H21z" fill="#A6472F"></path><path d="M14 48h56" stroke="#FFFFFF" strokeWidth="3"></path><path d="M32 28h20v16H32z" fill="#FFFFFF"></path><path d="M42 32v8M38 36h8" stroke="#A6472F" strokeWidth="3"></path><path d="M-56 66c10-5 18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0v18H-56z" fill="#0F2A4C"></path></svg>
);

const Pavilion = () => (
  <svg role="img" aria-label="ภาพวาดศาลาริมทะเล" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="-43 4 170 80"><rect x="-43" width="170" height="84" fill="#CFE3DD"></rect><path d="M10 38l32-22 32 22z" fill="#A6472F"></path><path d="M20 38v26M64 38v26M42 38v26" stroke="#6B4A2B" strokeWidth="5"></path><path d="M12 60h60" stroke="#6B4A2B" strokeWidth="6"></path><path d="M-56 68c10-5 18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0s18 5 28 0v16H-56z" fill="#16365F"></path></svg>
);
