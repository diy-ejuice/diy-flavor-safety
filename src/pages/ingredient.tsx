import { useMemo } from 'react';
import pluralize from 'pluralize';
import { graphql, Link, type PageProps } from 'gatsby';
import { Container, Row, Col } from 'react-bootstrap';

import Layout from 'components/Layout';
import SEO from 'components/SEO';
import IngredientCard from 'components/IngredientCard';
import type { Flavor, Ingredient, Nodes, Vendor } from 'types';

interface IngredientPageData {
  ingredient: Ingredient;
  flavors: Nodes<Pick<Flavor, 'name' | 'category' | 'vendor'>>;
  vendors: Nodes<Pick<Vendor, 'code' | 'name'>>;
}

export default function IngredientPage({
  data
}: PageProps<IngredientPageData>) {
  const {
    ingredient,
    flavors: { nodes: flavors },
    vendors: { nodes: vendors }
  } = data;
  const ingredientVendors = useMemo(
    () =>
      vendors.filter((vendor) =>
        flavors.some((flavor) => flavor.vendor === vendor.code)
      ),
    [vendors, flavors]
  );
  const title = `Ingredient Info - ${ingredient.name}`;
  const description = `${ingredient.name} is used by ${
    ingredientVendors.length
  } ${pluralize('vendor', ingredientVendors.length)} in ${flavors.length} ${pluralize(
    'flavor',
    flavors.length
  )}.`;

  return (
    <Layout>
      <SEO title={title} description={description} />
      <Container>
        <Row className="mb-3">
          <Col>
            <Link to="/ingredients">Ingredients</Link>
            <span> &raquo; {ingredient.name}</span>
          </Col>
        </Row>
        <Row>
          <Col>
            <IngredientCard {...ingredient} flavors={flavors} />
          </Col>
        </Row>
      </Container>
    </Layout>
  );
}

export const query = graphql`
  query IngredientSearchQuery($casNumber: String) {
    ingredient: ingredientsJson(casNumber: { eq: $casNumber }) {
      category
      casNumber
      created
      description
      links {
        href
        title
      }
      name
      updated
    }
    flavors: allFlavorsJson(filter: { casNumbers: { in: [$casNumber] } }) {
      nodes {
        name
        category
        vendor
      }
    }
    vendors: allVendorsJson {
      nodes {
        code
        name
      }
    }
  }
`;
