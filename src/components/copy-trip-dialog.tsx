import { CopyPlus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { CheckBox } from "@/components/checkbox";
import { DateRangePicker } from "@/components/date-range-picker";
import { Field, FieldGroup } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { Input } from "@/components/ui/input";
import { getT } from "@/i18n/server";
import { copyTrip } from "@/lib/actions/copy-trip";
import { formatDate, formatDateRange } from "@/lib/dates";

const PARTS = ["plans", "bookings", "todos", "packing", "budget"] as const;

/**
 * Copy a trip to new dates, choosing what comes along. Used from the trip's banner and, as a template, from
 * the new trip page.
 */
export async function CopyTripDialog({
  trip,
  compact = false,
}: {
  trip: { id: string; name: string; startDate: Date; endDate: Date };
  /** A small outline button, for lists. */
  compact?: boolean;
}) {
  const t = await getT("copy");
  return (
    <FormDialog
      title={t("title", { name: trip.name })}
      description={t("description", { dates: formatDateRange(trip.startDate, trip.endDate, t.locale) })}
      icon={<CopyPlus />}
      triggerIcon={<CopyPlus />}
      triggerLabel={compact ? t("useAsTemplate") : <span className="sr-only sm:not-sr-only">{t("trigger")}</span>}
      triggerVariant="outline"
      triggerSize="sm"
      triggerClassName={compact ? "shrink-0" : "glass shrink-0 border-transparent"}
    >
      <ActionForm action={copyTrip.bind(null, trip.id)} submitLabel={t("submit")} submitIcon={<CopyPlus />}>
        <Field label={t("name")}>
          <Input name="name" defaultValue={t("defaultName", { name: trip.name })} minLength={2} maxLength={120} required />
        </Field>
        <DateRangePicker single label={t("startDate")} startName="startDate" defaultStart={formatDate(trip.startDate)} required />
        <FieldGroup label={t("bring")}>
          <div className="grid gap-2">
            {PARTS.map((part) => (
              <label key={part} className="flex items-start gap-3 rounded-2xl bg-surface p-3 text-sm">
                <CheckBox name={part} defaultChecked={part !== "bookings"} className="mt-0.5" />
                <span className="grid gap-0.5">
                  <span className="font-medium">{t(`parts.${part}.title`)}</span>
                  <span className="text-xs text-muted-foreground">{t(`parts.${part}.hint`)}</span>
                </span>
              </label>
            ))}
          </div>
        </FieldGroup>
        <p className="text-xs text-muted-foreground">{t("left")}</p>
      </ActionForm>
    </FormDialog>
  );
}
