import { Pencil, Trash2 } from "lucide-react";
import { InlineAction } from "@/components/action-form";
import { BannerPicker } from "@/components/banner-picker";
import { CountriesPicker } from "@/components/countries-picker";
import { Field, FieldGroup } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { IconTile } from "@/components/icon-tile";
import { TripDatesFields } from "@/components/trip-dates-fields";
import { TripDetailsForm } from "@/components/trip-details-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getT } from "@/i18n/server";
import { deleteTrip, updateTrip } from "@/lib/actions/trips";
import { formatDate } from "@/lib/dates";
import { isSeason, type Season } from "@/lib/season";

/** The banner's Edit trip button: the trip's name, dates, countries, note and banner, plus deleting it for admins. */
export async function EditTripDialog({
  trip,
  isAdmin,
  datedPlans,
  automaticSeason,
}: {
  trip: {
    id: string;
    name: string;
    startDate: Date;
    endDate: Date;
    countries: string[];
    coverNote: string | null;
    banner: string | null;
  };
  isAdmin: boolean;
  datedPlans: number;
  /** The season the banner shows when no one has chosen one. */
  automaticSeason: Season;
}) {
  const t = await getT("trips");

  return (
    <FormDialog
      title={t("overview.editTitle")}
      icon={<Pencil />}
      // Icon-only on phones, where the banner's title needs the room.
      triggerLabel={<span className="sr-only sm:not-sr-only">{t("home.editTrip")}</span>}
      triggerVariant="outline"
      triggerSize="sm"
      triggerClassName="glass shrink-0 border-transparent"
    >
      <TripDetailsForm
        action={updateTrip.bind(null, trip.id)}
        submitLabel={t("overview.saveDetails")}
        startDate={formatDate(trip.startDate)}
        datedPlans={datedPlans}
      >
        <Field label={t("overview.name")}>
          <Input name="name" defaultValue={trip.name} required />
        </Field>
        <TripDatesFields defaultStart={formatDate(trip.startDate)} defaultEnd={formatDate(trip.endDate)} />
        <FieldGroup label={t("overview.countries")}>
          <CountriesPicker defaultValue={trip.countries} />
        </FieldGroup>
        <Field label={t("overview.note")}>
          <Textarea name="coverNote" defaultValue={trip.coverNote ?? ""} rows={3} />
        </Field>
        <FieldGroup label={t("overview.banner")}>
          <BannerPicker defaultValue={isSeason(trip.banner) ? trip.banner : null} automatic={automaticSeason} />
        </FieldGroup>
      </TripDetailsForm>
      {isAdmin ? (
        <div className="mt-6 grid gap-3 rounded-2xl bg-destructive/[0.06] p-4 ring-1 ring-destructive/15">
          <div className="flex items-start gap-3">
            <IconTile tone="bg-destructive/10 text-destructive" size="sm">
              <Trash2 />
            </IconTile>
            <div className="grid gap-0.5">
              <p className="font-medium">{t("home.dangerZone")}</p>
              <p className="text-sm text-muted-foreground">{t("home.dangerHint")}</p>
            </div>
          </div>
          <InlineAction
            action={deleteTrip.bind(null, trip.id)}
            label={t("overview.deleteTrip")}
            variant="destructive"
            confirmMessage={t("overview.confirmDelete", { name: trip.name })}
            fullWidth
          />
        </div>
      ) : null}
    </FormDialog>
  );
}
