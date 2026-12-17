"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-extrabold text-[#151D42]">
        Something went wrong | حدث خطأ غير متوقع
      </h1>
      <p className="text-sm text-[#5A6072]">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-xl bg-[#1F2A5C] px-5 py-2.5 text-sm font-bold text-white"
      >
        Try Again | إعادة المحاولة
      </button>
    </div>
  );
}
