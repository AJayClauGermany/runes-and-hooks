import r2wc from '@r2wc/react-to-web-component';
import { Day24 } from '@repo/react/day-24';

customElements.define(
  'react-day-24',
  r2wc(Day24, { props: { label: 'string', interval: 'number' } }),
);
