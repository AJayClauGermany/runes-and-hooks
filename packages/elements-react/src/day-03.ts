import r2wc from '@r2wc/react-to-web-component';
import { Day03 } from '@repo/react/day-03';

customElements.define('react-day-03', r2wc(Day03, { props: { label: 'string' } }));
