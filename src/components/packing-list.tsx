"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { Check, CloudSun, EllipsisVertical, GripVertical, Luggage, Pencil, Plus, Sparkles, Trash2, Users, X } from "lucide-react";
import { Hanger } from "@/components/icons/hanger";
import { useActionState, useEffect, useId, useOptimistic, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { CheckBox } from "@/components/checkbox";
import { CheckList, Field, Select } from "@/components/fields";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { ProgressRing } from "@/components/progress-ring";
import { Input } from "@/components/ui/input";
import {
  addClosetItems,
  clearLuggageItems,
  createLuggage,
  createPackingItem,
  createSharedPackingItem,
  deleteLuggage,
  deletePackingItem,
  deleteSharedPackingItem,
  movePackingItem,
  setPackingItemPacked,
  setSharedPackingChecked,
  updateLuggage,
  updatePackingItem,
  updateSharedPackingItem,
} from "@/lib/actions/packing-list";
import {
  CATEGORY_COLORS,
  KIND_COLORS,
  LuggageKindIcon,
  PackingCategoryIcon,
  categoryLabel,
  luggageLabel,
} from "@/lib/packing-meta";
import {
  LUGGAGE_KINDS,
  PACKING_CATEGORIES,
  categoryForSlot,
  isPackingCategory,
} from "@/lib/packing-list";
import {
  isSuggestClothesStep,
  type SuggestClothesStep,
} from "@/lib/suggest-clothes-steps";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { cn } from "@/lib/utils";

function useLabels() {
  const tLabels = useT("labels");
  return {
    category: (category: string) =>
      tLabels.dynamic(`packingCategories.${category}`, undefined, categoryLabel(category)),
    luggage: (kind: string) => tLabels.dynamic(`luggage.${kind}`, undefined, luggageLabel(kind)),
  };
}

export type PackingListItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  packed: boolean;
  closetItemId: string | null;
  slot: string | null;
  note: string | null;
};

export type PackingBag = {
  id: string;
  name: string;
  kind: string;
  items: PackingListItem[];
};

export type ClosetOption = {
  id: string;
  name: string;
  slot: string;
};

export type SharedListItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  packed: boolean;
  packedCount: number;
  /** Your own bag for this item, or null for the list's default bag. */
  bagId: string | null;
  /** Whether your copy is already in a bag. */
  inBag: boolean;
};

export type SharedTraveler = {
  id: string;
  name: string;
  packed: number;
};

const menuItemClass =
  "menu-item";

const PACKING_DRAG = "application/x-packing-item";

let activeDrag: { itemId: string; fromBagId: string } | null = null;

function moveItemBetweenBags(current: PackingBag[], move: { itemId: string; toBagId: string }) {
  const source = current.find((bag) => bag.items.some((item) => item.id === move.itemId));
  const moved = source?.items.find((item) => item.id === move.itemId);
  if (!source || !moved || source.id === move.toBagId) return current;
  return current.map((bag) => {
    if (bag.id === source.id) return { ...bag, items: bag.items.filter((item) => item.id !== move.itemId) };
    if (bag.id === move.toBagId) return { ...bag, items: [...bag.items, moved] };
    return bag;
  });
}

