/**
 * Tallene fra globals.css (--page-padding, --gutter, --page-inline), i px fordi
 * sizes ikke kjenner rot-fonten. Endres de der, må de endres her.
 */
const CONTENT_MAX = 2560;
const GUTTER = 16;
const PADDING = { sm: 16, md: 24, lg: 32 };

/** Et kort som spenner n av k kolonner: (innholdsbredde + gutter) * n/k - gutter */
type Columns = [n: number, k: number];

const width = ([n, k]: Columns, pad: number) =>
  `calc((min(100vw - ${2 * pad}px, ${CONTENT_MAX}px) + ${GUTTER}px) * ${n / k} - ${GUTTER}px)`;

/** `sizes` for et bilde som spenner Columns på SM (≤599 px), MD (≤1023 px) og LG */
export const columnSizes = (sm: Columns, md: Columns, lg: Columns) =>
  `(max-width: 599px) ${width(sm, PADDING.sm)}, (max-width: 1023px) ${width(md, PADDING.md)}, ${width(lg, PADDING.lg)}`;
