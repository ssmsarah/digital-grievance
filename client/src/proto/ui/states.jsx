import { Icon } from './icons.jsx';
import Button from './Button.jsx';
import { useI18n } from '../i18n.jsx';

/** Grey placeholder block shown while content loads. Screen readers hear one "Loading" message, not every block. */
export const Skeleton = ({ className = '' }) => <div className={`proto-skeleton rounded-lg bg-neutral-bg ${className}`} aria-hidden="true" />;

export function LoadingRegion({ children }) {
  const { t } = useI18n();
  return <div role="status" aria-busy="true"><span className="sr-only">{t('state.loading')}</span>{children}</div>;
}

export function SkeletonRows({ rows = 6 }) {
  return (
    <LoadingRegion>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4 sm:px-6">
            <Skeleton className="h-4 w-24" /><Skeleton className="h-4 flex-1" /><Skeleton className="hidden h-6 w-20 sm:block" /><Skeleton className="hidden h-6 w-20 sm:block" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

function Panel({ icon, tone, title, body, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${tone}`}><Icon name={icon} size={26} /></span>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      {body && <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export const EmptyState = ({ icon = 'inbox', title, body, action }) => <Panel icon={icon} tone="bg-tint text-navy-700" title={title} body={body} action={action} />;

export function ErrorState({ onRetry }) {
  const { t } = useI18n();
  return <div role="alert"><Panel icon="alert" tone="bg-danger-bg text-danger-fg" title={t('state.error.title')} body={t('state.error.body')} action={<Button icon="refresh" onClick={onRetry}>{t('common.retry')}</Button>} /></div>;
}

export function NoPermission() {
  const { t } = useI18n();
  return <Panel icon="lock" tone="bg-neutral-bg text-neutral-fg" title={t('state.forbidden.title')} body={t('state.forbidden.body')} action={<Button variant="secondary" to="/proto/admin">{t('state.forbidden.action')}</Button>} />;
}
