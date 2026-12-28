export type Page = { title: string; description: string; kind: string; body?: string; date?: string }
export type Brand = {
  key: string
  name: string
  domain: string
  homepageFundingUrl: string
  title: string
  eyebrow: string
  line1: string
  line2: string
  sub: string
  why: string
  example: string
  tip: string
  options: string
  products: string[][]
  faq: string[]
  email: string
  address: string
  links: string[][]
  contact: string
  apply: string
  blog: string
}
export type Site = {
  brand: Brand
  pages: Record<string, Page>
  mark: string
  reviewPhotos?: Record<string, string>
}
export const missing: Page = {
  title: 'Page not found',
  kind: 'missing',
  description: 'Return home to explore business funding.',
}
