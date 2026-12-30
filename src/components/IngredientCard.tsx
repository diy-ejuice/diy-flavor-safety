import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'gatsby';
import { Fragment } from 'react';
import { Card, ListGroup, ListGroupItem } from 'react-bootstrap';

import CategoryInfo from 'components/CategoryInfo';
import type { Flavor, Ingredient, Vendor } from 'types';
import {
  getCategoryVariant,
  getFlavorSlug,
  getVendorSlug,
  getRelativeTime
} from 'utils';

interface IngredientCardProps extends Ingredient {
  flavors?: (Pick<Flavor, 'name' | 'vendor'> &
    Partial<Pick<Flavor, 'category'>>)[];
  vendors?: Pick<Vendor, 'code' | 'name'>[];
}

const Links = ({ links }: Pick<IngredientCardProps, 'links'>) =>
  links?.length ? (
    <Fragment>
      <h6>More Reading</h6>
      <ListGroup className="my-3" activeKey="">
        {links.map((link) => (
          <ListGroupItem
            action
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.title} <FontAwesomeIcon icon={faExternalLinkAlt} />
          </ListGroupItem>
        ))}
      </ListGroup>
    </Fragment>
  ) : null;

const Times = ({
  created,
  updated
}: Pick<IngredientCardProps, 'created' | 'updated'>) => (
  <Fragment>
    {' '}
    <h6>
      Added <abbr title={created}>{getRelativeTime(created)}</abbr>
    </h6>
    {updated && created !== updated ? (
      <h6>
        Updated <abbr title={updated}></abbr>
        {getRelativeTime(updated)}
      </h6>
    ) : null}
  </Fragment>
);

const Description = ({
  description
}: Pick<IngredientCardProps, 'description'>) =>
  description ? (
    <Fragment>
      <h6>Information / Notes</h6>
      <p>{description}</p>
    </Fragment>
  ) : null;

const Flavors = ({ flavors }: Pick<IngredientCardProps, 'flavors'>) =>
  flavors?.length ? (
    <Fragment>
      <h6 className="mb-3">Flavors with this ingredient ({flavors.length})</h6>
      <ListGroup>
        {flavors.map((flavor) => (
          <ListGroupItem
            action
            as={Link}
            key={`${flavor.vendor} ${flavor.name}`}
            to={getFlavorSlug(flavor)}
            variant={getCategoryVariant(flavor.category)}
          >
            {flavor.vendor} {flavor.name}
          </ListGroupItem>
        ))}
      </ListGroup>
    </Fragment>
  ) : null;

const Vendors = ({ vendors }: Pick<IngredientCardProps, 'vendors'>) =>
  vendors?.length ? (
    <Fragment>
      <h6>Vendors using this ingredient ({vendors.length})</h6>
      <ListGroup className="my-3">
        {vendors.map((vendor) => (
          <ListGroupItem
            action
            as={Link}
            key={vendor.code}
            to={getVendorSlug(vendor)}
          >
            {vendor.name}
          </ListGroupItem>
        ))}
      </ListGroup>
    </Fragment>
  ) : null;

export default function IngredientCard({
  casNumber,
  category,
  created,
  description,
  links,
  name,
  flavors,
  updated,
  vendors
}: IngredientCardProps) {
  return (
    <Card className="my-3">
      <Card.Header>
        <h3>
          <span>
            {name} (CAS #
            <a
              href={`http://www.commonchemistry.org/ChemicalDetail.aspx?ref=${casNumber}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {casNumber} <FontAwesomeIcon icon={faExternalLinkAlt} size="xs" />
            </a>
            )
          </span>
          <CategoryInfo
            category={category}
            badgeProps={{ className: 'float-end' }}
          />
        </h3>
      </Card.Header>
      <Card.Body>
        <Times created={created} updated={updated} />
        <Description description={description} />
        <Links links={links} />
        <Vendors vendors={vendors} />
        <Flavors flavors={flavors} />
      </Card.Body>
    </Card>
  );
}
