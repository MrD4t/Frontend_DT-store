import { resolveAssetUrl } from './format';

export const SITE_URL = 'https://frontend-dt-store.thanhdat.fun';
export const DEFAULT_TITLE =
  'Siêu thị DT (DT FOOD) — Yến Sào & Rong Nho Khánh Hòa Chính Hãng';
export const DEFAULT_DESCRIPTION =
  'Siêu thị trực tuyến Công Ty Cổ Phần DT FOOD (DT GROUP): Yến sào chưng sẵn DTNest, KhaNest, Chè tổ yến cao cấp và Rong nho biển Okinawa Khánh Hòa đạt chuẩn ISO, HACCP, FDA.';
export const DEFAULT_OG_IMAGE = '/images/banner/rong-nho-va-yen-sao-thuong-hang.webp';

export interface PageMetadataInput {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'product' | 'article';
  robots?: string;
  path?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  const origin =
    typeof window !== 'undefined' && window.location.protocol.startsWith('http')
      ? window.location.origin
      : SITE_URL;
  return `${origin}${normalized}`;
}

/** Cập nhật title, canonical, Open Graph và Twitter metadata cho route hiện tại. */
export function applyPageMetadata(input: PageMetadataInput): void {
  if (typeof document === 'undefined') return;

  const title = input.title || DEFAULT_TITLE;
  const description = input.description || DEFAULT_DESCRIPTION;
  const path = input.path ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const canonicalUrl = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const resolvedImg = resolveAssetUrl(input.image || DEFAULT_OG_IMAGE);
  const absoluteImg = toAbsoluteUrl(resolvedImg);
  const type = input.type || 'website';
  const robots = input.robots || 'index, follow';

  document.title = title;
  upsertCanonical(canonicalUrl);

  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);

  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', absoluteImg);

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', absoluteImg);
}
