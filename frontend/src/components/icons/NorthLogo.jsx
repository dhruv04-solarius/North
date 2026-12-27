export default function NorthLogo({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
      <path d="M16 4.5 L21 16 H11 Z" fill="currentColor" />
      <path d="M16 27.5 L11 16 H21 Z" fill="currentColor" opacity=".35" />
      <circle cx="16" cy="16" r="1.8" fill="currentColor" />
    </svg>
  );
}
