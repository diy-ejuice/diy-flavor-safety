import { graphql, type PageProps } from 'gatsby';
import { useMemo } from 'react';
import { Container, Row } from 'react-bootstrap';

import Layout from 'components/Layout';
import SEO from 'components/SEO';
import VendorCard from 'components/VendorCard';
import type {
  Flavor,
  FlavorIngredient,
  Ingredient,
  Nodes,
  Vendor
} from 'types';

interface VendorsPageData {
  vendors: Nodes<Vendor>;
  flavors: Nodes<
    Pick<Flavor, 'name' | 'category' | 'casNumbers' | 'vendor'> & {
      ingredients: Pick<FlavorIngredient, 'casNumber'>[];
    }
  >;
  ingredients: Nodes<Pick<Ingredient, 'casNumber' | 'category' | 'name'>>;
}

export default function VendorsPage({ data }: PageProps<VendorsPageData>) {
  const {
    flavors: { nodes: flavors },
    ingredients: { nodes: ingredients },
    vendors: { nodes: vendors }
  } = data;

  const vendorData = useMemo(() => {
    const result = vendors.flatMap((vendor) => {
      const vendorFlavors = flavors.filter(
        (flavor) => flavor.vendor === vendor.code
      );
      const vendorIngredients = ingredients.filter((ingredient) =>
        vendorFlavors.some((vendorFlavor) =>
          vendorFlavor.casNumbers.includes(ingredient.casNumber)
        )
      );

      return vendorFlavors.length
        ? [
            {
              ...vendor,
              flavors: vendorFlavors,
              ingredients: vendorIngredients
            }
          ]
        : [];
    });

    result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [vendors, flavors, ingredients]);

  return (
    <Layout>
      <SEO title="Vendor Info" />
      <Container>
        <Row>
          <h1>Vendor Info</h1>
        </Row>
        {vendorData.map((vendor) => (
          <VendorCard
            {...vendor}
            key={vendor.code}
            flavors={vendor.flavors}
            ingredients={vendor.ingredients}
          />
        ))}
      </Container>
    </Layout>
  );
}

export const query = graphql`
  query VendorsSearchQuery {
    flavors: allFlavorsJson {
      nodes {
        casNumbers
        category
        name
        vendor
        ingredients {
          casNumber
        }
      }
    }
    ingredients: allIngredientsJson {
      nodes {
        casNumber
        category
        name
      }
    }
    vendors: allVendorsJson {
      nodes {
        code
        name
        flavorCount
      }
    }
  }
`;
