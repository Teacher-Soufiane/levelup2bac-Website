import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { CONTACT_EMAIL, legalDoc } from "@/lib/legal/content";

/** Turns the contact address inside a sentence into a mail link. */
function withEmail(text: string) {
  const parts = text.split(CONTACT_EMAIL);
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a key={i} href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="font-medium text-crimson-600 underline underline-offset-2">
            {CONTACT_EMAIL}
          </a>,
          part,
        ],
  );
}

export function LegalPage({ kind, locale }: { kind: "privacy" | "terms"; locale: Locale }) {
  const doc = legalDoc(kind, locale);
  const t = getDictionary(locale).footer;
  const other = kind === "privacy" ? "terms" : "privacy";

  return (
    <div className="paper-grain">
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">{doc.title}</h1>
        <p className="mt-2 text-sm text-muted">{doc.updated}</p>

        <div className="mt-8 rounded-[var(--radius-card)] border border-line bg-white p-6 leading-relaxed text-navy-900 shadow-card sm:p-8">
          {doc.blocks.map((block, i) => {
            if ("h" in block) {
              return (
                <h2 key={i} className="mt-8 mb-3 text-xl font-semibold text-navy-900 first:mt-0">
                  {block.h}
                </h2>
              );
            }
            if ("p" in block) {
              return (
                <p key={i} className="my-3 first:mt-0">
                  {withEmail(block.p)}
                </p>
              );
            }
            return (
              <ul key={i} className="my-3 list-disc space-y-2 ps-6 marker:text-crimson-600">
                {block.ul.map((item, j) => (
                  <li key={j}>
                    {item.b && <strong className="font-semibold">{item.b}</strong>} {withEmail(item.t)}
                  </li>
                ))}
              </ul>
            );
          })}
        </div>

        <p className="mt-6 text-sm">
          <Link href={`/${locale}/${other}`} className="font-semibold text-crimson-600 underline-offset-2 hover:underline">
            {t[other]}
          </Link>
        </p>
      </article>
    </div>
  );
}
