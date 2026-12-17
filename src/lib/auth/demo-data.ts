import {
  FALLBACK_BRANDS,
  FALLBACK_CATEGORIES,
  FALLBACK_EQUIPMENT,
  FALLBACK_POLICIES,
  FALLBACK_PRODUCTS,
} from "@/lib/data/catalog-fallback";
import type { DemoUserSession } from "./demo-session";

export function getDemoDashboardData(user: DemoUserSession) {
  return {
    mode: "presentation_demo",
    profile: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      student_id: user.student_id,
      verification_status: user.verification_status,
      role: user.role,
    },
    orders: [
      {
        id: "demo-ord-1",
        order_number: "ZML-261217-A104",
        status: "confirmed",
        payment_method: "cod",
        total_piasters: 62000,
        created_at: new Date().toISOString(),
      },
    ],
    myBookings: [
      {
        id: "demo-rnt-1",
        booking_number: "RNT-261217-S209",
        start_date: "2026-12-20",
        end_date: "2026-12-22",
        rental_days: 3,
        status: "confirmed",
        total_piasters: 228750,
      },
    ],
    receivedRequests: [
      {
        id: "demo-req-1",
        booking_number: "RNT-261217-P311",
        start_date: "2026-12-24",
        end_date: "2026-12-25",
        total_piasters: 45750,
        status: "pending",
      },
    ],
    listings: [
      {
        id: "demo-lst-1",
        title_en: "8-Channel 24MHz USB Logic Analyzer (SPI / I2C / UART)",
        title_ar: "محلل إشارات رقمي 8 قنوات USB لفحص SPI وI2C",
        daily_rate_piasters: 7500,
        review_status: "approved",
        admin_feedback: null,
      },
    ],
    addresses: [
      {
        id: "demo-addr-1",
        label: "Innovation University Campus",
        governorate: "Cairo",
        city: "New Cairo",
        street_address: "BAE-IU Building, Gate 2",
      },
    ],
    notifications: [
      {
        id: "demo-notif-1",
        title_en: "University Verification Approved",
        title_ar: "تم توثيق حسابك الجامعي بنجاح",
        body_en: "Your student ID was verified. You can now rent and list equipment.",
        body_ar: "تمت مراجعة كارنيهك الجامعي بنجاح ويمكنك الآن التأجير وإضافة معداتك.",
      },
    ],
    tickets: [],
  };
}

export function getDemoAdminOverview() {
  return {
    mode: "presentation_demo",
    metrics: {
      totalUsers: 48,
      verifiedUsers: 41,
      totalProducts: FALLBACK_PRODUCTS.length,
      totalOrders: 19,
      activeBookings: 6,
      pendingListings: 2,
      totalRevenuePiasters: 1845000,
      rentalRevenuePiasters: 540000,
    },
    profiles: [
      {
        id: "00000000-0000-0000-0000-000000000101",
        full_name: "Kirolos Milad",
        email: "student@zameel.edu.eg",
        role: "student",
        verification_status: "verified",
        account_status: "active",
      },
      {
        id: "00000000-0000-0000-0000-000000000102",
        full_name: "Yaseen Mohamed",
        email: "yaseen@zameel.edu.eg",
        role: "student",
        verification_status: "verified",
        account_status: "active",
      },
      {
        id: "00000000-0000-0000-0000-000000000103",
        full_name: "Nayera Helal",
        email: "nayera@zameel.edu.eg",
        role: "student",
        verification_status: "pending",
        account_status: "active",
      },
    ],
    products: FALLBACK_PRODUCTS,
    categories: FALLBACK_CATEGORIES,
    brands: FALLBACK_BRANDS,
    orders: [
      {
        id: "demo-ord-1",
        order_number: "ZML-261217-A104",
        full_name: "Kirolos Milad",
        status: "confirmed",
        total_piasters: 62000,
      },
      {
        id: "demo-ord-2",
        order_number: "ZML-261217-B219",
        full_name: "Nayera Helal",
        status: "processing",
        total_piasters: 89000,
      },
    ],
    equipment: FALLBACK_EQUIPMENT,
    bookings: [
      {
        id: "demo-rnt-1",
        booking_number: "RNT-261217-S209",
        start_date: "2026-12-20",
        end_date: "2026-12-22",
        status: "confirmed",
      },
      {
        id: "demo-rnt-2",
        booking_number: "RNT-261217-P311",
        start_date: "2026-12-24",
        end_date: "2026-12-25",
        status: "pending",
      },
    ],
    studentListings: [
      {
        id: "demo-sl-1",
        title_en: "Saleae 8CH Logic Analyzer",
        title_ar: "محلل إشارات رقمي 8 قنوات",
        daily_rate_piasters: 7500,
        review_status: "pending_review",
      },
      {
        id: "demo-sl-2",
        title_en: "Arduino + CNC Stepper Test Rig",
        title_ar: "طقم اختبار CNC بأردوينو",
        daily_rate_piasters: 9000,
        review_status: "approved",
      },
    ],
    policies: FALLBACK_POLICIES,
    siteSettings: [
      {
        key: "announcement_bar",
        value: {
          enabled: true,
          text_en:
            "Free campus pickup at Innovation University & Cairo University Hubs — Use code ZAMEEL10 for 10% off your first order!",
          text_ar:
            "استلام مجاني من نقاط الحرم الجامعي بجامعة الابتكار وجامعة القاهرة — استخدم كود ZAMEEL10 لخصم 10% على طلبك الأول!",
        },
      },
    ],
    auditLogs: [
      {
        id: "audit-1",
        created_at: new Date().toISOString(),
        action: "approve_student_listing",
        entity_type: "student_listing",
        entity_id: "demo-sl-2",
      },
    ],
  };
}
