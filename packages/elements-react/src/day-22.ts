import r2wc from '@r2wc/react-to-web-component';
import { Day22 } from '@repo/react/day-22';

customElements.define(
  'react-day-22',
  r2wc(Day22, { props: { label: 'string', initialName: 'string' } }),
);
