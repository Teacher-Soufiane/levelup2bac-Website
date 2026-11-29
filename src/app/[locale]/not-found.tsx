import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-6xl font-semibold text-navy-900">404</p>
      <p className="mt-3 text-muted">Page introuvable · الصفحة غير موجودة · Page not found</p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-navy-800 px-6 py-3 font-semibold text-white">
        Level UP 2BAC
      </Link>
    </div>
  );
}
