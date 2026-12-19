import { ActionForm } from "@/components/action-form";
import { AuthLink, AuthShell } from "@/components/auth-shell";
import { Field } from "@/components/fields";
import { Input } from "@/components/ui/input";
import { getT } from "@/i18n/server";
import { requestPasswordReset } from "@/lib/actions/auth";

export default async function ForgotPasswordPage() {
  const t = await getT("auth");
  return (
    <AuthShell
      title={t("forgot.title")}
      description={t("forgot.description")}
      google={false}
      footer={<AuthLink href="/login">{t("forgot.backToSignIn")}</AuthLink>}
    >
      <ActionForm action={requestPasswordReset} messageAsText submitLabel={t("forgot.submit")}>
        <Field label={t("email")}>
          <Input name="email" type="email" autoComplete="email" required />
        </Field>
      </ActionForm>
    </AuthShell>
  );
}
