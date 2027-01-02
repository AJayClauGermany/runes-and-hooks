import r2wc from '@r2wc/react-to-web-component';
import { Day19 } from '@repo/react/day-19';

customElements.define('react-day-19', r2wc(Day19, { props: { label: 'string' } }));
