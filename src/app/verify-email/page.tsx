import { ActionForm } from "@/components/action-form";
import { AuthLink, AuthNotice, AuthShell } from "@/components/auth-shell";
import { getT } from "@/i18n/server";
import { verifyEmail } from "@/lib/actions/auth";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const t = await getT("auth");

  return (
    <AuthShell
      title={t("verify.title")}
      description={t("verify.description")}
      google={false}
      footer={<AuthLink href="/login">{t("forgot.backToSignIn")}</AuthLink>}
    >
      {token ? (
        <ActionForm action={verifyEmail} submitLabel={t("verify.submit")}>
          <input type="hidden" name="token" value={token} />
        </ActionForm>
      ) : (
        <AuthNotice tone="error">{t("verify.missing")}</AuthNotice>
      )}
    </AuthShell>
  );
}
