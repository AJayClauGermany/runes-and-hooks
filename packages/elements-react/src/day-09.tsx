import r2wc from '@r2wc/react-to-web-component';
import { Day09 } from '@repo/react/day-09';

interface Props {
  label?: string;
  target?: string;
}

/** An attribute is a text, so the element takes a date as one, such as `2024-12-25T00:00`. */
function Day09Element({ label, target }: Props) {
  return <Day09 label={label} target={target ? new Date(target) : undefined} />;
}

customElements.define(
  'react-day-09',
  r2wc(Day09Element, { props: { label: 'string', target: 'string' } }),
);
