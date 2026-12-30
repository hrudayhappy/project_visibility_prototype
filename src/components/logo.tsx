/** Three marks on a scale, one of them yours. */
export const Logo = ({ size = 40, dark = false }: { size?: number; dark?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden><rect x="5" y="17" width="8" height="18" rx="4" fill={dark ? '#141414' : '#fff'} /><rect x="16" y="5" width="8" height="30" rx="4" fill="#ff6b1a" /><rect x="27" y="12" width="8" height="23" rx="4" fill={dark ? '#141414' : '#fff'} /></svg>
);
