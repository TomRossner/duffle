import { redirect } from "next/navigation";
import { ActionForm, InlineAction } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { DateRangePicker } from "@/components/date-range-picker";
import { SignOutButton } from "@/components/sign-out-button";
import { getT } from "@/i18n/server";
import { confirmBirthDate } from "@/lib/actions/auth";
import { deleteAccount } from "@/lib/actions/profile";
import { formatDate } from "@/lib/dates";
import { safePath } from "@/lib/safe-path";
import { currentUser } from "@/lib/trip-access";

/** Where Google sign-in lands: new accounts give their birth date here, and everyone else goes straight on. */
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const destination = safePath((await searchParams).callbackUrl);
  const user = await currentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(destination)}`);
  if (!user.needsBirthDate) redirect(destination);

  const [t, tp, ta] = await Promise.all([getT("auth"), getT("profile"), getT("account")]);
  return (
    <AuthShell title={t("welcome.title")} description={t("welcome.description")} google={false}>
      <ActionForm action={confirmBirthDate} submitLabel={t("welcome.submit")} className="grid gap-4">
        <input type="hidden" name="callbackUrl" value={destination} />
        <DateRangePicker
          single
          label={tp("birthDate")}
          startName="birthDate"
          required
          min="1900-01-01"
          max={formatDate(new Date())}
          defaultStart=""
        />
      </ActionForm>
      <div className="grid gap-3 border-t pt-5">
        <p className="text-sm text-pretty text-muted-foreground">{t("welcome.leave")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <SignOutButton />
          <InlineAction
            action={deleteAccount}
            label={ta("deleteAccount")}
            variant="destructive"
            confirmMessage={ta("deleteMessage")}
          />
        </div>
      </div>
    </AuthShell>
  );
}
