import type { CreatePagesArgs, GatsbyNode } from 'gatsby';
import { resolve } from 'path';

import type { Flavor, Ingredient, Nodes, Vendor } from '../src/types';
import { getFlavorSlug, getIngredientSlug, getVendorSlug } from '../src/utils';

const createPagesFor = async <T extends object>(
  pageName: string,
  query: string,
  slugBuilder: (node: T) => string,
  { actions, graphql, reporter }: CreatePagesArgs
) => {
  const { createPage } = actions;
  const result = await graphql<{ pageJson: Nodes<T> }>(query);
  const component = resolve(`src/pages/${pageName}.tsx`);

  if (result.errors || !result.data) {
    reporter.panicOnBuild('Error while running GraphQL query.');
    return;
  }

  result.data.pageJson.nodes.forEach((node) => {
    const path = slugBuilder(node);

    reporter.info(`Created page for ${path}`);
    createPage({
      context: { ...node },
      component,
      path
    });
  });
};

const createVendorPages = (options: CreatePagesArgs) =>
  createPagesFor<Pick<Vendor, 'code' | 'name'>>(
    'vendor',
    `
{
  pageJson: allVendorsJson {
    nodes {
      code
      name
    }
  }
}
`,
    getVendorSlug,
    options
  );

const createIngredientPages = (options: CreatePagesArgs) =>
  createPagesFor<Pick<Ingredient, 'name' | 'casNumber'>>(
    'ingredient',
    `
{
  pageJson: allIngredientsJson {
    nodes {
      name
      casNumber
    }
  }
}
`,
    getIngredientSlug,
    options
  );

const createFlavorPages = (options: CreatePagesArgs) =>
  createPagesFor<
    Pick<Flavor, 'name' | 'vendor' | 'casNumbers' | 'ingredients'>
  >(
    'flavor',
    `
{
  pageJson: allFlavorsJson {
    nodes {
      name
      vendor
      casNumbers
      ingredients {
        casNumber
        created
        updated
      }
    }
  }
}
`,
    getFlavorSlug,
    options
  );

export const createPages: GatsbyNode['createPages'] = async (options) => {
  await createFlavorPages(options);
  await createVendorPages(options);
  await createIngredientPages(options);
};
