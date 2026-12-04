import {
  Briefcase,
  Clock,
  FileText,
  Package,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';

/**
 * Maps service icon identifiers to Lucide icon components.
 * Falls back to Package when an unrecognized key is provided.
 */
export const SERVICE_ICON_MAP = {
  'shopping-cart': ShoppingCart,
  package: Package,
  documents: FileText,
  queue: Clock,
  errands: Briefcase,
  custom: Sparkles,
};

/**
 * Local mock assistant used when ServiceSelectionModal is rendered standalone
 * without external props. Replace with real assistant data during integration.
 */
export const DEFAULT_ASSISTANT = {
  id: 'assistant-104',
  name: 'Omar Al-Masri',
  initials: 'OA',
  rating: 4.9,
  completedTasks: 128,
  isAvailable: true,
};

/**
 * Local mock services matching the Figma design reference.
 */
export const DEFAULT_ASSISTANT_SERVICES = [
  {
    id: 'shopping-assistance',
    slug: 'shopping-assistance',
    title: 'Shopping Assistance',
    description: 'Shopping list and delivery details',
    iconKey: 'shopping-cart',
  },
  {
    id: 'pickup-dropoff',
    slug: 'pickup-dropoff',
    title: 'Pickup & Drop-off',
    description: 'Pickup and drop-off details',
    iconKey: 'package',
  },
];

export function resolveServiceIcon(iconKey) {
  return SERVICE_ICON_MAP[iconKey] || Package;
}
