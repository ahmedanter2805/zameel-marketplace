import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  BookedRange,
  Brand,
  Category,
  Equipment,
  FaqItem,
  Policy,
  Product,
  Review,
  University,
} from "@/lib/types";
import {
  FALLBACK_BRANDS,
  FALLBACK_CATEGORIES,
  FALLBACK_EQUIPMENT,
  FALLBACK_FAQS,
  FALLBACK_POLICIES,
  FALLBACK_PRODUCTS,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_UNIVERSITIES,
} from "./catalog-fallback";

export async function getSiteSettings() {
  if (!isSupabaseConfigured()) {
    return { isLive: false, settings: FALLBACK_SITE_SETTINGS };
  }
  const supabase = await createClient();
  if (!supabase) return { isLive: false, settings: FALLBACK_SITE_SETTINGS };

  const { data, error } = await supabase.from("site_settings").select("key, value");
  if (error || !data || data.length === 0) {
    return { isLive: true, settings: FALLBACK_SITE_SETTINGS };
  }

  const merged = { ...FALLBACK_SITE_SETTINGS } as Record<string, unknown>;
  for (const row of data) {
    merged[row.key] = row.value;
  }
  return { isLive: true, settings: merged as typeof FALLBACK_SITE_SETTINGS };
}

export async function getCategories(scope?: "shop" | "rental"): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return scope
      ? FALLBACK_CATEGORIES.filter((c) => c.scope === scope || c.scope === "both")
      : FALLBACK_CATEGORIES;
  }
  const supabase = await createClient();
  if (!supabase) return FALLBACK_CATEGORIES;

  let query = supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (scope) {
    query = query.in("scope", [scope, "both"]);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) return FALLBACK_CATEGORIES;
  return data as Category[];
}

export async function getBrands(): Promise<Brand[]> {
  if (!isSupabaseConfigured()) return FALLBACK_BRANDS;
  const supabase = await createClient();
  if (!supabase) return FALLBACK_BRANDS;

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .eq("is_active", true)
    .order("name_en", { ascending: true });
  if (error || !data || data.length === 0) return FALLBACK_BRANDS;
  return data as Brand[];
}

export async function getUniversities(): Promise<University[]> {
  if (!isSupabaseConfigured()) return FALLBACK_UNIVERSITIES;
  const supabase = await createClient();
  if (!supabase) return FALLBACK_UNIVERSITIES;

  const { data, error } = await supabase
    .from("universities")
    .select("*")
    .eq("is_active", true)
    .order("name_en", { ascending: true });
  if (error || !data || data.length === 0) return FALLBACK_UNIVERSITIES;
  return data as University[];
}

function normalizeProduct(row: Record<string, unknown>): Product {
  const images = Array.isArray(row.product_images) ? row.product_images : [];
  const variants = Array.isArray(row.product_variants) ? row.product_variants : [];
  const invList = Array.isArray(row.inventory) ? row.inventory : [];
  const totalStock = invList.reduce(
    (sum: number, inv: Record<string, unknown>) =>
      sum + Math.max(0, Number(inv.quantity_on_hand ?? 0) - Number(inv.quantity_reserved ?? 0)),
    0
  );

  return {
    ...(row as unknown as Product),
    images: images as Product["images"],
    variants: variants as Product["variants"],
    stock_on_hand: totalStock,
  };
}

export async function getProducts(filters?: {
  categorySlug?: string;
  brandSlug?: string;
  search?: string;
  featuredOnly?: boolean;
  inStockOnly?: boolean;
  maxPricePiasters?: number;
  sort?: "newest" | "popular" | "price_asc" | "price_desc" | "relevance";
}): Promise<Product[]> {
  const applyLocalFilters = (list: Product[]) => {
    let out = [...list];
    if (filters?.featuredOnly) out = out.filter((p) => p.is_featured);
    if (filters?.categorySlug) {
      const cat = FALLBACK_CATEGORIES.find((c) => c.slug === filters.categorySlug);
      if (cat) {
        out = out.filter((p) => p.category_id === cat.id || p.category?.slug === filters.categorySlug);
      }
    }
    if (filters?.brandSlug) {
      const br = FALLBACK_BRANDS.find((b) => b.slug === filters.brandSlug);
      if (br) out = out.filter((p) => p.brand_id === br.id || p.brand?.slug === filters.brandSlug);
    }
    if (filters?.search) {
      const q = filters.search.trim().toLowerCase();
      out = out.filter(
        (p) =>
          p.name_en.toLowerCase().includes(q) ||
          p.name_ar.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.short_desc_en ?? "").toLowerCase().includes(q) ||
          (p.short_desc_ar ?? "").toLowerCase().includes(q)
      );
    }
    if (filters?.inStockOnly) out = out.filter((p) => p.stock_on_hand > 0);
    if (filters?.maxPricePiasters && filters.maxPricePiasters > 0) {
      out = out.filter((p) => p.price_piasters <= filters.maxPricePiasters!);
    }
    if (filters?.sort === "price_asc") out.sort((a, b) => a.price_piasters - b.price_piasters);
    else if (filters?.sort === "price_desc") out.sort((a, b) => b.price_piasters - a.price_piasters);
    else if (filters?.sort === "popular") out.sort((a, b) => b.sales_count - a.sales_count);
    return out;
  };

  if (!isSupabaseConfigured()) {
    return applyLocalFilters(FALLBACK_PRODUCTS);
  }
  const supabase = await createClient();
  if (!supabase) return applyLocalFilters(FALLBACK_PRODUCTS);

  const { data, error } = await supabase
    .from("products")
    .select(
      `*,
      category:categories(*),
      brand:brands(*),
      product_images(*),
      product_variants(*),
      inventory(*)`
    )
    .eq("is_active", true)
    .eq("is_archived", false)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return applyLocalFilters(FALLBACK_PRODUCTS);
  }

  let products = data.map((r) => normalizeProduct(r as Record<string, unknown>));
  if (filters?.featuredOnly) products = products.filter((p) => p.is_featured);
  if (filters?.categorySlug) {
    products = products.filter((p) => p.category?.slug === filters.categorySlug);
  }
  if (filters?.brandSlug) {
    products = products.filter((p) => p.brand?.slug === filters.brandSlug);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name_en.toLowerCase().includes(q) ||
        p.name_ar.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }
  if (filters?.inStockOnly) products = products.filter((p) => p.stock_on_hand > 0);
  if (filters?.maxPricePiasters && filters.maxPricePiasters > 0) {
    products = products.filter((p) => p.price_piasters <= filters.maxPricePiasters!);
  }
  if (filters?.sort === "price_asc") products.sort((a, b) => a.price_piasters - b.price_piasters);
  else if (filters?.sort === "price_desc") products.sort((a, b) => b.price_piasters - a.price_piasters);
  else if (filters?.sort === "popular") products.sort((a, b) => b.sales_count - a.sales_count);

  return products;
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  related: Product[];
  reviews: Review[];
}> {
  const all = await getProducts();
  const product = all.find((p) => p.slug === slug) ?? null;
  if (!product) return { product: null, related: [], reviews: [] };

  const related = all
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  let reviews: Review[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", product.id)
        .eq("moderation_status", "published")
        .order("created_at", { ascending: false });
      if (data) reviews = data as Review[];
    }
  }

  return { product, related, reviews };
}

