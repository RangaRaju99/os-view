import React from 'react';
import { AppWindow, Hexagon, Terminal, Activity } from 'lucide-react';

export const ChromeLogo = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="#F4B400"/>
    <path d="M2.5 10H12L16.5 18H7L2.5 10Z" fill="#DB4437"/>
    <path d="M12 2C9.5 2 7 3 5.5 5L10 13H21.5C21 8 17 4 12 2Z" fill="#0F9D58"/>
    <circle cx="12" cy="12" r="4" fill="#4285F4" stroke="white" strokeWidth="1.5"/>
  </svg>
);

export const VSCodeLogo = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.5 3L2 11.5L6.5 14L17.5 21L22 19V5L17.5 3Z" fill="#0066B8"/>
    <path d="M17.5 3L6.5 14L2 11.5L17.5 21V3Z" fill="#007ACC"/>
    <path d="M17.5 21L6.5 10L2 12.5L17.5 3V21Z" fill="#1F9CFF"/>
  </svg>
);

export const SpotifyLogo = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" fill="#1DB954"/>
    <path d="M16 10.5C14 9.5 10 9 7 9.5M16.5 13.5C14.5 12.5 10 12 7 12.5M17 16.5C15 15.5 10 15 7 15.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

export const JavaLogo = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M16 14C17 14 18 13.5 18 12.5C18 11.5 17 11 16 11C14 11 13 11 12 12C11 13 10 14 9 14C8 14 7 13.5 7 12.5C7 11.5 8 11 9 11C11 11 12 10 13 10C14 10 15 9.5 15 8.5" stroke="#F8981D" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M17 10C18 10 19 9.5 19 8.5C19 7.5 18 7 17 7C15 7 14 7 13 8C12 9 11 10 10 10C9 10 8 9.5 8 8.5C8 7.5 9 7 10 7C12 7 13 6 14 6" stroke="#5382A1" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M6 16C6 18 8 20 12 20C16 20 18 18 18 16H6Z" fill="#F8981D"/>
  </svg>
);

export const AppIcon = ({ name, size = 24 }) => {
  if (name.toLowerCase().includes('chrome')) return <ChromeLogo size={size} />;
  if (name.toLowerCase().includes('code')) return <VSCodeLogo size={size} />;
  if (name.toLowerCase().includes('spotify')) return <SpotifyLogo size={size} />;
  if (name.toLowerCase().includes('java')) return <JavaLogo size={size} />;
  
  // Generic fallbacks
  if (name.toLowerCase().includes('node')) return <Hexagon size={size} className="text-green-500" />;
  if (name.toLowerCase().includes('sys')) return <Activity size={size} className="text-gray-400" />;
  return <Terminal size={size} className="text-gray-500" />;
};
