import { getFaqs } from "@/lib/data/catalog";
import { getServerLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const [faqs, locale] = await Promise.all([getFaqs(), getServerLocale()]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-[#151D42]">
        {locale === "ar" ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
      </h1>
      <div className="space-y-4">
        {faqs.map((faq) => (
          <details
            key={faq.id}
            className="rounded-2xl border border-[#E4E1D8] bg-white p-5 group"
            open
          >
            <summary className="font-extrabold text-base text-[#1F2A5C] cursor-pointer">
              {locale === "ar" ? faq.question_ar : faq.question_en}
            </summary>
            <p className="mt-3 text-sm text-[#5A6072] leading-relaxed">
              {locale === "ar" ? faq.answer_ar : faq.answer_en}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
