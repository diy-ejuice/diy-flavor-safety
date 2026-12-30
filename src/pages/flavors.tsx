import { graphql, Link, type PageProps } from 'gatsby';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Card,
  Container,
  Row,
  Col,
  Table,
  Modal,
  Spinner
} from 'react-bootstrap';

import 'pages/flavors.scss';
import CategoryInfo from 'components/CategoryInfo';
import Layout from 'components/Layout';
import SearchForm from 'components/SearchForm';
import SEO from 'components/SEO';
import SortIcon from 'components/SortIcon';
import type {
  FlavorRow,
  Flavor,
  FlavorIngredient,
  Ingredient,
  Nodes,
  SortColumn,
  SortRequest,
  Vendor
} from 'types';
import { getFlavorSlug, getVendorSlug, getIngredientSlug } from 'utils';
import { createSortWorker } from 'workers/sortWorker';

interface FlavorsPageData {
  vendors: Nodes<Pick<Vendor, 'code' | 'name'>>;
  flavors: Nodes<
    Pick<Flavor, 'category' | 'casNumbers' | 'name' | 'vendor'> & {
      ingredients: Pick<FlavorIngredient, 'casNumber' | 'created'>[];
    }
  >;
  ingredients: Nodes<Pick<Ingredient, 'casNumber' | 'category' | 'name'>>;
}

interface SortedRows {
  request: SortRequest | null;
  results: FlavorRow[];
}

