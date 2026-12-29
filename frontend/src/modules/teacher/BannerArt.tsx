// Decoration for the dashboard banner: a graduation cap on a stack of books, with leaves.
export default function BannerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 110" aria-hidden="true" className={className}>
      <path d="M160 72C158 46 170 30 186 26c2 20-8 40-26 46z" fill="#4e9a6b" />
      <path d="M160 86c6-18 20-26 36-24-4 16-18 26-36 24z" fill="#72b58a" />
      <rect x="20" y="92" width="144" height="14" rx="3" fill="#2f6f8f" />
      <rect x="30" y="77" width="132" height="15" rx="3" fill="#c0453f" />
      <rect x="25" y="63" width="128" height="14" rx="3" fill="#e8a23a" />
      <path d="M60 36v22c16 10 48 10 64 0V36z" fill="#26375c" />
      <path d="M92 6l62 23-62 23-62-23z" fill="#1b2a4a" />
      <path d="M92 29l46 9v24" fill="none" stroke="#e8a23a" strokeWidth="2.5" />
      <path d="M134 60h8l2 12h-12z" fill="#e8a23a" />
    </svg>
  );
}
