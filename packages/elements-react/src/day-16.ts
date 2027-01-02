import r2wc from '@r2wc/react-to-web-component';
import { Day16 } from '@repo/react/day-16';

customElements.define(
  'react-day-16',
  r2wc(Day16, { props: { label: 'string', stepTime: 'number' } }),
);
