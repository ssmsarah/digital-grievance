import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { Protected } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import { About, Faqs } from './pages/Info.jsx';
import Profile from './pages/Profile.jsx';
import ProtoApp from './proto/ProtoApp.jsx';
import { Community, CommunityDetail } from './pages/Community.jsx';
import { Login, Signup } from './pages/Auth.jsx';
import { Notices, NoticeDetail } from './pages/Notices.jsx';
import { Jobs, JobDetail } from './pages/Jobs.jsx';
import { GrievanceList, GrievanceNew, GrievanceEdit, GrievanceDetail } from './pages/Grievances.jsx';
import { Notifications, Saved } from './pages/Account.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import { ManageNotices, ManageJobs, ManageCarousel } from './pages/admin/Manage.jsx';

const NotFound = () => <div className="py-16 text-center"><h1 className="text-2xl font-bold">Page not found</h1><Link to="/" className="text-blue-600 hover:underline">Go home</Link></div>;

export default function App() {
  return (
    <Routes>
      <Route path="proto/*" element={<ProtoApp />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="community" element={<Community />} />
        <Route path="community/:id" element={<CommunityDetail />} />
        <Route path="about" element={<About />} />
        <Route path="faqs" element={<Faqs />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="admin/login" element={<Login admin />} />

        <Route element={<Protected />}>
          <Route path="notices" element={<Notices />} />
          <Route path="notices/:id" element={<NoticeDetail />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="grievances" element={<GrievanceList />} />
          <Route path="grievances/new" element={<GrievanceNew />} />
          <Route path="grievances/:id/edit" element={<GrievanceEdit />} />
          <Route path="grievances/:id" element={<GrievanceDetail />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="saved" element={<Saved />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route element={<Protected staff />}>
          <Route path="admin" element={<Dashboard />} />
          <Route path="admin/grievances" element={<GrievanceList admin />} />
          <Route path="admin/grievances/:id" element={<GrievanceDetail admin />} />
          <Route path="admin/notices" element={<ManageNotices />} />
          <Route path="admin/jobs" element={<ManageJobs />} />
          <Route path="admin/carousel" element={<ManageCarousel />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
