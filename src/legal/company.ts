/**
 * Company and policy details used by every legal page.
 *
 * Values wrapped in [square brackets] are placeholders: they render highlighted
 * on the pages until replaced. Fill them in once here.
 */
export const COMPANY = {
  brand: 'Sideby',
  legalName: '[Company legal name]',
  legalForm: '[Legal form, e.g. SRL/BV]',
  address: '[Street and number, postcode, Brussels, Belgium]',
  enterpriseNumber: '[BCE/KBO enterprise number]',
  vatNumber: '[VAT number, or remove if not VAT-registered]',
  email: '[contact@your-domain]',
  privacyEmail: '[privacy@your-domain]',
  website: '[https://your-domain]',
  publisher: '[Name of the person responsible for publication]',
  minimumAge: 16,
  contactRetentionMonths: 12,
  lastUpdated: '11 December 2026',
} as const

export const HOSTING = {
  name: 'Amazon Web Services EMEA SARL',
  address: '38 Avenue John F. Kennedy, L-1855 Luxembourg',
  region: 'Frankfurt, Germany (eu-central-1)',
}

export const AUTHORITY = {
  name: 'Belgian Data Protection Authority (APD/GBA)',
  address: 'Rue de la Presse 35, 1000 Brussels, Belgium',
  url: 'https://www.dataprotectionauthority.be',
}

export const LEGAL_PAGES = [
  { href: '/privacy/', label: 'Privacy policy' },
  { href: '/terms/', label: 'Terms of use' },
  { href: '/cookies/', label: 'Cookie policy' },
  { href: '/legal-notice/', label: 'Legal notice' },
] as const
