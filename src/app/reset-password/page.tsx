import { ActionForm } from "@/components/action-form";
import { AuthLink, AuthNotice, AuthShell } from "@/components/auth-shell";
import { Field } from "@/components/fields";
import { Input } from "@/components/ui/input";
import { getT } from "@/i18n/server";
import { resetPassword } from "@/lib/actions/auth";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const t = await getT("auth");

  return (
    <AuthShell
      title={t("reset.title")}
      description={t("reset.description")}
      google={false}
      footer={<AuthLink href="/forgot-password">{t("reset.requestNew")}</AuthLink>}
    >
      {token ? (
        <ActionForm action={resetPassword} submitLabel={t("reset.submit")}>
          <input type="hidden" name="token" value={token} />
          <Field label={t("newPassword")}>
            <Input name="password" type="password" autoComplete="new-password" minLength={8} required />
          </Field>
          <Field label={t("confirmPassword")}>
            <Input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
          </Field>
        </ActionForm>
      ) : (
        <AuthNotice tone="error">{t("reset.missing")}</AuthNotice>
      )}
    </AuthShell>
  );
}
