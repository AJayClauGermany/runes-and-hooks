import r2wc from '@r2wc/react-to-web-component';
import { Day23 } from '@repo/react/day-23';

customElements.define(
  'react-day-23',
  r2wc(Day23, { props: { label: 'string', interval: 'number', sendDelay: 'number' } }),
);
