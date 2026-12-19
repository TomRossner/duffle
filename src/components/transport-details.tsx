"use client";

import { Armchair, Building2, MapPin, Users, Wallet } from "lucide-react";
import { MemberTag } from "@/components/member-tag";
import { ConfirmationRow, DetailList, DetailRow, DirectionsSection, NotesRow, WhenPanel } from "@/components/plan-details";
import { useT } from "@/i18n/client";
import type { TransportMode } from "@/lib/constants";
import type { PlaceTarget } from "@/lib/place-links";

export type TransportDetailsData = {
  mode: TransportMode;
  operator: string | null;
  number: string | null;
  from: PlaceTarget;
  to: PlaceTarget | null;
  /** Local wall-clock times, stored as UTC. */
  departAt: Date;
  arriveAt: Date;
  confirmation: string | null;
  seats: string | null;
  notes: string | null;
  travelers: { userId: string; name: string; imageKey: string | null }[];
  /** The linked expense, already formatted. */
  cost: string | null;
};

/** Everything about one train, bus, ferry or rental car, for the dialog that opens from the schedule. */
export function TransportDetails({ transport }: { transport: TransportDetailsData }) {
  const t = useT("transport");
  const car = transport.mode === "CAR";
  const name = [transport.operator, transport.number].filter(Boolean).join(" ");
  return (
    <div className="grid gap-5">
      <WhenPanel
        start={transport.departAt}
        end={transport.arriveAt}
        startLabel={car ? t("form.pickUpTime") : t("form.departs")}
        endLabel={car ? t("form.dropOffTime") : t("form.arrives")}
      />
      <DetailList>
        <DetailRow icon={MapPin} label={car ? t("details.pickUpDropOff") : t("details.route")}>
          <bdi>{transport.from.name}</bdi>
          {transport.to ? (
            <>
              {" → "}
              <bdi>{transport.to.name}</bdi>
            </>
          ) : null}
        </DetailRow>
        {name ? (
          <DetailRow icon={Building2} label={car ? t("form.company") : t("form.operator")}>
            <bdi>{name}</bdi>
          </DetailRow>
        ) : null}
        {transport.travelers.length > 0 ? (
          <DetailRow icon={Users} label={car ? t("form.drivers") : t("form.travelers")}>
            <span className="flex flex-wrap gap-2 pt-0.5">
              {transport.travelers.map((traveler) => (
                <MemberTag key={traveler.userId} userId={traveler.userId} name={traveler.name} imageKey={traveler.imageKey} />
              ))}
            </span>
          </DetailRow>
        ) : null}
        {transport.seats ? (
          <DetailRow icon={Armchair} label={t("details.seats")}>
            {transport.seats}
          </DetailRow>
        ) : null}
        <ConfirmationRow code={transport.confirmation} />
        {transport.cost ? (
          <DetailRow icon={Wallet} label={t("details.cost")}>
            {transport.cost}
          </DetailRow>
        ) : null}
        <NotesRow notes={transport.notes} />
      </DetailList>
      <DirectionsSection
        places={[
          { label: car ? t("form.pickUp") : t("form.from"), place: transport.from },
          ...(transport.to ? [{ label: car ? t("form.dropOff") : t("form.to"), place: transport.to }] : []),
        ]}
        route={transport.to ? { from: transport.from, to: transport.to } : null}
      />
    </div>
  );
}
