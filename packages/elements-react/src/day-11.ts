import r2wc from '@r2wc/react-to-web-component';
import { Day11 } from '@repo/react/day-11';

customElements.define('react-day-11', r2wc(Day11, { props: { label: 'string' } }));
