import type { Metadata } from "next";
import Link from "next/link";
import { LostPage } from "@/components/lost-page";
import { Button } from "@/components/ui/button";
import { getT } from "@/i18n/server";
import { seasonToday } from "@/lib/season";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT("common");
  return { title: `${t("notFound.title")} · Packstork` };
}

export default async function NotFound() {
  const t = await getT("common");
  return (
    <LostPage
      season={seasonToday()}
      eyebrow="404"
      heading={t("notFound.heading")}
      body={t("notFound.body")}
      actions={
        <Button nativeButton={false} size="lg" render={<Link href="/" />}>
          {t("goHome")}
        </Button>
      }
    />
  );
}