export default function FlavorsPage({ data }: PageProps<FlavorsPageData>) {
  const {
    vendors: { nodes: vendors },
    flavors: { nodes: flavors },
    ingredients: { nodes: ingredients }
  } = data;

  // eslint-disable-next-line react-hooks/use-memo
  const SortWorker = useMemo(createSortWorker, []);
  const rows = useMemo(() => {
    const result: FlavorRow[] = [];

    for (const flavor of flavors) {
      const { vendor: vendorCode, casNumbers } = flavor;
      const vendor = vendors.find((vend) => vend.code === vendorCode)!;
      const matchingIngredients = casNumbers.map((casNumber) =>
        ingredients.find((ingredient) => ingredient.casNumber === casNumber)!
      );

      for (const ingredient of matchingIngredients) {
        const { created } = flavor.ingredients.find(
          (ingredientNode) => ingredientNode.casNumber === ingredient.casNumber
        )!;

        result.push({
          flavor: {
            ...flavor,
            created,
            slug: getFlavorSlug(flavor)
          },
          vendor: {
            ...vendor,
            slug: getVendorSlug(vendor)
          },
          ingredient: {
            ...ingredient,
            slug: getIngredientSlug(ingredient)
          }
        });
      }
    }

    return result;
  }, [vendors, flavors, ingredients]);

  const [selectedVendor, setSelectedVendor] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [selectedIngredient, setSelectedIngredient] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Avoid',
    'Caution'
  ]);
  const [sorted, setSorted] = useState<SortedRows>({
    request: null,
    results: []
  });
  const [sort, setSort] = useState<Pick<SortRequest, 'column' | 'direction'>>({
    column: null,
    direction: false
  });
  // requests posted to the worker which have not been answered yet, oldest first
  const pendingRequests = useRef<SortRequest[]>([]);

  const flavorMatches = useCallback(
    ({ flavor, vendor, ingredient }: FlavorRow) => {
      const lowerFlavor = selectedFlavor?.toLowerCase?.();
      const lowerVendor = selectedVendor?.toLowerCase?.();
      const lowerIngredient = selectedIngredient?.toLowerCase?.();
      const hasCategories = selectedCategories?.length;

      return (
        (!lowerFlavor || flavor.name.toLowerCase().includes(lowerFlavor)) &&
        (!lowerVendor ||
          vendor.name.toLowerCase().includes(lowerVendor) ||
          vendor.code.toLowerCase().includes(lowerVendor) ||
          (vendor.code === 'TPA' && lowerVendor === 'tfa')) &&
        (!lowerIngredient ||
          ingredient.name.toLowerCase().includes(lowerIngredient)) &&
        (!hasCategories ||
          selectedCategories.some((category) => category === flavor.category))
      );
    },
    [selectedCategories, selectedFlavor, selectedIngredient, selectedVendor]
  );

  const sortRequest = useMemo<SortRequest>(
    () => ({ results: rows.filter(flavorMatches), ...sort }),
    [rows, flavorMatches, sort]
  );
  const hasMatches = sortRequest.results.length > 0;
  const sorting = hasMatches && sorted.request !== sortRequest;
  const results = hasMatches ? sorted.results : [];

  const onVendorChange = useCallback(
    (vendor: string) => setSelectedVendor(vendor),
    []
  );
  const onFlavorChange = useCallback(
    (flavor: string) => setSelectedFlavor(flavor),
    []
  );
  const onIngredientChange = useCallback(
    (ingredient: string) => setSelectedIngredient(ingredient),
    []
  );
  const onCategoryChange = useCallback(
    (categories: string[]) => setSelectedCategories(categories),
    []
  );
  const onSortChange = useCallback(
    (column: SortColumn, direction: boolean) => setSort({ column, direction }),
    []
  );

  useEffect(() => {
    if (!SortWorker) {
      return;
    }

    const onSorted = ({ data: sortedResults }: MessageEvent<FlavorRow[]>) => {
      // the worker answers in order, so this belongs to the oldest request
      const request = pendingRequests.current.shift() ?? null;

      // skip results which have been superseded by a newer request
      if (!pendingRequests.current.length) {
        setSorted({ request, results: sortedResults });
      }
    };

    SortWorker.addEventListener('message', onSorted);

    return () => SortWorker.removeEventListener('message', onSorted);
  }, [SortWorker]);

  useEffect(() => {
    if (SortWorker && sortRequest.results.length) {
      pendingRequests.current.push(sortRequest);
      SortWorker.postMessage(sortRequest);
    }
  }, [SortWorker, sortRequest]);

  return (
    <Layout>
      <SEO title="Browse Flavors" />
      <Modal
        show={sorting}
        animation={false}
        dialogClassName="diy-search-modal"
      >
        <div className="diy-spinner-container">
          <div className="m-2">
            <Spinner animation="border" role="status" variant="danger" />
            <h4 className="mt-2">Loading</h4>
          </div>
        </div>
      </Modal>
      <Container>
        <Row>
          <Col>
            <Card body className="mb-4">
              <Card.Title>
                <h3>Search Flavors</h3>
              </Card.Title>
              <SearchForm
                onVendorChange={onVendorChange}
                onFlavorChange={onFlavorChange}
                onIngredientChange={onIngredientChange}
                onCategoryChange={onCategoryChange}
                selected={{
                  category: selectedCategories,
                  flavor: selectedFlavor,
                  ingredient: selectedIngredient,
                  vendor: selectedVendor
                }}
              />
            </Card>
          </Col>
        </Row>
        <Row>
          <Col className="text-end text-muted mb-4">
            {results?.length
              ? `${results.length} results displayed (${rows.length} total)`
              : null}
          </Col>
        </Row>
        <Row>
          <Col>
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>
                    Vendor <SortIcon column="vendor" onToggle={onSortChange} />
                  </th>
                  <th>
                    Flavor <SortIcon column="flavor" onToggle={onSortChange} />
                  </th>
                  <th>
                    Ingredient{' '}
                    <SortIcon column="ingredient" onToggle={onSortChange} />
                  </th>
                  <th>
                    Added <SortIcon column="created" onToggle={onSortChange} />
                  </th>
                  <th>
                    Category{' '}
                    <SortIcon column="category" onToggle={onSortChange} />
                  </th>
                </tr>
              </thead>
              <tbody>
                {results?.length ? (
                  results.map((result) => {
                    const { flavor, vendor, ingredient } = result;
                    const { created } = flavor.ingredients.find(
                      (ingredientNode) =>
                        ingredientNode.casNumber === ingredient.casNumber
                    )!;
                    const key = `${vendor.code}-${flavor.name}-${ingredient.casNumber}`;

                    return (
                      <tr key={key}>
                        <td>
                          <Link to={vendor.slug}>{vendor.name}</Link>
                        </td>
                        <td>
                          <Link to={flavor.slug}>{flavor.name}</Link>
                        </td>
                        <td>
                          <Link to={ingredient.slug}>{ingredient.name}</Link>
                        </td>
                        <td>{created}</td>
                        <td className="text-center">
                          <CategoryInfo category={flavor.category} />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center">
                      No flavors were found with your current search parameters!
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Col>
        </Row>
      </Container>
    </Layout>
  );
}

export const query = graphql`
  query FlavorsSearchQuery {
    vendors: allVendorsJson {
      nodes {
        code
        name
      }
    }
    flavors: allFlavorsJson {
      nodes {
        category
        casNumbers
        ingredients {
          casNumber
          created
        }
        name
        vendor
      }
    }
    ingredients: allIngredientsJson {
      nodes {
        casNumber
        category
        name
      }
    }
  }
`;
