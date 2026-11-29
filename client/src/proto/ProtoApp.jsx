import { Navigate, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './i18n.jsx';
import { ToastProvider } from './ui/Toast.jsx';
import { CasesProvider } from './cases.jsx';
import AdminShell from './shell/AdminShell.jsx';
import Overview from './pages/Overview.jsx';
import CaseQueue from './pages/CaseQueue.jsx';
import CaseDetail from './pages/CaseDetail.jsx';
import DesignSystem from './pages/DesignSystem.jsx';
import ComingNext from './pages/ComingNext.jsx';

/**
 * Admin panel UI prototype. Runs on sample data only (no server calls), mounted at /proto.
 * The real, working app is untouched.
 */
export default function ProtoApp() {
  return (
    <I18nProvider>
      <ToastProvider>
        <CasesProvider>
          <Routes>
            <Route path="admin" element={<AdminShell />}>
              <Route index element={<Overview />} />
              <Route path="cases" element={<CaseQueue />} />
              <Route path="cases/:id" element={<CaseDetail />} />
              {['departments', 'reports', 'content', 'audit', 'settings'].map((p) => <Route key={p} path={p} element={<ComingNext />} />)}
            </Route>
            <Route path="design-system" element={<AdminShell />}><Route index element={<DesignSystem />} /></Route>
            <Route path="*" element={<Navigate to="admin" replace />} />
          </Routes>
        </CasesProvider>
      </ToastProvider>
    </I18nProvider>
  );
}
