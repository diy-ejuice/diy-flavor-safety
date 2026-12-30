export type Category = 'Avoid' | 'Caution' | 'Research';

export interface Vendor {
  code: string;
  name: string;
  flavorCount: number;
}

export interface FlavorIngredient {
  casNumber: string;
  sdsUrl: string | null;
  manual: boolean | null;
  created: string;
  updated: string | null;
}

export interface Flavor {
  name: string;
  vendor: string;
  category: Category;
  casNumbers: string[];
  ingredients: FlavorIngredient[];
}

export interface IngredientLink {
  title: string;
  href: string;
}

export interface Ingredient {
  name: string;
  category: Category;
  casNumber: string;
  description: string | null;
  created: string;
  updated: string | null;
  links: IngredientLink[] | null;
}

export interface Nodes<T> {
  nodes: T[];
}

export interface SiteData {
  site: {
    siteMetadata: {
      title: string;
      description: string;
      author: string;
    };
  };
}

/** One row of the flavor search table: a flavor and one of its ingredients. */
export interface FlavorRow {
  flavor: Pick<Flavor, 'name' | 'vendor' | 'category' | 'casNumbers'> & {
    ingredients: Pick<FlavorIngredient, 'casNumber' | 'created'>[];
    created: string;
    slug: string;
  };
  vendor: Pick<Vendor, 'code' | 'name'> & { slug: string };
  ingredient: Pick<Ingredient, 'casNumber' | 'category' | 'name'> & {
    slug: string;
  };
}

export type SortColumn =
  'vendor' | 'flavor' | 'ingredient' | 'category' | 'created';

export interface SortRequest {
  results: FlavorRow[];
  column: SortColumn | null;
  direction: boolean;
}
