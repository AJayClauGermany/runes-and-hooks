import r2wc from '@r2wc/react-to-web-component';
import { Day06 } from '@repo/react/day-06';

customElements.define('react-day-06', r2wc(Day06, { props: { label: 'string' } }));
