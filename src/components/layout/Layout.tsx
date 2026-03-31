
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useSettingsStore } from '../../store/settingsStore';

export function Layout() {
  const { language } = useSettingsStore();
  const isRtl = language === 'ar';

  return (
    <div className="min-h-screen bg-slate-50 flex" dir={isRtl ? 'rtl' : 'ltr'}>
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen ${isRtl ? 'mr-64' : 'ml-64'}`}>
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
