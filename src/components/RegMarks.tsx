/**
 * Registration marks (+) di 4 sudut container utama, gaya gambar teknik.
 * Container induk harus `relative`.
 */
export default function RegMarks() {
  const base = 'pointer-events-none absolute select-none font-mono text-xs leading-none text-dark/35';
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span className={`${base} left-0 -top-3`}>+</span>
      <span className={`${base} right-0 -top-3`}>+</span>
      <span className={`${base} -bottom-3 left-0`}>+</span>
      <span className={`${base} -bottom-3 right-0`}>+</span>
    </span>
  );
}
