import r2wc from '@r2wc/react-to-web-component';
import { Day10 } from '@repo/react/day-10';

customElements.define(
  'react-day-10',
  r2wc(Day10, { props: { label: 'string', delay: 'number', message: 'string' } }),
);
