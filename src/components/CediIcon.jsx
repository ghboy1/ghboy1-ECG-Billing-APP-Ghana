import React from 'react';

// Simple scalable Ghana Cedi SVG icon. Accepts size and className for styling.
export default function CediIcon({ size = 18, className = '' , title = 'Ghana cedi' }) {
  const w = size;
  const h = Math.round(size * 1.0);
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={title}
      role="img"
      className={className}
    >
      <title>{title}</title>
  <path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2z" fill="#fff" fillOpacity="0.06" />
      {/* Cedi glyph - stylized */}
      <path d="M14.5 7H9.5a.5.5 0 0 0 0 1h3.6c-.35.57-.9 1.36-1.9 1.86C9.9 10.7 9 11.6 9 13c0 1.3.95 2.2 2.1 2.6.9.32 1.6.14 2.1-.06.22-.1.42-.2.6-.3.3-.18.62-.32 1-.44a.5.5 0 0 0-.28-.96c-.26.07-.5.17-.72.28-.23.11-.48.23-.75.33-.6.24-1.2.24-1.7-.05-.55-.33-.9-.9-.9-1.65 0-1 .7-1.45 1.6-1.86 1.15-.5 1.85-1.22 2.2-1.86H9.5a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1z" fill="currentColor" />
      <path d="M8 8h8v1H8z" fill="currentColor" opacity="0" />
    </svg>
  );
}
