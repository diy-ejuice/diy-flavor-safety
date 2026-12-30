import type { FlavorRow, SortColumn, SortRequest } from 'types';

type Comparator = (a: FlavorRow, b: FlavorRow) => number;

// This function is stringified and run inside of a web worker, so it cannot
// reference anything from outside of its own body (types are fine).
export default () => {
  const sortOnField =
    (getField: (row: FlavorRow) => string | null) =>
    (direction: boolean): Comparator =>
    (a, b) => {
      const first = getField(a) ?? '';
      const second = getField(b) ?? '';

      return direction
        ? first.localeCompare(second)
        : second.localeCompare(first);
    };

  const sortFunctions: Record<SortColumn, (direction: boolean) => Comparator> =
    {
      vendor: sortOnField((row) => row.vendor.name),
      flavor: sortOnField((row) => row.flavor.name),
      ingredient: sortOnField((row) => row.ingredient.name),
      category: sortOnField((row) => row.flavor.category),
      created: sortOnField((row) => row.flavor.created)
    };

  const defaultSort: Comparator = (a, b) =>
    sortFunctions.vendor(true)(a, b) ||
    sortFunctions.flavor(true)(a, b) ||
    sortFunctions.ingredient(true)(a, b);

  self.addEventListener(
    'message',
    ({ data: { results, column, direction } }: MessageEvent<SortRequest>) => {
      const newResults = results.slice(0);

      if (!column) {
        newResults.sort(defaultSort);
      } else {
        newResults.sort(sortFunctions[column](direction));
      }

      postMessage(newResults);
    }
  );
};
