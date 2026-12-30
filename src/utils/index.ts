import { formatDistanceToNow, parseISO } from 'date-fns';

import type { Category, Flavor, Ingredient, Vendor } from '../types';

const getSlug = (slug: string) => slug.replace(/\s+/g, '-').toLowerCase();

export const getFlavorSlug = (flavor: Pick<Flavor, 'vendor' | 'name'>) =>
  getSlug(`/flavor/${flavor.vendor} ${flavor.name}`);

export const getIngredientSlug = (ingredient: Pick<Ingredient, 'name'>) =>
  getSlug(`/ingredient/${ingredient.name}`);

export const getVendorSlug = (vendor: Pick<Vendor, 'code' | 'name'>) =>
  getSlug(`/vendor/${vendor.code} ${vendor.name}`);

export const getCategoryVariant = (category?: Category) => {
  let badgeVariant;

  switch (category) {
    case 'Avoid':
      badgeVariant = 'danger';
      break;
    case 'Caution':
      badgeVariant = 'warning';
      break;
    default:
      badgeVariant = 'info';
      break;
  }

  return badgeVariant;
};

export const createWebWorker = (worker: () => void) => {
  if (typeof window !== 'object') {
    return;
  }

  const code = worker.toString();
  const blob = new Blob([`(${code})()`]);

  return new Worker(URL.createObjectURL(blob));
};

export const getRelativeTime = (date: string) =>
  formatDistanceToNow(parseISO(date), { addSuffix: true });
