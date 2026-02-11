// App-wide constants and configuration

export const APP_NAME = '2b ahead Live Feedback';
export const APP_VERSION = '2.0.0';

export const COLORS = {
  PRIMARY: '#64162D',
  PRIMARY_LIGHT: '#8E2442',
  PRIMARY_DARK: '#4A0E1F',
  ACCENT: '#4A5568',
  GOLD: '#8E6D2F',
  SURFACE: '#FDFCFD',
  TEXT_DARK: '#111827',
  TEXT_MUTED: '#6B7280',
  BORDER: '#E5E7EB',
  WHITE: '#FFFFFF',
  SUCCESS: '#059669',
  SUCCESS_LIGHT: '#D1FAE5',
  WARNING: '#F59E0B',
  WARNING_LIGHT: '#FEF3C7',
  ERROR: '#DC2626',
  ERROR_LIGHT: '#FEE2E2',
  INFO: '#3B82F6',
  INFO_LIGHT: '#DBEAFE',
  BG_GRADIENT: 'linear-gradient(135deg, #FDFCFD 0%, #F7F2F4 100%)'
};

export const LOGO_URL = 'https://2bahead.com/svg/header/logo-dark.svg';

export const ROUTES = {
  HOME: '/',
  MENTOR_DASHBOARD: '/mentor',
  MENTOR_CREATE: '/mentor/create',
  MENTOR_SESSION: '/mentor/session/:id',
  MENTOR_TEMPLATES: '/mentor/templates',
  PARTICIPANT_JOIN: '/session/:accessCode',
  ADMIN: '/admin',
  NOT_FOUND: '*'
};

export const SESSION_STATUS_LABELS = {
  draft: 'Entwurf',
  active: 'Aktiv',
  ended: 'Beendet'
};

export const SESSION_STATUS_COLORS = {
  draft: COLORS.TEXT_MUTED,
  active: COLORS.SUCCESS,
  ended: COLORS.ERROR
};

export const QUESTION_TYPE_LABELS = {
  multiple_choice: 'Multiple Choice',
  scale: 'Skala',
  text: 'Freitext',
  nps: 'NPS',
  emoji_rating: 'Emoji Rating',
  ranking: 'Ranking'
};

export const QUESTION_TYPE_ICONS = {
  multiple_choice: '☑️',
  scale: '📊',
  text: '📝',
  nps: '⭐',
  emoji_rating: '😊',
  ranking: '🔢'
};

export const DEFAULT_SESSION_SETTINGS = {
  showLiveResults: true,
  allowAnonymous: true,
  requireEmail: false,
  allowMultipleSubmissions: false
};

export const EMOJI_SETS = {
  satisfaction: ['😡', '😟', '😐', '😊', '😍'],
  thumbs: ['👎', '👍'],
  faces: ['😢', '😕', '😐', '🙂', '😄'],
  stars: ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐']
};

export const NPS_CONFIG = {
  MIN: 0,
  MAX: 10,
  DETRACTOR_MAX: 6,
  PASSIVE_MIN: 7,
  PASSIVE_MAX: 8,
  PROMOTER_MIN: 9
};

export const SCALE_PRESETS = {
  satisfaction: { min: 1, max: 5, labels: { min: 'Sehr unzufrieden', max: 'Sehr zufrieden' } },
  agreement: { min: 1, max: 5, labels: { min: 'Stimme gar nicht zu', max: 'Stimme voll zu' } },
  frequency: { min: 1, max: 5, labels: { min: 'Nie', max: 'Immer' } },
  quality: { min: 1, max: 10, labels: { min: 'Sehr schlecht', max: 'Ausgezeichnet' } }
};

export const CHART_COLORS = [
  '#64162D',
  '#8E2442',
  '#8E6D2F',
  '#4A5568',
  '#059669',
  '#3B82F6',
  '#F59E0B',
  '#DC2626',
  '#8B5CF6',
  '#EC4899'
];

export const ACCESS_CODE_LENGTH = 6;
export const ACCESS_CODE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No confusing chars

export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500
};

export const TOAST_DURATION = {
  SHORT: 2000,
  NORMAL: 3000,
  LONG: 5000
};

export const MAX_QUESTIONS_PER_SESSION = 20;
export const MAX_OPTIONS_PER_QUESTION = 10;
export const MAX_TEXT_LENGTH = 500;
export const MAX_SESSION_TITLE_LENGTH = 100;
export const MAX_SESSION_DESCRIPTION_LENGTH = 500;

export const DEBOUNCE_DELAY = 300;
export const POLLING_INTERVAL = 5000; // For live updates

export const FEATURE_FLAGS = {
  AI_ANALYSIS: true,
  PDF_EXPORT: true,
  QR_CODE: true,
  LIVE_RESULTS: true,
  TEMPLATES: true,
  ADMIN_PANEL: false
};
