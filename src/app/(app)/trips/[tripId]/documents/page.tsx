import Link from "next/link";
import { Check, ChevronDown, FileImage, X } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { DocumentCard } from "@/components/document-card";
import { EmptyState } from "@/components/empty-state";
import { EntryRequirements } from "@/components/entry-requirements";
import { PageHeader } from "@/components/page-header";
import { DocumentFormToggle } from "@/components/document-form";
import { AttachedPersonalDocumentCard, BringDocuments } from "@/components/personal-documents";
import { getT } from "@/i18n/server";
import { documentKindLabel } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { bringDocumentsCopy, suggestedPersonalKinds, tripCountryScope } from "@/lib/personal-documents";
import { prisma } from "@/lib/prisma";
import { acceptedMembers, requireTrip } from "@/lib/trip-access";

export default async function DocumentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ tripId: string }>;
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const { tripId } = await params;
  const { type } = await searchParams;
  const { user, trip } = await requireTrip(tripId);
  const t = await getT("documents");
  const tLabels = await getT("labels");
  const [members, documents, account, destinations, personalDocuments, attachments] = await Promise.all([
    acceptedMembers(tripId),
    prisma.document.findMany({
      where: { tripId },
      include: { user: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findUnique({ where: { id: user.id }, select: { country: true } }),
    prisma.destination.findMany({ where: { tripId }, select: { address: true } }),
    prisma.personalDocument.findMany({
      where: { userId: user.id },
      include: { attachments: { where: { tripId }, select: { id: true } } },
      orderBy: { title: "asc" },
    }),
    prisma.tripDocumentAttachment.findMany({
      where: { tripId },
      include: { personalDocument: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const scope = tripCountryScope(
    account?.country,
    destinations.map((destination) => destination.address),
  );
  const suggested = new Set(suggestedPersonalKinds(scope));
  const unattached = personalDocuments.filter((document) => document.attachments.length === 0);
  const memberOptions = members.map((member) => ({ id: member.userId, name: member.user.name }));
  const showPrompt = personalDocuments.length === 0 || unattached.length > 0;

  // Types present on this trip, for the filter, with how many of each.
  const typeCounts = new Map<string, number>();
  for (const kind of [
    ...attachments.map((attachment) => attachment.personalDocument.kind),
    ...documents.map((document) => document.kind),
  ]) {
    typeCounts.set(kind, (typeCounts.get(kind) ?? 0) + 1);
  }
  const types = [...typeCounts.entries()]
    .map(([kind, count]) => ({ kind, count, label: documentKindLabel(tLabels, kind) }))
    .sort((a, b) => a.label.localeCompare(b.label, t.locale));
  // Several types can be selected at once: ?type=PASSPORT,TICKET
  const activeTypes = new Set(
    (Array.isArray(type) ? type.join(",") : (type ?? ""))
      .split(",")
      .filter((kind) => typeCounts.has(kind)),
  );
  const filtering = activeTypes.size > 0;
  const matches = (kind: string) => !filtering || activeTypes.has(kind);
  const matchCount = filtering
    ? [...activeTypes].reduce((sum, kind) => sum + (typeCounts.get(kind) ?? 0), 0)
    : attachments.length + documents.length;

  type Group = {
    id: string;
    name: string;
    imageKey: string | null;
    attachments: typeof attachments;
    documents: typeof documents;
  };
  const byUser = new Map<string, Group>();
  const groupFor = (person: { id: string; name: string; imageKey: string | null }) => {
    let group = byUser.get(person.id);
    if (!group) {
      group = { id: person.id, name: person.name, imageKey: person.imageKey, attachments: [], documents: [] };
      byUser.set(person.id, group);
    }
    return group;
  };
  for (const attachment of attachments) {
    if (matches(attachment.personalDocument.kind)) groupFor(attachment.personalDocument.user).attachments.push(attachment);
  }
  for (const document of documents) {
    if (matches(document.kind)) groupFor(document.user).documents.push(document);
  }
  const groups = [...byUser.values()].sort((a, b) =>
    a.id === user.id ? -1 : b.id === user.id ? 1 : a.name.localeCompare(b.name),
  );

  const filterHref = (kinds: string[]) =>
    kinds.length > 0
      ? `/trips/${tripId}/documents?type=${kinds.map(encodeURIComponent).join(",")}`
      : `/trips/${tripId}/documents`;
  // Clicking a type adds it to the selection, or removes it if already selected.
  const toggleHref = (kind: string) =>
    filterHref(
      activeTypes.has(kind) ? [...activeTypes].filter((entry) => entry !== kind) : [...activeTypes, kind],
    );
  const chipClass = (active: boolean) =>
    cn(
      "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors [&_svg]:size-3.5",
      active ? "bg-primary text-primary-foreground shadow-sm" : "bg-card text-foreground ring-1 ring-foreground/10 hover:bg-secondary",
    );

  return (
    <div className="grid gap-6">
      <PageHeader
        as="h2"
        title={t("head.title")}
        description={t("head.intro")}
        actions={<DocumentFormToggle tripId={tripId} currentUserId={user.id} members={memberOptions} />}
      />
      <EntryRequirements tripId={tripId} trip={trip} viewerId={user.id} />
      {showPrompt ? (
        <BringDocuments
          tripId={tripId}
          copy={bringDocumentsCopy(scope, account?.country, t, t.locale)}
          documents={unattached.map((document) => ({
            id: document.id,
            title: document.title,
            kind: document.kind,
            suggested: suggested.has(document.kind),
          }))}
        />
      ) : null}
      {types.length > 0 ? (
        <nav aria-label={t("page.filterLabel")} className="flex flex-wrap items-center gap-2">
          {types.map((entry) => (
            <Link
              key={entry.kind}
              href={toggleHref(entry.kind)}
              scroll={false}
              aria-pressed={activeTypes.has(entry.kind)}
              className={chipClass(activeTypes.has(entry.kind))}
            >
              {activeTypes.has(entry.kind) ? <Check /> : null}
              <bdi>{entry.label}</bdi>
              <span className={activeTypes.has(entry.kind) ? "opacity-80" : "text-muted-foreground"}>{entry.count}</span>
            </Link>
          ))}
          {filtering ? (
            <>
              <Link
                href={filterHref([])}
                scroll={false}
                className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground [&_svg]:size-3.5"
              >
                <X />
                {t("page.showAll")}
              </Link>
              <span className="text-sm text-muted-foreground">
                {t("page.showing", { count: matchCount, total: attachments.length + documents.length })}
              </span>
            </>
          ) : null}
        </nav>
      ) : null}
      {groups.length === 0 ? (
        <EmptyState icon={FileImage} title={t("page.emptyTitle")}>
          {t("page.emptyBody")}
        </EmptyState>
      ) : null}
      {groups.map((group) => (
        <details key={group.id} open className="group">
          <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-2xl py-1 font-heading text-base font-semibold select-none [&::-webkit-details-marker]:hidden">
            <Avatar name={group.name} userId={group.id} imageKey={group.imageKey} size="md" />
            {group.id === user.id ? t("page.you", { name: group.name }) : group.name}
            <span className="rounded-full bg-secondary px-2 py-0.5 font-sans text-xs font-semibold text-secondary-foreground">
              {group.attachments.length + group.documents.length}
            </span>
            <span className="h-px flex-1 bg-foreground/10" aria-hidden />
            <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="stagger mt-3 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.attachments.map((attachment) => (
              <AttachedPersonalDocumentCard
                key={attachment.id}
                tripId={tripId}
                canDetach={attachment.personalDocument.userId === user.id}
                owner={{
                  id: attachment.personalDocument.user.id,
                  name: attachment.personalDocument.user.name,
                  imageKey: attachment.personalDocument.user.imageKey,
                }}
                document={{
                  id: attachment.personalDocument.id,
                  title: attachment.personalDocument.title,
                  kind: attachment.personalDocument.kind,
                  storageKey: attachment.personalDocument.storageKey,
                  mimeType: attachment.personalDocument.mimeType,
                  fullName: attachment.personalDocument.fullName,
                  documentNumber: attachment.personalDocument.documentNumber,
                  issuedOn: attachment.personalDocument.issuedOn ? formatDate(attachment.personalDocument.issuedOn) : null,
                  expiresOn: attachment.personalDocument.expiresOn ? formatDate(attachment.personalDocument.expiresOn) : null,
                }}
              />
            ))}
            {group.documents.map((document) => (
              <DocumentCard
                key={document.id}
                tripId={tripId}
                members={memberOptions}
                document={{
                  id: document.id,
                  title: document.title,
                  kind: document.kind,
                  storageKey: document.storageKey,
                  mimeType: document.mimeType,
                  userId: document.userId,
                  userName: document.user.name,
                  userImageKey: document.user.imageKey,
                }}
              />
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
