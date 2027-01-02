import r2wc from '@r2wc/react-to-web-component';
import { Day14 } from '@repo/react/day-14';

customElements.define('react-day-14', r2wc(Day14, { props: { label: 'string' } }));
