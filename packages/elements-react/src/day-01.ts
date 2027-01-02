import r2wc from '@r2wc/react-to-web-component';
import { Day01 } from '@repo/react/day-01';

customElements.define('react-day-01', r2wc(Day01, { props: { label: 'string' } }));
