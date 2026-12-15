export interface Gallery {
  thumbnail: string;
  gallery: string[];
}
export interface Product {
  productId: number;
  sortOrder: number;
  productName: string;
  productDescription: string;
  priceUSD: number;
  brandName: string;
  description: string;
  categories: string[];
  promotionTags: string[];
  discountLabel: string;
  promoLabel: string;
  labels: { ecoFriendly: string };
  images: { main: string; thumbnailImages: string[]; additional: Gallery[] };
  details: {
    sizes: string[];
    availableColors: string[];
    colorDescription: string;
    styleCode: string;
    targetGender: string;
    kidGender: string;
    kidsAge: { min: number; max: number }[];
    activityType: string;
    idealFor: string;
    highlight: { title: string; text: string; image: string }[];
  };
  recoveryStatus: 'reconstructed-demo';
  sourceNote: string;
}
export interface Catalog {
  products: Product[];
  source: 'sanity' | 'snapshot';
  authoritative: boolean;
}

const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string';
const nonempty = (v: unknown): v is string => text(v) && !!v.trim();
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every(nonempty);
const integer = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v);

export function mediaUrl(value: unknown): value is string {
  if (!nonempty(value)) return false;
  try {
    const url = new URL(value);
    return (
      url.origin === 'https://res.cloudinary.com' &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      /^\/dbs7ev5az\/image\/upload\/v\d+\/Nike%20Clone\/Products\//.test(
        url.pathname
      )
    );
  } catch {
    return false;
  }
}
export function validateProduct(value: unknown): value is Product {
  if (
    !record(value) ||
    !record(value.images) ||
    !record(value.details) ||
    !record(value.labels)
  )
    return false;
  const i = value.images,
    d = value.details,
    l = value.labels;
  return (
    integer(value.productId) &&
    value.productId > 0 &&
    integer(value.sortOrder) &&
    value.sortOrder >= 0 &&
    nonempty(value.productName) &&
    nonempty(value.productDescription) &&
    typeof value.priceUSD === 'number' &&
    Number.isFinite(value.priceUSD) &&
    value.priceUSD > 0 &&
    nonempty(value.brandName) &&
    nonempty(value.description) &&
    strings(value.categories) &&
    value.categories.length > 0 &&
    strings(value.promotionTags) &&
    text(value.discountLabel) &&
    text(value.promoLabel) &&
    text(l.ecoFriendly) &&
    mediaUrl(i.main) &&
    Array.isArray(i.thumbnailImages) &&
    i.thumbnailImages.every(mediaUrl) &&
    Array.isArray(i.additional) &&
    i.additional.length > 0 &&
    i.additional.every(
      (a) =>
        record(a) &&
        mediaUrl(a.thumbnail) &&
        Array.isArray(a.gallery) &&
        a.gallery.length > 0 &&
        a.gallery.every(mediaUrl)
    ) &&
    strings(d.sizes) &&
    d.sizes.length > 0 &&
    strings(d.availableColors) &&
    text(d.colorDescription) &&
    text(d.styleCode) &&
    text(d.targetGender) &&
    text(d.kidGender) &&
    Array.isArray(d.kidsAge) &&
    d.kidsAge.every(
      (a) =>
        record(a) &&
        integer(a.min) &&
        integer(a.max) &&
        a.min >= 0 &&
        a.max >= a.min
    ) &&
    text(d.activityType) &&
    text(d.idealFor) &&
    Array.isArray(d.highlight) &&
    d.highlight.every(
      (h) => record(h) && nonempty(h.title) && text(h.text) && mediaUrl(h.image)
    ) &&
    value.recoveryStatus === 'reconstructed-demo' &&
    nonempty(value.sourceNote)
  );
}
export function validateCatalog(value: unknown): Product[] {
  if (!Array.isArray(value) || !value.length || !value.every(validateProduct))
    throw new Error('Empty or invalid catalog');
  if (new Set(value.map((p) => p.productId)).size !== value.length)
    throw new Error('Duplicate product IDs');
  return [...value].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.productId - b.productId
  );
}
export async function resolveCatalog({
  source,
  snapshot,
  read
}: {
  source: string;
  snapshot: unknown;
  read: () => Promise<unknown>;
}): Promise<Catalog> {
  const fallback = validateCatalog(snapshot);
  if (source === 'sanity') {
    try {
      const remote = validateCatalog(await read());
      if (
        fallback.some((p) => !remote.some((r) => r.productId === p.productId))
      )
        throw new Error('Partial catalog');
      return { products: remote, source: 'sanity', authoritative: true };
    } catch {
      /* missing/unavailable CMS: use independent snapshot */
    }
  }
  return { products: fallback, source: 'snapshot', authoritative: false };
}
export function findProduct(
  products: Product[],
  name: string,
  id?: string | null
) {
  const normalized = name.trim().toLowerCase();
  const matches = products.filter(
    (p) => p.productName.trim().toLowerCase() === normalized
  );
  return id ? matches.find((p) => String(p.productId) === id) : matches[0];
}
