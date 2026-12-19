import {
  BedDouble,
  Bus,
  Car,
  CarFront,
  Route,
  Ship,
  TrainFront,
  Circle,
  Handshake,
  Plane,
  Shield,
  Ticket,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  FLIGHT: Plane,
  STAY: BedDouble,
  ACTIVITY: Ticket,
  INSURANCE: Shield,
  FOOD: Utensils,
  TRANSPORT: Car,
  SETTLEMENT: Handshake,
  DINNER: Utensils,
  TRANSFER: Car,
  TRANSIT: TrainFront,
  TRANSPORT_TRAIN: TrainFront,
  TRANSPORT_BUS: Bus,
  TRANSPORT_FERRY: Ship,
  TRANSPORT_CAR: CarFront,
  TRANSPORT_OTHER: Route,
  MEETUP: Users,
  OTHER: Circle,
};

export function KindIcon({ kind, className }: { kind: string; className?: string }) {
  const Icon = ICONS[kind] ?? Circle;
  return <Icon className={className ?? "size-4"} aria-hidden />;
}
