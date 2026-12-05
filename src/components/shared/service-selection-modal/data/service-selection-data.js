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

export const DEFAULT_ASSISTANT = null;

export const DEFAULT_ASSISTANT_SERVICES = [];

export function resolveServiceIcon(iconKey) {
  return SERVICE_ICON_MAP[iconKey] || Package;
}
