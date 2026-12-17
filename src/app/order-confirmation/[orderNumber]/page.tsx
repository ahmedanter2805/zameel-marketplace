import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/server";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const locale = await getServerLocale();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-5">
      <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
        <CheckCircle2 className="h-9 w-9" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
        {locale === "ar" ? "تم استلام طلبك بنجاح!" : "Order Confirmed!"}
      </h1>
      <p className="text-sm text-[#5A6072]">
        {locale === "ar" ? "رقم الطلب الخاص بك:" : "Your order reference number:"}
      </p>
      <div className="inline-block rounded-xl bg-[#F7F6F2] border border-[#E4E1D8] px-5 py-2.5 font-mono text-lg font-extrabold text-[#1F2A5C]">
        {decodeURIComponent(orderNumber)}
      </div>
      <div className="pt-4 flex flex-wrap justify-center gap-3">
        <Link
          href={`/track-order?order=${encodeURIComponent(orderNumber)}`}
          className="rounded-xl bg-[#1F2A5C] px-5 py-3 text-sm font-bold text-white"
        >
          {locale === "ar" ? "تتبع حالة الطلب" : "Track Order"}
        </Link>
        <Link
          href="/dashboard/orders"
          className="rounded-xl border border-[#E4E1D8] bg-white px-5 py-3 text-sm font-bold text-[#14192D]"
        >
          {locale === "ar" ? "طلباتي" : "My Orders"}
        </Link>
      </div>
    </div>
  );
}
