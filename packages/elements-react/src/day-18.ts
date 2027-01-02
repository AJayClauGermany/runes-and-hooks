import r2wc from '@r2wc/react-to-web-component';
import { Day18 } from '@repo/react/day-18';

customElements.define('react-day-18', r2wc(Day18, { props: { label: 'string' } }));
