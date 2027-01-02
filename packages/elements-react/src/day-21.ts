import r2wc from '@r2wc/react-to-web-component';
import { Day21 } from '@repo/react/day-21';

customElements.define('react-day-21', r2wc(Day21, { props: { label: 'string' } }));
