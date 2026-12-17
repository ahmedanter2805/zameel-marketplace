import Image from "next/image";
import Link from "next/link";
import { getServerLocale } from "@/lib/i18n/server";

export default async function AboutPage() {
  const locale = await getServerLocale();

  const team = [
    { name: "Ahmed Khaled", id: "25050074" },
    { name: "Nayera Helal", id: "25050076" },
    { name: "Yaseen Mohamed", id: "25050095" },
    { name: "Kirolos Milad", id: "25050079" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-10">
      <div className="rounded-3xl bg-[#1F2A5C] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8">
        <Image
          src="/images/zameel-logo.png"
          alt="Zameel"
          width={96}
          height={96}
          className="rounded-full shrink-0"
        />
        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold">
            {locale === "ar" ? "عن منصة زميل | Zameel" : "About Zameel | زميل"}
          </h1>
          <p className="text-sm sm:text-base text-white/85 leading-relaxed">
            {locale === "ar"
              ? "زميل هي منصتك الجامعية لشراء مستلزمات المشاريع، وتأجير المعدات والأدوات، ومشاركة الأجهزة بين الطلاب. بدل ما تشتري كل أداة أو جهاز علشان تستخدمه في مشروع لفترة قصيرة، تقدر تلاقيه عند زميلك بسهولة وأمان."
              : "Zameel is a university-focused electronics store and peer equipment rental marketplace built so students can buy essential components, rent expensive instruments short-term, and share tools safely across campus."}
          </p>
          <p className="text-xs font-bold text-[#FFC857]">
            Share More. Spend Less. Build Together.
          </p>
        </div>
      </div>

      <div className="rounded-3xl overflow-hidden border border-[#E4E1D8] bg-white shadow-sm">
        <div className="p-4 sm:p-6 border-b border-[#E4E1D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#4B329B]">
              Innovation University — BAE-IU
            </p>
            <h2 className="text-lg font-extrabold text-[#151D42]">
              {locale === "ar"
                ? "مشروع طلاب كلية إدارة الأعمال والاقتصاد"
                : "Faculty of Business Administration and Economics"}
            </h2>
          </div>
        </div>
        <div className="relative h-52 sm:h-72 w-full">
          <Image
            src="/images/iu-banner.png"
            alt="Innovation University BAE-IU"
            fill
            className="object-cover object-top"
          />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#151D42]">
          {locale === "ar" ? "فريق مشروع زميل" : "Zameel Project Team"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {team.map((m) => (
            <div key={m.id} className="rounded-2xl border border-[#E4E1D8] bg-white p-5">
              <p className="font-extrabold text-base text-[#1F2A5C]">{m.name}</p>
              <p className="text-xs font-mono text-[#5A6072] mt-1">ID: {m.id}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex gap-3">
        <Link href="/shop" className="rounded-xl bg-[#1F2A5C] px-5 py-3 text-sm font-bold text-white">
          {locale === "ar" ? "تصفح المتجر" : "Explore Store"}
        </Link>
        <Link href="/rentals" className="rounded-xl bg-[#FFC857] px-5 py-3 text-sm font-bold text-[#151D42]">
          {locale === "ar" ? "تأجير المعدات" : "Rent Equipment"}
        </Link>
      </div>
    </div>
  );
}
