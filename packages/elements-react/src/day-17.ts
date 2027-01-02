import r2wc from '@r2wc/react-to-web-component';
import { Day17 } from '@repo/react/day-17';

customElements.define(
  'react-day-17',
  r2wc(Day17, { props: { label: 'string', initialBudget: 'number' } }),
);
