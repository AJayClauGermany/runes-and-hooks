import r2wc from '@r2wc/react-to-web-component';
import { Day02 } from '@repo/react/day-02';

customElements.define('react-day-02', r2wc(Day02, { props: { label: 'string' } }));
