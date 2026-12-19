"use client";

import { ActionForm } from "@/components/action-form";
import { CountriesPicker } from "@/components/countries-picker";
import { useT } from "@/i18n/client";
import { updatePassports } from "@/lib/actions/profile";

/** Which passports the traveler holds, so trips can show what each country asks of them. */
export function PassportsForm({ defaultValue }: { defaultValue: string[] }) {
  const t = useT("entry");
  return (
    <ActionForm action={updatePassports} submitLabel={t("passports.save")}>
      <CountriesPicker name="passportCountries" defaultValue={defaultValue} />
    </ActionForm>
  );
}
