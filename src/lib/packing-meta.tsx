import { Backpack, Bath, Briefcase, FileText, Glasses, Handbag, Luggage, Package, Pill, Plug } from "lucide-react";
import { IconShirt } from "@tabler/icons-react";
import {
  CATEGORY_LABELS,
  LUGGAGE_LABELS,
  isLuggageKind,
  isPackingCategory,
  type LuggageKind,
  type PackingCategory,
} from "@/lib/packing-list";

const KIND_ICONS: Record<LuggageKind, (props: { className?: string }) => React.ReactNode> = {
  PACK: Backpack,
  BAG: Handbag,
  TROLLEY: Luggage,
  LUGGAGE: Briefcase,
};

const CATEGORY_ICONS: Record<PackingCategory, (props: { className?: string }) => React.ReactNode> = {
  CLOTHES: IconShirt,
  TOILETRIES: Bath,
  ELECTRONICS: Plug,
  DOCUMENTS: FileText,
  HEALTH: Pill,
  ACCESSORIES: Glasses,
  OTHER: Package,
};

export const CATEGORY_COLORS: Record<PackingCategory, string> = {
  CLOTHES: "tone-sky",
  TOILETRIES: "tone-teal",
  ELECTRONICS: "tone-indigo",
  DOCUMENTS: "tone-amber",
  HEALTH: "tone-rose",
  ACCESSORIES: "tone-orange",
  OTHER: "tone-slate",
};

export const KIND_COLORS: Record<LuggageKind, string> = {
  PACK: "tone-emerald",
  BAG: "tone-amber",
  TROLLEY: "tone-sky",
  LUGGAGE: "tone-violet",
};

export function LuggageKindIcon({ kind, className = "size-4" }: { kind: string; className?: string }) {
  if (!isLuggageKind(kind)) return null;
  const Icon = KIND_ICONS[kind];
  return <Icon className={className} />;
}

export function PackingCategoryIcon({ category, className = "size-4" }: { category: string; className?: string }) {
  if (!isPackingCategory(category)) return null;
  const Icon = CATEGORY_ICONS[category];
  return <Icon className={className} />;
}

export function luggageLabel(kind: string) {
  return isLuggageKind(kind) ? LUGGAGE_LABELS[kind] : kind;
}

export function categoryLabel(category: string) {
  return isPackingCategory(category) ? CATEGORY_LABELS[category] : category;
}
