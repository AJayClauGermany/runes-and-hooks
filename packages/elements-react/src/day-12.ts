import r2wc from '@r2wc/react-to-web-component';
import { Day12 } from '@repo/react/day-12';

customElements.define('react-day-12', r2wc(Day12, { props: { label: 'string' } }));
