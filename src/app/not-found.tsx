import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <p className="text-5xl font-extrabold text-[#4B329B]">404</p>
      <h1 className="text-2xl font-extrabold text-[#151D42]">
        Page Not Found | الصفحة غير موجودة
      </h1>
      <p className="text-sm text-[#5A6072]">
        The page or component you are looking for could not be found on Zameel.
      </p>
      <div className="pt-2 flex justify-center gap-3">
        <Link href="/" className="rounded-xl bg-[#1F2A5C] px-5 py-2.5 text-sm font-bold text-white">
          Home | الرئيسية
        </Link>
        <Link href="/shop" className="rounded-xl border border-[#E4E1D8] bg-white px-5 py-2.5 text-sm font-bold">
          Shop | المتجر
        </Link>
      </div>
    </div>
  );
}
