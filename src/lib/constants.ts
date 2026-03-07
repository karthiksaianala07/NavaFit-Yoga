export const NAVAFIT_COLORS = {
  sageGreen: '#059669', // Vivid Emerald
  beige: '#FBBF24',     // Vivid Amber
  lavender: '#8B5CF6',  // Vivid Violet
  white: '#FFFFFF',
};

export const BRAND_NAME = 'NavaFit Yoga';

export const ROUTES = {
  home: '/',
  login: '/login',
  dashboard: '/dashboard',
  shop: '/shop',
  admin: '/admin',
};
export const ADMIN_EMAILS = (process.env.ADMIN_EMAIL || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

// Provide a placeholder number for the admin. Do not include the '+' sign, just the country code and number.
export const ADMIN_WHATSAPP_NUMBER = '919290835180';
