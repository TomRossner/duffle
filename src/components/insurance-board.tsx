"use client";

import { EmptyState } from "@/components/empty-state";
import { useState, type ComponentProps } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { CircleAlert, CircleCheck, EllipsisVertical, FileText, Hash, Pencil, Plus, Receipt, Shield, StickyNote, Trash2, X } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { DocumentFileField, type FileReader } from "@/components/document-file-field";
import { CostFields, Field, Select } from "@/components/fields";
import { CopyButton } from "@/components/copy-button";
import { MemberTag } from "@/components/member-tag";
import { PageHeader } from "@/components/page-header";
import { StoredImage } from "@/components/stored-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createPolicy, deletePolicy, scanPolicy, updatePolicy } from "@/lib/actions/insurance";
import { INSURANCE_TYPES } from "@/lib/constants";
import { useLocale, useT } from "@/i18n/client";
import type { Translator } from "@/i18n/translate";
import { cn, formatMoney } from "@/lib/utils";

const menuItemClass =
  "menu-item";

type Member = { id: string; name: string };

export type InsurancePolicyItem = {
  id: string;
  provider: string;
  type: string;
  policyNumber: string | null;
  startDate: string;
  endDate: string;
  startLabel: string;
  endLabel: string;
  notes: string | null;
  userId: string;
  userName: string;
  userImageKey: string | null;
  imageKey: string | null;
  imageMimeType: string | null;
  amount: string | null;
  currency: string | null;
};

function useTypeLabel() {
  const tLabels = useT("labels");
  return (type: string) =>
    tLabels.dynamic(`insuranceTypes.${type}`, undefined, type.charAt(0) + type.slice(1).toLowerCase());
}

function isPdf(mimeType?: string | null) {
  return mimeType === "application/pdf";
}

function policyReader(tripId: string, t: Translator<"insurance">): FileReader {
  return {
    read: scanPolicy.bind(null, tripId),
    fields: [
      { name: "provider", label: t("reader.insurer") },
      { name: "type", label: t("reader.type") },
      { name: "policyNumber", label: t("reader.policyNumber") },
      { name: "userId", label: t("reader.traveler") },
      { name: "startDate", label: t("reader.startDate") },
      { name: "endDate", label: t("reader.endDate") },
      { name: "amount", label: t("reader.cost") },
      { name: "currency", label: t("reader.currency") },
    ],
    hint: t("reader.hint"),
    nothingFound: t("reader.nothing"),
    // The dates and traveler start out filled with the trip's, so let the policy replace them.
    replaceDefaults: true,
  };
}

/** A PDF opens in the browser's own viewer; the app can't frame it in-page. */
function PolicyPdfLink({ imageKey }: { imageKey: string }) {
  const t = useT("insurance");
  return (
    <a
      href={`/api/files/${imageKey}`}
      target="_blank"
      rel="noopener noreferrer"
      className="tone-sky flex w-fit items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-opacity hover:opacity-85"
    >
      <FileText className="size-4 text-[var(--tone-icon)]" />
      {t("openPdf")}
    </a>
  );
}

function PolicyImageField({
  tripId,
  imageKey,
  imageMimeType,
  provider,
}: {
  tripId: string;
  imageKey?: string | null;
  imageMimeType?: string | null;
  provider?: string;
}) {
  const t = useT("insurance");
  const [removed, setRemoved] = useState(false);
  const showing = Boolean(imageKey) && !removed;

  return (
    <div className="grid gap-3">
      {showing && imageKey ? (
        <div className="grid gap-2">
          {isPdf(imageMimeType) ? (
            <PolicyPdfLink imageKey={imageKey} />
          ) : (
            <StoredImage
              src={`/api/files/${imageKey}`}
              alt={provider ? t("imageAlt", { provider }) : t("imageAltGeneric")}
              className="max-h-48 rounded-lg bg-muted/40 object-contain"
            />
          )}
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setRemoved(true)}>
            <Trash2 />
            {t("removeFile")}
          </Button>
        </div>
      ) : null}
      {removed ? (
        <div className="grid gap-2">
          <input type="hidden" name="removeImage" value="1" />
          <p className="text-sm text-muted-foreground">{t("removeOnSave")}</p>
          <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={() => setRemoved(false)}>
            {t("keepFile")}
          </Button>
        </div>
      ) : null}
      <DocumentFileField label={showing ? t("replacePolicy") : t("policyFile")} reader={policyReader(tripId, t)} />
    </div>
  );
}

