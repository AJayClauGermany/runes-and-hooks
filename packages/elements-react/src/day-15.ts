import r2wc from '@r2wc/react-to-web-component';
import { Day15 } from '@repo/react/day-15';

customElements.define('react-day-15', r2wc(Day15, { props: { label: 'string' } }));
