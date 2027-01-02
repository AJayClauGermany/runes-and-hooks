import r2wc from '@r2wc/react-to-web-component';
import { Day05 } from '@repo/react/day-05';

customElements.define(
  'react-day-05',
  r2wc(Day05, { props: { label: 'string', interval: 'number' } }),
);
