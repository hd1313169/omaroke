import type { ReactNode, SVGProps } from 'react';
import type { PokemonType, Weather } from '../lib/data';

/* 自繪線條圖示（不使用任何官方素材）。stroke 跟隨文字顏色。 */

type P = SVGProps<SVGSVGElement> & { size?: number };

function Stroke({ size = 22, children, ...rest }: P & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flex: 'none' }} {...rest}>
      {children}
    </svg>
  );
}

export const IconHome = (p: P) => <Stroke {...p}><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /><path d="M10 20v-5h4v5" /></Stroke>;
export const IconScan = (p: P) => <Stroke {...p}><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10" /></Stroke>;
export const IconCards = (p: P) => <Stroke {...p}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></Stroke>;
export const IconFlow = (p: P) => <Stroke {...p}><path d="M4 12h12M12 6l6 6-6 6" /></Stroke>;
export const IconRules = (p: P) => <Stroke {...p}><path d="M5 4h11l3 3v13H5z" /><path d="M9 10h6M9 14h6" /></Stroke>;
export const IconSetup = (p: P) => <Stroke {...p}><path d="M5 12l4 4 10-10" /><path d="M4 4h16v16H4z" opacity=".35" /></Stroke>;
export const IconTarget = (p: P) => <Stroke {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></Stroke>;
export const IconLock = (p: P) => <Stroke {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Stroke>;
export const IconSearch = (p: P) => <Stroke {...p}><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></Stroke>;
export const IconChevron = (p: P) => <Stroke size={20} {...p}><path d="M9 5l7 7-7 7" /></Stroke>;
export const IconBack = (p: P) => <Stroke size={16} {...p}><path d="M15 5l-7 7 7 7" /></Stroke>;
export const IconSwap = (p: P) => <Stroke {...p}><path d="M4 9h14M14 5l4 4-4 4M20 16H6M10 12l-4 4 4 4" /></Stroke>;
export const IconKoma = (p: P) => <Stroke {...p}><path d="M12 3l6 3 1.5 15h-15L6 6z" /><path d="M9.5 11h5M12 11v5" /></Stroke>;
export const IconTorch = (p: P) => <Stroke {...p}><path d="M8 3h8l-1 6H9zM9 9l-1 12h8l-1-12" /></Stroke>;

export function Heart({ fill, size = 22 }: { fill: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}>
      <path d="M12 21C5 16 2 12 2 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 10 2.5C22 12 19 16 12 21z" fill={fill} />
    </svg>
  );
}

/* 16px 實心小圖示：類型、天氣、異常狀態 */
function Solid({ children }: { children: ReactNode }) {
  return <svg width={14} height={14} viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}>{children}</svg>;
}

export function TypeIcon({ type }: { type: PokemonType }) {
  switch (type) {
    case 'attack':
      return <Solid><path fill="currentColor" fillRule="evenodd" d="M2.5 11V4.5a1.25 1.25 0 0 1 2.5 0a1.25 1.25 0 0 1 2.5 0a1.25 1.25 0 0 1 2.5 0a1.25 1.25 0 0 1 2.5 0V11a2 2 0 0 1-1.5 1.94V14.5h-7V12.94A2 2 0 0 1 2.5 11zM4.8 4.8h.4V8h-.4zM7.3 4.8h.4V8h-.4zM9.8 4.8h.4V8h-.4zM3.2 9h6.3v.5H3.2z" /></Solid>;
    case 'defense':
      return <Solid><path fill="currentColor" d="M8 1.5 13.5 3.5V8c0 3.4-2.6 5.6-5.5 6.5C5.1 13.6 2.5 11.4 2.5 8V3.5z" /></Solid>;
    case 'balance':
      return <Solid><path stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" d="M8 2v12M4 14h8M2.5 5h11M4.5 5 2.5 10h4zM11.5 5l-2 5h4z" /></Solid>;
    case 'disrupt':
      return <Solid><path stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" d="M8 3a5 5 0 1 1-5 5 3 3 0 1 1 3 3" /></Solid>;
    case 'support':
      return <Solid><path fill="currentColor" d="M6 2h4v4h4v4h-4v4H6v-4H2V6h4z" /></Solid>;
  }
}

export function WeatherIcon({ w }: { w: Weather }) {
  switch (w) {
    case 'sunny':
      return <Solid><circle cx="8" cy="8" r="3.2" fill="currentColor" /><path stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" /></Solid>;
    case 'partly-cloudy':
      return <Solid><circle cx="6" cy="6" r="3" fill="currentColor" /><path d="M5 13h7a2.5 2.5 0 0 0 0-5 3.5 3.5 0 0 0-6.5 1A2 2 0 0 0 5 13z" fill="currentColor" opacity=".7" /></Solid>;
    case 'rain':
      return <Solid><path d="M4 9h8a2.5 2.5 0 0 0 0-5 3.5 3.5 0 0 0-6.5 1A2 2 0 0 0 4 9z" fill="currentColor" /><path d="M5 11l-1 3M8 11l-1 3M11 11l-1 3" stroke="currentColor" strokeWidth="1.5" /></Solid>;
    case 'thunderstorm':
      return <Solid><path d="M4 8h8a2.5 2.5 0 0 0 0-5 3.5 3.5 0 0 0-6.5 1A2 2 0 0 0 4 8z" fill="currentColor" /><path d="M9 9 6 13h3l-2 3" stroke="currentColor" strokeWidth="1.5" fill="none" /></Solid>;
  }
}

export type StatusId = 'confusion' | 'sleep' | 'flinch' | 'burn' | 'poison' | 'paralysis' | 'power' | 'guard' | 'speed';
export function StatusIcon({ s }: { s: StatusId }) {
  switch (s) {
    case 'confusion': return <Solid><path d="M8 3a5 5 0 1 1-5 5 3 3 0 1 1 3 3" stroke="currentColor" strokeWidth="2" fill="none" /></Solid>;
    case 'sleep': return <Solid><path d="M3 4h5L3 10h5M10 8h3l-3 4h3" stroke="currentColor" strokeWidth="1.6" fill="none" /></Solid>;
    case 'flinch': return <Solid><circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.6" fill="none" /><circle cx="5.6" cy="7.2" r="1" fill="currentColor" /><circle cx="10.4" cy="7.2" r="1" fill="currentColor" /><path d="M4.4 5.7 6.6 4.7M11.6 5.7 9.4 4.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none" /><path d="M5.8 11.4Q8 9.6 10.2 11.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" /></Solid>;
    case 'burn': return <Solid><path d="M8 1C9 5 13 6 13 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-5 1-8z" fill="currentColor" /></Solid>;
    case 'poison': return <Solid><circle cx="6" cy="10" r="3" fill="currentColor" /><circle cx="11" cy="5" r="2" fill="currentColor" /></Solid>;
    case 'paralysis': return <Solid><path d="M10 1 4 9h4l-2 6 6-8H8z" fill="currentColor" /></Solid>;
    case 'power': return <Solid><path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="2" fill="none" /></Solid>;
    case 'guard': return <Solid><path d="M8 2l5 2v4c0 3-5 6-5 6s-5-3-5-6V4z" fill="currentColor" /></Solid>;
    case 'speed': return <Solid><path d="M3 4l4 4-4 4M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" fill="none" /></Solid>;
  }
}
