import { notFound } from "next/navigation";
import { getPolicyBySlug } from "@/lib/data/catalog";
import { getServerLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [policy, locale] = await Promise.all([getPolicyBySlug(slug), getServerLocale()]);
  if (!policy) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="rounded-2xl border border-[#E4E1D8] bg-white p-8 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151D42]">
          {locale === "ar" ? policy.title_ar : policy.title_en}
        </h1>
        <div className="prose prose-slate max-w-none text-sm sm:text-base text-[#5A6072] leading-relaxed whitespace-pre-line">
          {locale === "ar" ? policy.content_ar : policy.content_en}
        </div>
      </div>
    </div>
  );
}
