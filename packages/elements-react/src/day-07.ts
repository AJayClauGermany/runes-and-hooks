import r2wc from '@r2wc/react-to-web-component';
import { Day07 } from '@repo/react/day-07';

customElements.define(
  'react-day-07',
  r2wc(Day07, { props: { label: 'string', initialText: 'string' } }),
);
