export type Locale = "ar" | "en";

export type UserRole = "student" | "moderator" | "admin";
export type VerificationStatus = "pending" | "verified" | "rejected" | "needs_info";
export type AccountStatus = "active" | "suspended";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready_for_pickup"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type BookingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "awaiting_payment"
  | "confirmed"
  | "active"
  | "returned"
  | "completed"
  | "cancelled"
  | "disputed";

export type ListingReviewStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | "changes_requested"
  | "suspended";

export interface Category {
  id: string;
  parent_id: string | null;
  scope: "shop" | "rental" | "both";
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string | null;
  description_ar: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Brand {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  title_en: string;
  title_ar: string;
  attributes: Record<string, string>;
  price_piasters: number;
  compare_at_piasters: number | null;
  is_active: boolean;
  stock?: number;
}

export interface ProductImage {
  id: string;
  url: string;
  alt_en: string | null;
  alt_ar: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  brand_id: string | null;
  sku: string;
  slug: string;
  name_en: string;
  name_ar: string;
  short_desc_en: string | null;
  short_desc_ar: string | null;
  description_en: string | null;
  description_ar: string | null;
  price_piasters: number;
  compare_at_piasters: number | null;
  specs: Record<string, string>;
  features_en: string[];
  features_ar: string[];
  delivery_info_en: string | null;
  delivery_info_ar: string | null;
  is_featured: boolean;
  is_active: boolean;
  is_archived: boolean;
  rating_avg: number;
  rating_count: number;
  sales_count: number;
  category?: Category | null;
  brand?: Brand | null;
  images: ProductImage[];
  variants: ProductVariant[];
  stock_on_hand: number;
}

export interface EquipmentImage {
  id: string;
  url: string;
  alt_en: string | null;
  alt_ar: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface Equipment {
  id: string;
  owner_id: string | null;
  owner_type: "platform" | "student";
  source_student_listing_id: string | null;
  category_id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  specs: Record<string, string>;
  daily_rate_piasters: number;
  hourly_rate_piasters: number | null;
  deposit_piasters: number;
  condition_status: "new" | "like_new" | "good" | "fair";
  verification_status: "verified" | "pending";
  pickup_location_en: string;
  pickup_location_ar: string;
  rental_conditions_en: string | null;
  rental_conditions_ar: string | null;
  min_rental_days: number;
  max_rental_days: number;
  is_available: boolean;
  is_active: boolean;
  rating_avg: number;
  rating_count: number;
  category?: Category | null;
  images: EquipmentImage[];
  owner_name?: string | null;
  owner_university_en?: string | null;
  owner_university_ar?: string | null;
  owner_verified?: boolean;
}

export interface BookedRange {
  start_date: string;
  end_date: string;
  reason?: string | null;
}

export interface University {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  city_en: string;
  city_ar: string;
}

export interface Faculty {
  id: string;
  university_id: string;
  name_en: string;
  name_ar: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  university_id: string | null;
  faculty_id: string | null;
  student_id: string | null;
  graduation_year: number | null;
  avatar_url: string | null;
  role: UserRole;
  account_status: AccountStatus;
  verification_status: VerificationStatus;
  verification_notes: string | null;
  preferred_locale: Locale;
}

export interface Review {
  id: string;
  user_id: string;
  target_type: "product" | "equipment";
  rating: number;
  title: string | null;
  comment: string;
  is_verified_transaction: boolean;
  moderation_status: "published" | "hidden" | "reported";
  created_at: string;
  author_name?: string;
}

export interface Policy {
  slug: string;
  title_en: string;
  title_ar: string;
  content_en: string;
  content_ar: string;
  updated_at?: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question_en: string;
  question_ar: string;
  answer_en: string;
  answer_ar: string;
  sort_order: number;
}

export interface CartItemClient {
  id?: string;
  product_id: string;
  variant_id: string | null;
  quantity: number;
  product: Product;
  variant?: ProductVariant | null;
}
