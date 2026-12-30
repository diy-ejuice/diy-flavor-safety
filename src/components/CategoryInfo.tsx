import {
  Badge,
  OverlayTrigger,
  Tooltip,
  type BadgeProps
} from 'react-bootstrap';

import type { Category } from 'types';
import { getCategoryVariant } from 'utils';

interface CategoryInfoProps {
  badgeProps?: BadgeProps;
  category: Category;
}

export default function CategoryInfo({
  badgeProps,
  category
}: CategoryInfoProps) {
  const badgeVariant = getCategoryVariant(category);

  let textTooltip =
    'The vape toxicity of this ingredient is currently being researched.';

  if (category === 'Caution') {
    textTooltip =
      'There is evidence that this ingredient can be toxic when vaped.';
  } else if (category === 'Avoid') {
    textTooltip = 'There is evidence that this ingredient is toxic when vaped.';
  }

  return (
    <OverlayTrigger
      placement="left"
      overlay={(props) => <Tooltip {...props}>{textTooltip}</Tooltip>}
    >
      <Badge bg={badgeVariant} {...badgeProps}>
        {category}
      </Badge>
    </OverlayTrigger>
  );
}