export async function getEquipmentList(filters?: {
  ownerType?: "platform" | "student";
  categorySlug?: string;
  search?: string;
  availableOnly?: boolean;
}): Promise<Equipment[]> {
  const filterLocally = (list: Equipment[]) => {
    let out = [...list];
    if (filters?.ownerType) out = out.filter((e) => e.owner_type === filters.ownerType);
    if (filters?.availableOnly) out = out.filter((e) => e.is_available);
    if (filters?.categorySlug) {
      const cat = FALLBACK_CATEGORIES.find((c) => c.slug === filters.categorySlug);
      if (cat) out = out.filter((e) => e.category_id === cat.id || e.category?.slug === filters.categorySlug);
    }
    if (filters?.search) {
      const q = filters.search.trim().toLowerCase();
      out = out.filter(
        (e) =>
          e.name_en.toLowerCase().includes(q) ||
          e.name_ar.toLowerCase().includes(q) ||
          e.description_en.toLowerCase().includes(q)
      );
    }
    return out;
  };

  if (!isSupabaseConfigured()) {
    return filterLocally(FALLBACK_EQUIPMENT);
  }
  const supabase = await createClient();
  if (!supabase) return filterLocally(FALLBACK_EQUIPMENT);

  const { data, error } = await supabase
    .from("equipment")
    .select("*, category:categories(*), equipment_images(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return filterLocally(FALLBACK_EQUIPMENT);
  }

  const normalized: Equipment[] = data.map((row: Record<string, unknown>) => ({
    ...(row as unknown as Equipment),
    images: Array.isArray(row.equipment_images) ? (row.equipment_images as Equipment["images"]) : [],
  }));

  return filterLocally(normalized);
}

export async function getEquipmentBySlug(slug: string): Promise<{
  equipment: Equipment | null;
  bookedRanges: BookedRange[];
  reviews: Review[];
}> {
  const all = await getEquipmentList();
  const equipment = all.find((e) => e.slug === slug) ?? null;
  if (!equipment) return { equipment: null, bookedRanges: [], reviews: [] };

  let bookedRanges: BookedRange[] = [];
  let reviews: Review[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const [{ data: blocks }, { data: bookings }, { data: revData }] = await Promise.all([
        supabase
          .from("equipment_availability")
          .select("start_date, end_date, reason")
          .eq("equipment_id", equipment.id),
        supabase
          .from("equipment_booked_dates")
          .select("start_date, end_date, status")
          .eq("equipment_id", equipment.id),
        supabase
          .from("reviews")
          .select("*")
          .eq("equipment_id", equipment.id)
          .eq("moderation_status", "published")
          .order("created_at", { ascending: false }),
      ]);

      bookedRanges = [
        ...((blocks ?? []) as BookedRange[]),
        ...((bookings ?? []).map((b: Record<string, unknown>) => ({
          start_date: String(b.start_date),
          end_date: String(b.end_date),
          reason: String(b.status ?? "booked"),
        })) as BookedRange[]),
      ];
      if (revData) reviews = revData as Review[];
    }
  }

  return { equipment, bookedRanges, reviews };
}

export async function getPolicyBySlug(slug: string): Promise<Policy | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase.from("policies").select("*").eq("slug", slug).single();
      if (data) return data as Policy;
    }
  }
  return FALLBACK_POLICIES.find((p) => p.slug === slug) ?? null;
}

export async function getFaqs(): Promise<FaqItem[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase
        .from("faqs")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) return data as FaqItem[];
    }
  }
  return FALLBACK_FAQS;
}
