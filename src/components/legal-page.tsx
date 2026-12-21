import Link from "next/link";
import { LanguagePicker } from "@/components/language-picker";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { INTL_LOCALES } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { richText, type RichValues } from "@/i18n/translate";
import { LEGAL_TEXTS } from "@/legal";
import { LEGAL, LEGAL_UPDATED, legalIsDraft } from "@/lib/legal";

/** The Privacy or Terms page, in the reader's language (src/legal). */
export async function LegalPage({ page }: { page: "privacy" | "terms" }) {
  const locale = await getLocale();
  const text = LEGAL_TEXTS[locale];
  const document = text[page];
  const date = LEGAL_UPDATED.toLocaleDateString(INTL_LOCALES[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const country = LEGAL.country ? new Intl.DisplayNames(INTL_LOCALES[locale], { type: "region" }).of(LEGAL.country) : null;
  const values: RichValues = {
    b: (chunks) => <strong>{chunks}</strong>,
    privacy: (chunks) => <Link href="/privacy">{chunks}</Link>,
    terms: (chunks) => <Link href="/terms">{chunks}</Link>,
    googlePrivacy: (chunks) => <a href="https://policies.google.com/privacy">{chunks}</a>,
    mapsTerms: (chunks) => <a href="https://maps.google.com/help/terms_maps/">{chunks}</a>,
    operator: LEGAL.operator ? <bdi>{LEGAL.operator}</bdi> : <Missing>{text.missing.operator}</Missing>,
    email: LEGAL.email ? <a href={`mailto:${LEGAL.email}`} dir="ltr">{LEGAL.email}</a> : <Missing>{text.missing.email}</Missing>,
    country: country ?? <Missing>{text.missing.country}</Missing>,
  };

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link href="/" className="rounded-md outline-none focus-visible:ring-4 focus-visible:ring-ring/30">
          <Wordmark />
        </Link>
        <LanguagePicker compact />
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-6 pb-12 sm:pt-10 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
        {legalIsDraft ? (
          <p role="note" className="mb-8 rounded-2xl bg-cta/15 px-4 py-3 text-sm font-medium">
            {text.draft}
          </p>
        ) : null}
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance break-words hyphens-auto sm:text-4xl">{document.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{richText(text.updated, { date })}</p>
        {text.translationNote ? <p className="mt-1 text-sm text-muted-foreground">{text.translationNote}</p> : null}
        <p className="mt-6 text-lg text-pretty">{richText(document.intro, values)}</p>
        <div className="mt-10 grid gap-10">
          {document.sections.map((section) => (
            <section key={section.title} className="grid gap-3 leading-relaxed">
              <h2 className="font-heading text-xl font-semibold tracking-tight">{section.title}</h2>
              {section.body.map((block, index) =>
                typeof block === "string" ? (
                  <p key={index}>{richText(block, values)}</p>
                ) : (
                  <ul key={index} className="grid list-disc gap-2 ps-5">
                    {block.map((point) => (
                      <li key={point} className="ps-1">
                        {richText(point, values)}
                      </li>
                    ))}
                  </ul>
                ),
              )}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export async function legalMetadata(page: "privacy" | "terms") {
  const { title, description } = LEGAL_TEXTS[await getLocale()][page];
  return { title: `${title} · Packstork`, description };
}

function Missing({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-cta/30 px-1 text-foreground">[{children}]</mark>;
}
