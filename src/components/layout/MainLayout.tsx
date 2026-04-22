import { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { UserProfile } from '../../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ClipboardCheck, 
  LogOut, 
  Menu, 
  X,
  User,
  Settings,
  ChevronRight,
  Trophy
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface MainLayoutProps {
  profile: UserProfile | null;
}

export default function MainLayout({ profile }: MainLayoutProps) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/app', roles: ['admin', 'guru', 'siswa'] },
    { name: 'Bank Soal', icon: BookOpen, path: '/app/questions', roles: ['admin', 'guru'] },
    { name: 'Hasil Ujian', icon: Trophy, path: '/app/results', roles: ['admin', 'guru', 'siswa'] },
    { name: 'Manajemen User', icon: Users, path: '/app/users', roles: ['admin'] },
    { name: 'Ujian', icon: ClipboardCheck, path: '/app/exams', roles: ['admin', 'guru', 'siswa'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(profile?.role || 'siswa')
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 flex-col sticky top-0 h-screen">
        <div className="p-8 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
            S
          </div>
          <span className="font-bold text-lg leading-tight uppercase tracking-wider">CBT Prima</span>
        </div>

        <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center justify-between p-3 rounded-xl transition-all group",
                location.pathname === item.path 
                  ? "bg-primary-600 text-white shadow-lg shadow-primary-100" 
                  : "text-slate-600 hover:bg-primary-50 hover:text-primary-600"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon size={22} className={cn(
                  location.pathname === item.path ? "text-white" : "group-hover:text-primary-600"
                )} />
                <span className="font-semibold text-sm">{item.name}</span>
              </div>
              <ChevronRight size={16} className={cn(
                "transition-transform",
                location.pathname === item.path ? "opacity-100" : "opacity-0 group-hover:opacity-100 translate-x-1"
              )} />
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
            <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 font-bold uppercase">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{profile?.name}</p>
              <p className="text-xs font-medium text-primary-600 uppercase tracking-widest">{profile?.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full mt-4 flex items-center gap-3 p-3 text-red-500 font-semibold hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <div className={cn(
        "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
        isSidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"
      )}>
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className={cn(
          "absolute inset-y-0 left-0 w-80 bg-white shadow-2xl transition-transform duration-300 transform flex flex-col",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
           {/* Mobile sidebar content same as desktop but simpler */}
           <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">S</div>
              <span className="font-bold text-lg tracking-wider">CBT PRIMA</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="p-2 bg-slate-50 rounded-lg"><X size={20} /></button>
          </div>
          <nav className="p-6 space-y-2">
            {filteredNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-4 p-4 rounded-xl font-semibold",
                  location.pathname === item.path ? "bg-primary-600 text-white" : "text-slate-600 hover:bg-primary-50 hover:text-primary-600"
                )}
              >
                <item.icon size={22} />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          <div className="mt-auto p-6 border-t border-slate-100">
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl mb-4">
              <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 font-bold uppercase">
                {profile?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{profile?.name}</p>
                <p className="text-xs font-medium text-primary-600 uppercase tracking-widest">{profile?.role}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 p-4 text-red-500 font-bold uppercase text-xs tracking-widest hover:bg-red-50 rounded-xl transition-colors border border-red-50"
            >
              <LogOut size={20} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 px-6 lg:px-10 flex items-center justify-between sticky top-0 z-40 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-bold text-slate-900">
               {navItems.find(item => item.path === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3 lg:gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-bold text-slate-900">{profile?.name}</span>
              <span className="text-xs font-semibold text-primary-600 uppercase">{profile?.role}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
              <User size={20} />
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-10 scrollbar-hide">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
