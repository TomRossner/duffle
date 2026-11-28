"use client";

import Link from "next/link";
import { LostPage } from "@/components/lost-page";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { seasonToday } from "@/lib/season";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT("common");
  return (
    <LostPage
      season={seasonToday()}
      heading={t("error.heading")}
      body={t("error.body")}
      actions={
        <>
          <Button type="button" size="lg" onClick={() => reset()}>
            {t("tryAgain")}
          </Button>
          <Button nativeButton={false} size="lg" variant="outline" render={<Link href="/" />}>
            {t("goHome")}
          </Button>
        </>
      }
    />
  );
}
