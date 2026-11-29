import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';

const VARIANTS = {
  primary: 'bg-navy-700 text-white hover:bg-navy-800 border-transparent',
  secondary: 'bg-white text-navy-700 border-navy-700/40 hover:bg-tint',
  ghost: 'bg-transparent text-navy-700 border-transparent hover:bg-tint',
  danger: 'bg-danger-fg text-white hover:bg-[#912018] border-transparent',
};
const SIZES = { md: 'min-h-11 px-4 text-sm', sm: 'min-h-9 px-3 text-sm' }; // 44px tap target by default (phones)

/**
 * Button. Pass `to` to render a router link that looks like a button.
 * `loading` keeps the width, shows a spinner and blocks double-submits.
 */
export default function Button({ variant = 'primary', size = 'md', icon, loading = false, to, className = '', children, disabled, type = 'button', ...rest }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-xl border font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const inner = (
    <>
      {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : icon && <Icon name={icon} size={18} />}
      {children}
    </>
  );
  if (to) return <Link to={to} className={cls} {...rest}>{inner}</Link>;
  return <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>{inner}</button>;
}
