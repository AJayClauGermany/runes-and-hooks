import r2wc from '@r2wc/react-to-web-component';
import { Day13 } from '@repo/react/day-13';

customElements.define('react-day-13', r2wc(Day13, { props: { label: 'string' } }));