function PolicyFields({
  tripId,
  members,
  currency,
  defaults,
}: {
  tripId: string;
  members: Member[];
  currency: string;
  defaults?: {
    provider?: string;
    type?: string;
    policyNumber?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
    notes?: string;
    amount?: string;
    currency?: string;
    imageKey?: string | null;
    imageMimeType?: string | null;
  };
}) {
  const t = useT("insurance");
  const typeLabel = useTypeLabel();
  return (
    <>
      <PolicyImageField
        tripId={tripId}
        imageKey={defaults?.imageKey}
        imageMimeType={defaults?.imageMimeType}
        provider={defaults?.provider}
      />
      <Field label={t("insurer")}>
        <Input name="provider" defaultValue={defaults?.provider} required />
      </Field>
      <Field label={t("type")}>
        <Select name="type" defaultValue={defaults?.type ?? "TRAVEL"}>
          {INSURANCE_TYPES.map((type) => (
            <option key={type} value={type}>
              {typeLabel(type)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("policyNumber")}>
        <Input name="policyNumber" defaultValue={defaults?.policyNumber} />
      </Field>
      <Field label={t("traveler")}>
        <Select name="userId" defaultValue={defaults?.userId}>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("starts")}>
          <Input name="startDate" type="date" defaultValue={defaults?.startDate} required />
        </Field>
        <Field label={t("ends")}>
          <Input name="endDate" type="date" defaultValue={defaults?.endDate} required />
        </Field>
      </div>
      <Field label={t("notes")}>
        <Textarea name="notes" rows={2} defaultValue={defaults?.notes} />
      </Field>
      <CostFields currency={defaults?.currency || currency} baseCurrency={currency} amount={defaults?.amount} />
    </>
  );
}

function PolicyDialog({
  tripId,
  open,
  onOpenChange,
  title,
  description,
  action,
  submitLabel,
  members,
  currency,
  defaults,
}: {
  tripId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  action: (state: { error?: string; ok?: boolean } | null, formData: FormData) => Promise<{ error?: string; ok?: boolean } | null | undefined>;
  submitLabel: string;
  members: Member[];
  currency: string;
  defaults?: ComponentProps<typeof PolicyFields>["defaults"];
}) {
  const tCommon = useT("common");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="dialog-backdrop" />
        <Dialog.Viewport className="dialog-viewport">
          <Dialog.Popup className="dialog-popup max-w-lg">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-lg font-medium">{title}</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">{description}</Dialog.Description>
              </div>
              <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                <X />
              </Dialog.Close>
            </div>
            <ActionForm action={action} submitLabel={submitLabel} onSaved={() => onOpenChange(false)}>
              <PolicyFields tripId={tripId} members={members} currency={currency} defaults={defaults} />
            </ActionForm>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function InsuranceBoard({
  tripId,
  currency,
  defaultTravelerId,
  defaultStart,
  defaultEnd,
  today,
  members,
  policies,
}: {
  tripId: string;
  currency: string;
  defaultTravelerId: string;
  /** The trip's first and last days, which also start out as a new policy's dates. */
  defaultStart: string;
  defaultEnd: string;
  today: string;
  members: Member[];
  policies: InsurancePolicyItem[];
}) {
  const t = useT("insurance");
  const [adding, setAdding] = useState(false);

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        actions={
          <Button type="button" variant="cta" className="w-full sm:w-fit" onClick={() => setAdding(true)}>
            <Plus />
            {t("addPolicy")}
          </Button>
        }
      />
      <PolicyDialog
        tripId={tripId}
        open={adding}
        onOpenChange={setAdding}
        title={t("addPolicy")}
        description={t("addDescription")}
        action={createPolicy.bind(null, tripId)}
        submitLabel={t("savePolicy")}
        members={members}
        currency={currency}
        defaults={{ userId: defaultTravelerId, startDate: defaultStart, endDate: defaultEnd }}
      />
      {policies.length === 0 ? (
        <EmptyState icon={Shield} title={t("emptyTitle")}>
          {t("emptyBody")}
        </EmptyState>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {policies.map((policy, index) => (
            <PolicyCard
              key={policy.id}
              index={index}
              tripId={tripId}
              policy={policy}
              members={members}
              currency={currency}
              trip={{ start: defaultStart, end: defaultEnd }}
              today={today}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PolicyCard({
  index,
  tripId,
  policy,
  members,
  currency,
  trip,
  today,
}: {
  index: number;
  tripId: string;
  policy: InsurancePolicyItem;
  members: Member[];
  currency: string;
  trip: { start: string; end: string };
  today: string;
}) {
  const t = useT("insurance");
  const tCommon = useT("common");
  const locale = useLocale();
  const typeLabel = useTypeLabel();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Dates are "YYYY-MM-DD", so they compare as strings.
  const coversTrip = policy.startDate <= trip.start && policy.endDate >= trip.end;
  const active = policy.startDate <= today && today <= policy.endDate;

  return (
    <article
      style={{ "--i": index } as React.CSSProperties}
      className="grid animate-fade-up overflow-hidden rounded-3xl bg-card shadow-soft ring-1 ring-foreground/[0.05]"
    >
      <header className="tone-rose flex items-start gap-3 p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-card/70 shadow-sm">
          <Shield className="size-5 text-[var(--tone-icon)]" aria-hidden />
        </span>
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="min-w-0 font-heading text-lg leading-tight font-semibold tracking-tight break-words">
              {policy.provider}
            </h3>
            {active ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                {t("coverage.active")}
              </span>
            ) : null}
          </div>
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
            <span className="font-medium">{typeLabel(policy.type)}</span>
            <span aria-hidden className="opacity-60">
              ·
            </span>
            <MemberTag userId={policy.userId} name={policy.userName} imageKey={policy.userImageKey} />
          </p>
        </div>
        <Menu.Root>
          <Menu.Trigger
            className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "-me-1 shrink-0" })}
            aria-label={tCommon("actionsFor", { name: policy.provider })}
          >
            <EllipsisVertical />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
              <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
                <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
                  <Pencil className="size-3.5" />
                  {tCommon("edit")}
                </Menu.Item>
                <Menu.Item className={`${menuItemClass} text-destructive`} onClick={() => setConfirming(true)}>
                  <Trash2 className="size-3.5" />
                  {tCommon("delete")}
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </header>

      <div className="grid gap-4 p-4 sm:p-5">
        {/* Coverage from start to end, and whether it spans the whole trip. */}
        <div className="grid gap-3 rounded-2xl bg-surface p-3.5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
            <div className="grid gap-0.5">
              <span className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">{t("starts")}</span>
              <span className="font-heading text-sm font-semibold">{policy.startLabel}</span>
            </div>
            <div className="flex w-10 items-center gap-1 text-muted-foreground sm:w-16" aria-hidden>
              <span className="h-px flex-1 border-t border-dashed border-current" />
              <Shield className="size-3.5 shrink-0 text-rose-500 dark:text-rose-300" />
              <span className="h-px flex-1 border-t border-dashed border-current" />
            </div>
            <div className="grid gap-0.5 text-end">
              <span className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">{t("ends")}</span>
              <span className="font-heading text-sm font-semibold">{policy.endLabel}</span>
            </div>
          </div>
          <p
            className={cn(
              "flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
              coversTrip ? "tone-green" : "tone-amber",
            )}
          >
            {coversTrip ? (
              <CircleCheck className="size-3.5 text-[var(--tone-icon)]" aria-hidden />
            ) : (
              <CircleAlert className="size-3.5 text-[var(--tone-icon)]" aria-hidden />
            )}
            {coversTrip ? t("coverage.whole") : t("coverage.partial")}
          </p>
        </div>

        {policy.policyNumber || (policy.amount && policy.currency) ? (
          <dl className="flex flex-wrap gap-2 text-sm">
            {policy.policyNumber ? (
              <div className="flex items-center gap-2 rounded-full bg-secondary py-1 ps-3 pe-1 text-secondary-foreground">
                <Hash className="size-3.5 shrink-0" aria-hidden />
                <dt className="sr-only">{t("coverage.number")}</dt>
                <dd className="flex items-center gap-0.5">
                  <span className="font-mono font-medium tracking-wider">{policy.policyNumber}</span>
                  <CopyButton value={policy.policyNumber} label={t("coverage.copyNumber")} />
                </dd>
              </div>
            ) : null}
            {policy.amount && policy.currency ? (
              <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-secondary-foreground">
                <Receipt className="size-3.5 shrink-0" aria-hidden />
                <dt className="sr-only">{t("coverage.cost")}</dt>
                <dd className="font-medium">
                  {t("plannedCost", { amount: formatMoney(Number(policy.amount), policy.currency, locale) })}
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        {policy.notes ? (
          <p className="flex items-start gap-2 rounded-2xl border border-dashed px-3.5 py-2.5 text-sm text-muted-foreground">
            <StickyNote className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span className="whitespace-pre-wrap">{policy.notes}</span>
          </p>
        ) : null}

        {policy.imageKey && isPdf(policy.imageMimeType) ? (
          <PolicyPdfLink imageKey={policy.imageKey} />
        ) : policy.imageKey ? (
          <a
            href={`/api/files/${policy.imageKey}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("coverage.file")}
            className="group/thumb block w-fit overflow-hidden rounded-2xl ring-1 ring-foreground/10"
          >
            <StoredImage
              src={`/api/files/${policy.imageKey}`}
              alt={t("imageAlt", { provider: policy.provider })}
              className="max-h-48 object-contain transition-transform duration-500 group-hover/thumb:scale-[1.03]"
            />
          </a>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </div>
      <PolicyDialog
        tripId={tripId}
        open={editing}
        onOpenChange={setEditing}
        title={t("editPolicy")}
        description={t("editDescription")}
        action={updatePolicy.bind(null, tripId, policy.id)}
        submitLabel={t("savePolicy")}
        members={members}
        currency={currency}
        defaults={{
          provider: policy.provider,
          type: policy.type,
          policyNumber: policy.policyNumber ?? "",
          userId: policy.userId,
          startDate: policy.startDate,
          endDate: policy.endDate,
          notes: policy.notes ?? "",
          amount: policy.amount ?? "",
          currency: policy.currency ?? currency,
          imageKey: policy.imageKey,
          imageMimeType: policy.imageMimeType,
        }}
      />
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        message={t("confirmDelete", { provider: policy.provider })}
        onConfirm={() => {
          setConfirming(false);
          setError(null);
          void deletePolicy(tripId, policy.id).then((result) => {
            if (result && "error" in result && result.error) setError(result.error);
          });
        }}
      />
    </article>
  );
}
