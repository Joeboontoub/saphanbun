import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { DeviceLink } from './components/Device';
import { APP_NOTICE } from './config';
import { AlertsPage } from './pages/AlertsPage';
import { DemoPage } from './pages/DemoPage';
import { DonatePage } from './pages/DonatePage';
import { EvidencePage } from './pages/EvidencePage';
import { HelpPage } from './pages/HelpPage';
import { HomePage } from './pages/HomePage';
import { MePage } from './pages/MePage';
import { OpenPage } from './pages/OpenPage';
import { MinePage } from './pages/MinePage';
import { ProjectPage } from './pages/ProjectPage';
import { RefundPage } from './pages/RefundPage';
import { TeamPage } from './pages/TeamPage';
import { VotePage } from './pages/VotePage';

export function App() {
  const { pathname } = useLocation();
  // ใส่ปีกกาไว้เสมอ เพราะเบราว์เซอร์รุ่นใหม่ให้ scrollTo คืนค่า ซึ่ง React จะเข้าใจผิดว่าเป็นฟังก์ชันล้าง
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="app">
      <DeviceLink />
      <div className="notice">{APP_NOTICE}</div>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/open" element={<OpenPage />} />
        <Route path="/demo" element={<DemoPage />} />
        <Route path="/refund/:id" element={<RefundPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/me" element={<MePage />} />
        <Route path="/mine" element={<MinePage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/project/:id" element={<ProjectPage />} />
        <Route path="/project/:id/donate" element={<DonatePage />} />
        <Route path="/request/:id" element={<VotePage />} />
        <Route path="/evidence/:id" element={<EvidencePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export function NotFound() {
  return (
    <main className="page center">
      <h1>ไม่พบหน้านี้</h1>
      <Link className="btn gold" to="/">กลับหน้าแรก</Link>
    </main>
  );
}
