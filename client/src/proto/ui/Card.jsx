/** White surface, 12px radius, hairline border. Optional header with a right-aligned action. */
export function Card({ className = '', children, ...p }) {
  return <section className={`rounded-xl border border-line bg-white ${className}`} {...p}>{children}</section>;
}

export function CardHeader({ title, action, as: H = 'h2', className = '' }) {
  return (
    <div className={`flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6 ${className}`}>
      <H className="text-base font-semibold text-ink">{title}</H>
      {action}
    </div>
  );
}

export const CardBody = ({ className = '', children }) => <div className={`p-4 sm:p-6 ${className}`}>{children}</div>;
