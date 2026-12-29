export function Arrow({ up = false, back = false }: { up?: boolean; back?: boolean }) {
  return (
    <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true" style={up ? { rotate: '-90deg' } : back ? { rotate: '180deg' } : undefined}>
      <path d="M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
