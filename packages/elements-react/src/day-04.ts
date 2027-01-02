import r2wc from '@r2wc/react-to-web-component';
import { Day04 } from '@repo/react/day-04';

customElements.define(
  'react-day-04',
  r2wc(Day04, { props: { label: 'string', interval: 'number' } }),
);
