/**
 * TrimGo Brand Colors
 * Premium Tech Luxury Palette - 2025
 */

export const Colors = {
  // Primary Colors
  primary: {
    navy: '#0A0F1F',      // Deep Navy - backgrounds, headers
    gold: '#D4AF37',      // Gold Accent - logos, CTAs, highlights
    goldMuted: '#C8A95A', // Slightly muted gold variant
  },

  // Neutral Support Colors
  neutral: {
    white: '#FFFFFF',
    softWhite: '#F9F9F9',  // Clean text and iconography
    coolGray: '#B7BCC7',   // Secondary text, dividers
    darkGray: '#1D1F24',   // Cards, shadows, overlays
  },

  // Semantic Colors
  semantic: {
    success: '#4CAF50',
    error: '#F44336',
    warning: '#FF9800',
    info: '#2196F3',
  },

  // Text Colors
  text: {
    primary: '#FFFFFF',
    secondary: '#B7BCC7',
    disabled: '#6B7280',
    onDark: '#F9F9F9',
  },

  // Background Colors
  background: {
    primary: '#0A0F1F',    // Deep Navy
    secondary: '#1D1F24',  // Dark Gray
    card: '#1D1F24',
    overlay: 'rgba(10, 15, 31, 0.9)',
  },
} as const;