export function PackingBoard({
  tripId,
  bags,
  closet,
  sharedItems,
  travelers,
  dev = false,
}: {
  tripId: string;
  bags: PackingBag[];
  closet: ClosetOption[];
  sharedItems: SharedListItem[];
  travelers: SharedTraveler[];
  dev?: boolean;
}) {
  const t = useT("packing");
  const [optimisticBags, applyMove] = useOptimistic(bags, moveItemBetweenBags);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [, startMove] = useTransition();
  const packed = optimisticBags.reduce((sum, bag) => sum + bag.items.filter((item) => item.packed).length, 0);
  const total = optimisticBags.reduce((sum, bag) => sum + bag.items.length, 0);
  const usedClosetIds = new Set(
    optimisticBags.flatMap((bag) => bag.items.map((item) => item.closetItemId).filter((id): id is string => Boolean(id))),
  );

  function onMove(itemId: string, toBagId: string) {
    const source = optimisticBags.find((bag) => bag.items.some((item) => item.id === itemId));
    if (!source || source.id === toBagId) return;
    setMoveError(null);
    startMove(async () => {
      applyMove({ itemId, toBagId });
      const result = await movePackingItem(tripId, itemId, toBagId);
      if (result && "error" in result && result.error) setMoveError(result.error);
    });
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        actions={
          <div className="flex w-full items-center gap-3 sm:w-auto">
            {total > 0 ? (
              <ProgressRing
                value={packed / total}
                size={48}
                label={t("head.overall", { packed, total })}
                className="text-foreground"
              >
                {Math.round((packed / total) * 100)}%
              </ProgressRing>
            ) : null}
            <AddBagButton tripId={tripId} />
          </div>
        }
      />
      <SuggestClothes tripId={tripId} bags={bags} />
      <section className="grid gap-4">
        <SectionHeading title={t("board.yourBags")} description={t("head.bagsHint")} />
        {moveError ? <p className="text-sm text-destructive">{moveError}</p> : null}
        {bags.length === 0 ? (
          <EmptyState icon={Luggage} title={t("board.emptyTitle")}>
            {t("board.emptyBody")}
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {optimisticBags.map((bag, index) => (
              <BagCard
                key={bag.id}
                index={index}
                tripId={tripId}
                bag={bag}
                bags={optimisticBags}
                closet={closet.filter((item) => !usedClosetIds.has(item.id))}
                dev={dev}
                onMove={onMove}
              />
            ))}
          </div>
        )}
      </section>
      <SharedList tripId={tripId} items={sharedItems} bags={optimisticBags} travelers={travelers} />
    </div>
  );
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

function SharedList({
  tripId,
  items,
  bags,
  travelers,
}: {
  tripId: string;
  items: SharedListItem[];
  bags: PackingBag[];
  travelers: SharedTraveler[];
}) {
  const t = useT("packing");
  const [adding, setAdding] = useState(false);
  const [bagId, setBagId] = useState(bags[0]?.id ?? "");
  const selectedBagId = bags.some((bag) => bag.id === bagId) ? bagId : (bags[0]?.id ?? "");

  return (
    <section className="grid gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="tone-sky grid size-10 shrink-0 place-items-center rounded-2xl">
            <Users className="size-5 text-[var(--tone-icon)]" aria-hidden />
          </span>
          <div className="grid min-w-0 gap-0.5">
            <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight">{t("shared.title")}</h3>
            <p className="max-w-2xl text-sm text-muted-foreground">{t("head.sharedHint")}</p>
          </div>
        </div>
        <Button type="button" variant="outline" className="w-full shrink-0 rounded-full sm:w-auto" onClick={() => setAdding(true)}>
          <Plus data-icon="inline-start" />
          {t("shared.addItem")}
        </Button>
      </div>
      {items.length > 0 && (travelers.length > 0 || bags.length > 1) ? (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          {items.length > 0 && travelers.length > 0 ? (
            <ul className="flex flex-wrap gap-2" aria-label={t("shared.progress")}>
              {travelers.map((traveler) => {
                const done = traveler.packed >= items.length;
                return (
                  <li key={traveler.id} className="grid min-w-32 flex-1 gap-1.5 rounded-2xl bg-surface px-3 py-2 sm:flex-none">
                    <span className="flex items-center justify-between gap-3 text-xs">
                      <bdi className="truncate font-medium">{firstName(traveler.name)}</bdi>
                      <span className={cn("shrink-0 text-muted-foreground tabular-nums", done && "font-semibold text-primary")}>
                        {done ? <Check className="inline size-3.5" aria-hidden /> : null} {traveler.packed}/{items.length}
                      </span>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-foreground/10" aria-hidden="true">
                      <span
                        className="block h-full rounded-full bg-primary transition-[width] duration-500"
                        style={{ width: `${Math.min(100, (traveler.packed / items.length) * 100)}%` }}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {bags.length > 1 ? (
            <Field label={t("shared.addCheckedTo")} className="w-full lg:ms-auto lg:w-56 lg:shrink-0">
              <Select value={selectedBagId} onChange={(event) => setBagId(event.target.value)}>
                {bags.map((bag) => (
                  <option key={bag.id} value={bag.id}>
                    {isolateName(bag.name)}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>
      ) : null}
      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          {t("shared.empty")}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
          {items.map((item) => (
            <SharedRow
              key={item.id}
              tripId={tripId}
              item={item}
              bags={bags}
              defaultBagId={selectedBagId}
              travelerCount={travelers.length}
            />
          ))}
        </ul>
      )}
      <EditorDialog
        open={adding}
        onOpenChange={setAdding}
        title={t("shared.addTitle")}
        description={t("shared.addDescription")}
      >
        <ActionForm action={createSharedPackingItem.bind(null, tripId)} submitLabel={t("bag.addItem")} onSaved={() => setAdding(false)}>
          <ItemFields category="OTHER" quantity={1} luggageId="" bags={bags} defaultBagOption bagHint={t("shared.bagHint")} />
        </ActionForm>
      </EditorDialog>
    </section>
  );
}

function SharedRow({
  tripId,
  item,
  bags,
  defaultBagId,
  travelerCount,
}: {
  tripId: string;
  item: SharedListItem;
  bags: PackingBag[];
  defaultBagId: string;
  travelerCount: number;
}) {
  const ownBag = item.bagId ? bags.find((bag) => bag.id === item.bagId) : undefined;
  const t = useT("packing");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useOptimistic(item.packed, (_current, next: boolean) => next);
  const [, startTransition] = useTransition();

  return (
    <li
      className={cn(
        "grid gap-1 rounded-2xl bg-surface py-1.5 ps-3 pe-1 transition-colors hover:bg-secondary",
        optimistic && "opacity-75",
      )}
    >
      <div className="flex items-center gap-2">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
          <CheckBox
            checked={optimistic}
            aria-label={t("shared.pack", { name: item.name })}
            onChange={() => {
              const next = !item.packed;
              setError(null);
              startTransition(async () => {
                setOptimistic(next);
                const result = await setSharedPackingChecked(tripId, item.id, next, defaultBagId);
                if (result && "error" in result && result.error) setError(result.error);
              });
            }}
          />
          {isPackingCategory(item.category) ? (
            <span className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full", CATEGORY_COLORS[item.category])}>
              <PackingCategoryIcon category={item.category} className="size-4" />
            </span>
          ) : null}
          <span className="grid min-w-0">
            <span className="flex min-w-0 items-baseline gap-1.5">
              <span className={cn("min-w-0 break-words", optimistic && "text-muted-foreground line-through")}><bdi>{item.name}</bdi></span>
              {item.quantity > 1 ? <span className="shrink-0 text-sm text-muted-foreground">× {item.quantity}</span> : null}
            </span>
            {ownBag && bags.length > 1 ? (
              <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground" title={t("item.bag")}>
                <Luggage className="size-3 shrink-0" aria-hidden />
                <span className="truncate"><bdi>{ownBag.name}</bdi></span>
              </span>
            ) : null}
          </span>
        </label>
        {travelerCount > 1 ? (
          <span
            className={cn(
              "shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums",
              item.packedCount >= travelerCount && "bg-primary/10 text-primary",
            )}
            title={t("shared.travelersPacked", { count: item.packedCount, total: travelerCount })}
          >
            {item.packedCount}/{travelerCount}
          </span>
        ) : null}
        <ItemMenu label={tCommon("actionsFor", { name: item.name })}>
          <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
            {tCommon("edit")}
          </Menu.Item>
          <Menu.Item className={cn(menuItemClass, "text-destructive")} onClick={() => setConfirmingDelete(true)}>
            <Trash2 className="size-3.5" />
            {tCommon("delete")}
          </Menu.Item>
        </ItemMenu>
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
      <EditorDialog
        open={editing}
        onOpenChange={setEditing}
        title={t("bag.editTitle", { name: item.name })}
        description={t("shared.editDescription")}
      >
        <ActionForm
          action={updateSharedPackingItem.bind(null, tripId, item.id)}
          submitLabel={tCommon("save")}
          onSaved={() => setEditing(false)}
        >
          <ItemFields
            name={item.name}
            category={item.category}
            quantity={item.quantity}
            luggageId={ownBag?.id ?? ""}
            bags={bags}
            defaultBagOption={!item.inBag}
            bagHint={t("shared.bagHint")}
          />
        </ActionForm>
      </EditorDialog>
      <DeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        message={t("shared.confirmDelete", { name: item.name })}
        onConfirm={() => {
          setConfirmingDelete(false);
          setError(null);
          void deleteSharedPackingItem(tripId, item.id).then((result) => {
            if (result && "error" in result && result.error) setError(result.error);
          });
        }}
      />
    </li>
  );
}

const SUGGEST_CLOTHES_STEP_ICONS = {
  forecast: CloudSun,
  match: Hanger,
  choose: Sparkles,
  save: Luggage,
} satisfies Record<SuggestClothesStep, typeof CloudSun>;

function SuggestClothes({ tripId, bags }: { tripId: string; bags: PackingBag[] }) {
  const t = useT("packing");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [steps, setSteps] = useState<SuggestClothesStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const formId = useId();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    setCount(null);
    setSteps(["forecast"]);
    try {
      const response = await fetch(`/api/trips/${tripId}/suggest-clothes`, { method: "POST", body: formData });
      if (!response.ok || !response.body) {
        setError(t("suggest.failed"));
        return;
      }
      const result = await readSuggestEvents(response.body, (step) => {
        setSteps((current) => (current.includes(step) ? current : [...current, step]));
      });
      if (result.error) setError(result.error);
      else if (result.count == null) setError(t("suggest.failed"));
      else {
        setCount(result.count ?? 0);
        router.refresh();
      }
    } catch {
      setError(t("suggest.failed"));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="tone-violet grid gap-3 rounded-3xl p-4 sm:p-5">
      <div className="grid gap-3 sm:flex sm:items-center sm:gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-card/70 shadow-sm">
            <Sparkles className={cn("size-5 text-[var(--tone-icon)]", pending && "animate-pulse")} aria-hidden />
          </span>
          <div className="grid min-w-0 gap-0.5">
            <h3 className="font-heading text-base font-semibold">{t("head.suggestTitle")}</h3>
            <p className="text-sm opacity-85">{t("head.suggestBody")}</p>
          </div>
        </div>
        <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex sm:items-center">
          {bags.length > 1 ? (
            <Select
              form={formId}
              name="luggageId"
              defaultValue={bags[0].id}
              disabled={pending}
              aria-label={t("suggest.into")}
              className="bg-card sm:w-40"
            >
              {bags.map((bag) => (
                <option key={bag.id} value={bag.id}>
                  {isolateName(bag.name)}
                </option>
              ))}
            </Select>
          ) : bags.length === 1 ? (
            <input type="hidden" form={formId} name="luggageId" value={bags[0].id} />
          ) : null}
          <form id={formId} onSubmit={onSubmit} className={cn("flex", bags.length <= 1 && "col-span-2")}>
            <Button type="submit" variant="outline" disabled={pending} className="w-full rounded-full bg-card">
              <Sparkles data-icon="inline-start" />
              {t("suggest.button")}
            </Button>
          </form>
        </div>
      </div>
      {pending && steps.length > 0 ? (
        <ol className="grid justify-items-start gap-1 text-start text-sm sm:ms-[3.25rem]" aria-live="polite">
          {steps.map((step, index) => {
            const current = index === steps.length - 1;
            const Icon = SUGGEST_CLOTHES_STEP_ICONS[step];
            return (
              <li
                key={step}
                className={cn("flex animate-fade-up items-center gap-2", current ? "font-medium" : "opacity-70")}
              >
                <span className="flex size-3.5 shrink-0 items-center justify-center" aria-hidden="true">
                  {current ? null : <Check className="size-3.5" />}
                </span>
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {t(`suggest.steps.${step}`)}
                  {current ? "…" : ""}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}
      {error ? <p className="text-start text-sm text-destructive sm:ms-[3.25rem]">{error}</p> : null}
      {count != null && !pending ? (
        <p className="text-start text-sm font-medium sm:ms-[3.25rem]">{t("suggest.added", { count })}</p>
      ) : null}
    </section>
  );
}

async function readSuggestEvents(body: ReadableStream<Uint8Array>, onStep: (step: SuggestClothesStep) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result: { error?: string; count?: number } = {};

  const take = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) return;
    const event = JSON.parse(trimmed.slice(5).trim()) as {
      step?: unknown;
      error?: unknown;
      ok?: unknown;
      count?: unknown;
    };
    if (isSuggestClothesStep(event.step)) onStep(event.step);
    if (typeof event.error === "string") result = { error: event.error };
    if (event.ok === true) result = { count: typeof event.count === "number" ? event.count : 0 };
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) take(line);
  }
  take(buffer);
  return result;
}

function AddBagButton({ tripId }: { tripId: string }) {
  const t = useT("packing");
  const [open, setOpen] = useState(false);
  return (
    <span className="flex flex-1 sm:flex-none">
      <Button type="button" variant="cta" className="w-full" onClick={() => setOpen(true)}>
        <Plus data-icon="inline-start" />
        {t("bag.add")}
      </Button>
      <EditorDialog open={open} onOpenChange={setOpen} title={t("bag.add")} description={t("bag.addDescription")}>
        <ActionForm action={createLuggage.bind(null, tripId)} submitLabel={t("bag.addSubmit")} onSaved={() => setOpen(false)}>
          <BagFields />
        </ActionForm>
      </EditorDialog>
    </span>
  );
}

function BagCard({
  index,
  tripId,
  bag,
  bags,
  closet,
  dev,
  onMove,
}: {
  index: number;
  tripId: string;
  bag: PackingBag;
  bags: PackingBag[];
  closet: ClosetOption[];
  dev: boolean;
  onMove: (itemId: string, toBagId: string) => void;
}) {
  const t = useT("packing");
  const tCommon = useT("common");
  const labels = useLabels();
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [fromCloset, setFromCloset] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [over, setOver] = useState(false);
  const packed = bag.items.filter((item) => item.packed).length;
  const allPacked = bag.items.length > 0 && packed === bag.items.length;

  useEffect(() => {
    function clear() {
      setOver(false);
    }
    window.addEventListener("dragend", clear);
    return () => window.removeEventListener("dragend", clear);
  }, []);

  function dragFromAnotherBag(event: React.DragEvent) {
    if (!activeDrag || activeDrag.fromBagId === bag.id) return false;
    const types = Array.from(event.dataTransfer.types);
    return types.includes(PACKING_DRAG) || types.includes("text/plain");
  }

  return (
    <article
      style={{ "--i": index } as React.CSSProperties}
      className={cn(
        "grid animate-fade-up content-start gap-4 rounded-3xl bg-card p-4 shadow-soft ring-1 ring-foreground/[0.05] transition-shadow sm:p-5",
        over && "ring-2 ring-primary",
      )}
      onDragEnter={(event) => {
        if (!dragFromAnotherBag(event)) return;
        setOver(true);
      }}
      onDragOver={(event) => {
        if (!dragFromAnotherBag(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setOver(true);
      }}
      onDragLeave={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.contains(next)) return;
        setOver(false);
      }}
      onDrop={(event) => {
        const types = Array.from(event.dataTransfer.types);
        if (!types.includes(PACKING_DRAG) && !types.includes("text/plain")) return;
        event.preventDefault();
        setOver(false);
        const itemId =
          event.dataTransfer.getData(PACKING_DRAG) || event.dataTransfer.getData("text/plain") || activeDrag?.itemId;
        const fromBagId = activeDrag?.fromBagId;
        activeDrag = null;
        if (!itemId || fromBagId === bag.id) return;
        onMove(itemId, bag.id);
      }}
    >
      <header className="flex items-center gap-3">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", kindColor(bag.kind))}>
          <LuggageKindIcon kind={bag.kind} className="size-5" />
        </span>
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight break-words"><bdi>{bag.name}</bdi></h3>
          <p className="text-xs text-muted-foreground">
            {labels.luggage(bag.kind)}
            {bag.items.length > 0 ? " · " : ""}
            {allPacked ? (
              <span className="font-semibold text-primary">{t("head.allPacked")}</span>
            ) : bag.items.length > 0 ? (
              t("board.packedOf", { packed, total: bag.items.length })
            ) : null}
          </p>
        </div>
        {bag.items.length > 0 ? (
          <ProgressRing
            value={packed / bag.items.length}
            size={40}
            stroke={4}
            className={cn(allPacked && "animate-pop")}
          >
            {allPacked ? <Check className="size-4 text-success" aria-hidden /> : <span className="tabular-nums">{packed}</span>}
          </ProgressRing>
        ) : null}
        <ItemMenu label={tCommon("actionsFor", { name: bag.name })}>
          <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
            {tCommon("edit")}
          </Menu.Item>
          {dev ? (
            <Menu.Item className={menuItemClass} onClick={() => setConfirmingClear(true)}>
              {t("bag.clearItems")}
            </Menu.Item>
          ) : null}
          <Menu.Item className={cn(menuItemClass, "text-destructive")} onClick={() => setConfirmingDelete(true)}>
            <Trash2 className="size-3.5" />
            {tCommon("delete")}
          </Menu.Item>
        </ItemMenu>
      </header>
      <div className="grid gap-4">
        {bag.items.length === 0 ? (
          <p
            className={cn(
              "rounded-2xl border border-dashed px-4 py-5 text-center text-sm text-muted-foreground transition-colors",
              over && "border-primary bg-primary/5 text-foreground",
            )}
          >
            {over ? t("bag.dropHere") : t("bag.empty")}
          </p>
        ) : null}
        {PACKING_CATEGORIES.map((category) => {
          const items = bag.items
            .filter((item) => item.category === category)
            .sort((a, b) => a.name.localeCompare(b.name, t.locale));
          if (items.length === 0) return null;
          return (
            <section key={category} className="grid gap-1">
              <h4 className="flex items-center gap-2 px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <span className={cn("inline-grid size-6 place-items-center rounded-lg", CATEGORY_COLORS[category])}>
                  <PackingCategoryIcon category={category} className="size-3.5" />
                </span>
                {labels.category(category)}
                <span className="font-medium tabular-nums normal-case">
                  {items.filter((item) => item.packed).length}/{items.length}
                </span>
              </h4>
              <ul className="grid grid-cols-1 [&>*]:min-w-0">
                {items.map((item) => (
                  <PackingRow key={item.id} tripId={tripId} bagId={bag.id} item={item} bags={bags} />
                ))}
              </ul>
            </section>
          );
        })}
        {deleteError ? <p className="text-sm text-destructive">{deleteError}</p> : null}
        <div className="flex flex-wrap gap-1 border-t border-foreground/[0.06] pt-3">
          <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={() => setAdding(true)}>
            <Plus />
            {t("bag.addItem")}
          </Button>
          <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={() => setFromCloset(true)}>
            <Hanger />
            {t("bag.addFromCloset")}
          </Button>
        </div>
      </div>
      <EditorDialog
        open={editing}
        onOpenChange={setEditing}
        title={t("bag.editTitle", { name: bag.name })}
        description={t("bag.editDescription")}
      >
        <ActionForm
          action={updateLuggage.bind(null, tripId, bag.id)}
          submitLabel={tCommon("save")}
          onSaved={() => setEditing(false)}
        >
          <BagFields name={bag.name} kind={bag.kind} />
        </ActionForm>
      </EditorDialog>
      <EditorDialog
        open={adding}
        onOpenChange={setAdding}
        title={t("bag.addTo", { name: bag.name })}
        description={t("bag.addToDescription")}
      >
        <AddItemForm tripId={tripId} luggageId={bag.id} closet={closet} onSaved={() => setAdding(false)} />
      </EditorDialog>
      <EditorDialog
        open={fromCloset}
        onOpenChange={setFromCloset}
        title={t("bag.closetFor", { name: bag.name })}
        description={t("bag.closetForDescription")}
      >
        {closet.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("bag.closetEmpty")}</p>
        ) : (
          <ActionForm
            action={addClosetItems.bind(null, tripId, bag.id)}
            submitLabel={t("bag.addSelected")}
            onSaved={() => setFromCloset(false)}
          >
            <CheckList
              name="closetItemId"
              defaultChecked={false}
              options={closet.map((item) => ({ id: item.id, label: item.name }))}
            />
          </ActionForm>
        )}
      </EditorDialog>
      <DeleteDialog
        open={confirmingClear}
        onOpenChange={setConfirmingClear}
        message={t("bag.confirmClear", { name: bag.name })}
        confirmLabel={t("bag.clearItems")}
        onConfirm={() => {
          setConfirmingClear(false);
          setDeleteError(null);
          void clearLuggageItems(tripId, bag.id).then((result) => {
            if (result && "error" in result && result.error) setDeleteError(result.error);
          });
        }}
      />
      <DeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        message={t("bag.confirmDelete", { name: bag.name })}
        onConfirm={() => {
          setConfirmingDelete(false);
          setDeleteError(null);
          void deleteLuggage(tripId, bag.id).then((result) => {
            if (result && "error" in result && result.error) setDeleteError(result.error);
          });
        }}
      />
    </article>
  );
}

function PackingRow({
  tripId,
  bagId,
  item,
  bags,
}: {
  tripId: string;
  bagId: string;
  item: PackingListItem;
  bags: PackingBag[];
}) {
  const t = useT("packing");
  const tCommon = useT("common");
  const [editing, setEditing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const rowRef = useRef<HTMLLIElement>(null);

  return (
    <li
      ref={rowRef}
      className={cn("group/row flex items-center gap-2 rounded-xl px-1 py-1 transition-colors hover:bg-surface", dragging && "opacity-40")}
    >
      <span
        draggable
        role="button"
        aria-label={t("item.drag", { name: item.name })}
        title={t("item.dragTitle")}
        className="inline-flex size-6 shrink-0 cursor-grab items-center justify-center rounded-md text-muted-foreground transition-opacity hover:bg-muted focus-visible:opacity-100 active:cursor-grabbing group-hover/row:opacity-100 [@media(pointer:fine)]:opacity-0"
        onDragStart={(event) => {
          activeDrag = { itemId: item.id, fromBagId: bagId };
          event.dataTransfer.setData(PACKING_DRAG, item.id);
          event.dataTransfer.setData("text/plain", item.id);
          event.dataTransfer.effectAllowed = "move";
          if (rowRef.current) event.dataTransfer.setDragImage(rowRef.current, 16, 16);
          setDragging(true);
        }}
        onDragEnd={() => {
          activeDrag = null;
          setDragging(false);
        }}
      >
        <GripVertical className="size-4" />
      </span>
      <PackedCheck tripId={tripId} item={item} />
      <ItemMenu label={tCommon("actionsFor", { name: item.name })}>
        <Menu.Item className={menuItemClass} onClick={() => setEditing(true)}>
          <Pencil className="size-3.5" />
          {tCommon("edit")}
        </Menu.Item>
        <Menu.Item
          className={cn(menuItemClass, "text-destructive")}
          onClick={() => setConfirmingDelete(true)}
        >
          <Trash2 className="size-3.5" />
          {tCommon("delete")}
        </Menu.Item>
      </ItemMenu>
      {deleteError ? <span className="text-xs text-destructive">{deleteError}</span> : null}
      <EditorDialog
        open={editing}
        onOpenChange={setEditing}
        title={t("bag.editTitle", { name: item.name })}
        description={t("item.editDescription")}
      >
        <ActionForm
          action={updatePackingItem.bind(null, tripId, item.id)}
          submitLabel={tCommon("save")}
          onSaved={() => setEditing(false)}
        >
          <ItemFields
            name={item.name}
            category={item.category}
            quantity={item.quantity}
            luggageId={bagId}
            bags={bags}
          />
        </ActionForm>
      </EditorDialog>
      <DeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        message={t("bag.confirmDelete", { name: item.name })}
        onConfirm={() => {
          setConfirmingDelete(false);
          setDeleteError(null);
          void deletePackingItem(tripId, item.id).then((result) => {
            if (result && "error" in result && result.error) setDeleteError(result.error);
          });
        }}
      />
    </li>
  );
}

function PackedCheck({ tripId, item }: { tripId: string; item: PackingListItem }) {
  const [optimistic, setOptimistic] = useOptimistic(item.packed, (_current, next: boolean) => next);
  const [, startTransition] = useTransition();

  return (
    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-1">
      <CheckBox
        checked={optimistic}
        onChange={() => {
          const next = !item.packed;
          startTransition(async () => {
            setOptimistic(next);
            await setPackingItemPacked(tripId, item.id, next);
          });
        }}
      />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span
            className={cn(
              "min-w-0 break-words decoration-foreground/40 transition-colors duration-300",
              optimistic && "text-muted-foreground line-through",
            )}
          >
            <bdi>{item.name}</bdi>
          </span>
          {item.quantity > 1 ? <span className="shrink-0 text-sm text-muted-foreground">× {item.quantity}</span> : null}
        </span>
        {item.note ? (
          <span className="block text-xs break-words whitespace-pre-line text-muted-foreground">
            <bdi>{item.note}</bdi>
          </span>
        ) : null}
      </span>
    </label>
  );
}

function AddItemForm({
  tripId,
  luggageId,
  closet,
  onSaved,
}: {
  tripId: string;
  luggageId: string;
  closet: ClosetOption[];
  onSaved: () => void;
}) {
  const t = useT("packing");
  const [closetId, setClosetId] = useState("");
  const selected = closet.find((item) => item.id === closetId);

  return (
    <ActionForm action={createPackingItem.bind(null, tripId, luggageId)} submitLabel={t("bag.addItem")} onSaved={onSaved}>
      {closet.length > 0 ? (
        <Field label={t("item.closetItem")}>
          <Select value={closetId} onChange={(event) => setClosetId(event.target.value)}>
            <option value="">{t("item.none")}</option>
            {closet.map((item) => (
              <option key={item.id} value={item.id}>
                {isolateName(item.name)}
              </option>
            ))}
          </Select>
          <input type="hidden" name="closetItemId" value={closetId} />
        </Field>
      ) : null}
      <ItemFields
        key={closetId}
        name={selected?.name ?? ""}
        category={selected ? categoryForSlot(selected.slot) : "OTHER"}
        quantity={1}
      />
    </ActionForm>
  );
}

function BagFields({ name = "", kind = "PACK" }: { name?: string; kind?: string }) {
  const t = useT("packing");
  const labels = useLabels();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("item.name")}>
        <Input name="name" defaultValue={name} required />
      </Field>
      <Field label={t("item.kind")}>
        <Select name="kind" defaultValue={kind}>
          {LUGGAGE_KINDS.map((option) => (
            <option key={option} value={option}>
              {labels.luggage(option)}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}

function ItemFields({
  name = "",
  category = "OTHER",
  quantity = 1,
  luggageId,
  bags,
  defaultBagOption = false,
  bagHint,
}: {
  name?: string;
  category?: string;
  quantity?: number;
  luggageId?: string;
  bags?: PackingBag[];
  /** Offer "Default bag" (value "") for a shared item that has no copy in a bag yet. */
  defaultBagOption?: boolean;
  bagHint?: string;
}) {
  const t = useT("packing");
  const labels = useLabels();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("item.name")} className="sm:col-span-2">
        <Input name="name" defaultValue={name} required />
      </Field>
      <Field label={t("item.category")}>
        <Select name="category" defaultValue={category}>
          {PACKING_CATEGORIES.map((option) => (
            <option key={option} value={option}>
              {labels.category(option)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("item.quantity")}>
        <Input name="quantity" type="number" min={1} max={99} step={1} defaultValue={quantity} />
      </Field>
      {bags && bags.length > 0 && luggageId !== undefined ? (
        <Field label={t("item.bag")} className="sm:col-span-2">
          <Select name="luggageId" defaultValue={luggageId || (defaultBagOption ? "" : bags[0].id)}>
            {defaultBagOption ? <option value="">{t("shared.defaultBag")}</option> : null}
            {bags.map((bag) => (
              <option key={bag.id} value={bag.id}>
                {isolateName(bag.name)}
              </option>
            ))}
          </Select>
          {bagHint ? <span className="text-xs text-muted-foreground">{bagHint}</span> : null}
        </Field>
      ) : null}
    </div>
  );
}

function ItemMenu({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={label}>
        <EllipsisVertical />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
          <Menu.Popup className="menu-popup min-w-48 sm:min-w-36">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function EditorDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: React.ReactNode;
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
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function kindColor(kind: string) {
  return kind in KIND_COLORS ? KIND_COLORS[kind as keyof typeof KIND_COLORS] : "bg-muted text-foreground";
}
