import r2wc from '@r2wc/react-to-web-component';
import { Day20 } from '@repo/react/day-20';

customElements.define('react-day-20', r2wc(Day20, { props: { label: 'string' } }));
