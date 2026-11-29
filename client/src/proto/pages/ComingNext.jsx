import { useLocation } from 'react-router-dom';
import { useI18n } from '../i18n.jsx';
import { Card } from '../ui/Card.jsx';
import { EmptyState } from '../ui/states.jsx';
import Button from '../ui/Button.jsx';
import PageHeader from './PageHeader.jsx';

const KEYS = { departments: 'nav.departments', reports: 'nav.reports', content: 'nav.content', audit: 'nav.audit', settings: 'nav.settings' };

/** Sidebar entries whose screens are designed in a later round. They exist so the navigation is complete. */
export default function ComingNext() {
  const { t } = useI18n();
  const section = useLocation().pathname.split('/').pop();
  const title = t(KEYS[section] || 'nav.overview');
  return (
    <>
      <PageHeader title={title} />
      <Card><EmptyState icon="clock" title={t('coming.title')} body={t('coming.body', { name: title })} action={<Button variant="secondary" to="/proto/admin/cases">{t('nav.cases')}</Button>} /></Card>
    </>
  );
}
