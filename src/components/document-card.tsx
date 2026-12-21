"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { Download, EllipsisVertical, FileText, Pencil, Printer, Save, Trash2, X } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { Field, Select } from "@/components/fields";
import { MemberTag } from "@/components/member-tag";
import { StoredImage } from "@/components/stored-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { deleteDocument, updateDocument } from "@/lib/actions/documents";
import { useT } from "@/i18n/client";
import { isolateName } from "@/lib/bidi";
import { DOCUMENT_KINDS, documentKindLabel } from "@/lib/constants";

const menuItemClass =
  "menu-item";

type Member = { id: string; name: string };

export type TripDocument = {
  id: string;
  title: string;
  kind: string;
  storageKey: string;
  mimeType: string;
  userId: string;
  userName: string;
  userImageKey: string | null;
};

function fileName(title: string, mimeType: string) {
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "application/pdf": "pdf",
  };
  const base = title.trim().replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "") || "document";
  return `${base}.${extensions[mimeType] ?? "jpg"}`;
}

function isPdf(mimeType: string) {
  return mimeType === "application/pdf";
}

// PDFs open in the browser's own viewer: the app sends X-Frame-Options: DENY, so they can't be framed in-page.
function openInNewTab(src: string) {
  window.open(src, "_blank", "noopener,noreferrer");
}

function printDocument(src: string, title: string, mimeType: string) {
  if (isPdf(mimeType)) {
    // The browser's PDF viewer has its own print button.
    openInNewTab(src);
    return;
  }
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc || !frame.contentWindow) {
    frame.remove();
    return;
  }
  const safeTitle = title.replace(/[&<>"]/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    return "&quot;";
  });
  doc.open();
  doc.write(
    `<!DOCTYPE html><html><head><title>${safeTitle}</title><style>@page{margin:12mm}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100vh;object-fit:contain}</style></head><body><img alt="" src="${src}" /></body></html>`,
  );
  doc.close();
  const image = doc.querySelector("img");
  const start = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    frame.contentWindow?.addEventListener("afterprint", () => frame.remove(), { once: true });
  };
  if (image?.complete) start();
  else image?.addEventListener("load", start, { once: true });
}

async function downloadDocument(src: string, filename: string) {
  const response = await fetch(src);
  if (!response.ok) return;
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function DocumentCard({
  tripId,
  document,
  members,
}: {
  tripId: string;
  document: TripDocument;
  members: Member[];
}) {
  const t = useT("documents");
  const tCommon = useT("common");
  const tLabels = useT("labels");
  const kindLabel = (kind: string) => documentKindLabel(tLabels, kind);
  const [viewing, setViewing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const src = `/api/files/${document.storageKey}`;
  const filename = fileName(document.title, document.mimeType);
  const view = () => (isPdf(document.mimeType) ? openInNewTab(src) : setViewing(true));

  return (
    <Card className="pt-0">
      <button
        type="button"
        className="group/thumb block w-full cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        aria-label={t("card.view", { title: document.title })}
        onClick={view}
      >
        {isPdf(document.mimeType) ? (
          <span className="tone-sky flex aspect-[4/3] w-full flex-col items-center justify-center gap-2">
            <FileText className="size-10 text-[var(--tone-icon)]" />
            <span className="text-xs font-medium tracking-wide">{t("card.pdfOpen")}</span>
          </span>
        ) : (
          <StoredImage
            src={src}
            alt={document.title}
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover/thumb:scale-[1.03]"
          />
        )}
      </button>
      <CardHeader>
        <CardTitle>
          <button type="button" className="text-start hover:underline" onClick={view}>
            <bdi>{document.title}</bdi>
          </button>
        </CardTitle>
        <CardDescription>
          <span className="inline-flex flex-wrap items-center gap-1">
            {kindLabel(document.kind)} ·{" "}
            <MemberTag userId={document.userId} name={document.userName} imageKey={document.userImageKey} />
          </span>
        </CardDescription>
        {deleteError ? <p className="text-xs text-destructive">{deleteError}</p> : null}
        <CardAction>
          <Menu.Root>
            <Menu.Trigger
              className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
              aria-label={tCommon("actionsFor", { name: document.title })}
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
                  <Menu.Item className={menuItemClass} onClick={() => printDocument(src, document.title, document.mimeType)}>
                    <Printer className="size-3.5" />
                    {t("card.print")}
                  </Menu.Item>
                  <Menu.Item className={menuItemClass} onClick={() => void downloadDocument(src, filename)}>
                    <Download className="size-3.5" />
                    {t("card.download")}
                  </Menu.Item>
                  <Menu.Item className={`${menuItemClass} text-destructive`} onClick={() => setConfirmingDelete(true)}>
                    <Trash2 className="size-3.5" />
                    {tCommon("delete")}
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </CardAction>
      </CardHeader>
      <DeleteDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        message={t("card.confirmDelete", { title: document.title })}
        onConfirm={() => {
          setConfirmingDelete(false);
          setDeleteError(null);
          void deleteDocument(tripId, document.id).then((result) => {
            if (result && "error" in result && result.error) setDeleteError(result.error);
          });
        }}
      />
      <Dialog.Root open={viewing} onOpenChange={setViewing}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="dialog-popup max-w-5xl p-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-lg font-medium"><bdi>{document.title}</bdi></Dialog.Title>
                  <Dialog.Description className="text-sm text-muted-foreground">
                    {kindLabel(document.kind)} · {document.userName}
                  </Dialog.Description>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => printDocument(src, document.title, document.mimeType)}>
                    <Printer />
                    {t("card.print")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void downloadDocument(src, filename)}
                  >
                    <Download />
                    {t("card.download")}
                  </Button>
                  <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                    <X />
                  </Dialog.Close>
                </div>
              </div>
              <StoredImage src={src} alt={document.title} className="max-h-[75vh] w-full object-contain" />
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={editing} onOpenChange={setEditing}>
        <Dialog.Portal>
          <Dialog.Backdrop className="dialog-backdrop" />
          <Dialog.Viewport className="dialog-viewport">
            <Dialog.Popup className="dialog-popup max-w-lg">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-lg font-medium">{t("card.editTitle")}</Dialog.Title>
                  <Dialog.Description className="text-sm text-muted-foreground">
                    {t("card.editDescription")}
                  </Dialog.Description>
                </div>
                <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label={tCommon("close")}>
                  <X />
                </Dialog.Close>
              </div>
              <ActionForm
                action={updateDocument.bind(null, tripId, document.id)}
                submitLabel={tCommon("save")}
                submitIcon={<Save />}
                onSaved={() => setEditing(false)}
              >
                <Field label={t("form.title")}>
                  <Input name="title" defaultValue={document.title} required />
                </Field>
                <Field label={t("form.type")}>
                  <Select name="kind" defaultValue={document.kind}>
                    {DOCUMENT_KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {kindLabel(kind)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("form.traveler")}>
                  <Select name="userId" defaultValue={document.userId}>
                    {members.map((member) => (
                      <option key={member.id} value={member.id}>
                        {isolateName(member.name)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("form.image")}>
                  <Input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
                </Field>
              </ActionForm>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </Card>
  );
}
