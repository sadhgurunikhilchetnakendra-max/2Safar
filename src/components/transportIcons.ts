import type { LucideIcon } from 'lucide-react';
import { Bus, Car, Navigation, Plane, Train } from 'lucide-react';
import type { TransportMode } from '../types';

export const MODE_ICON: Record<TransportMode, LucideIcon> = {
  gov_bus: Bus,
  private_bus: Bus,
  cab_bus: Car,
  train: Train,
  auto: Navigation,
  road: Car,
  flight: Plane,
};
