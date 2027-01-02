import r2wc from '@r2wc/react-to-web-component';
import { Day08 } from '@repo/react/day-08';

customElements.define('react-day-08', r2wc(Day08, { props: { label: 'string', pairs: 'number' } }));
