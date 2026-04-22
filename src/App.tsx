import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { UserProfile } from './types';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import BankSoal from './pages/questions/BankSoal';
import UserManagement from './pages/admin/UserManagement';
import MainLayout from './components/layout/MainLayout';
import ExamList from './pages/exams/ExamList';
import TakeExam from './pages/exams/TakeExam';
import ExamResults from './pages/exams/ExamResults';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id, session.user);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id, session.user);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string, user: any) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;

      const metaName = user?.user_metadata?.full_name;
      const fallbackName = user?.email?.split('@')[0] || 'User';

      if (!data) {
        // Cek jumlah user untuk menentukan admin pertama
        const { count } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true });

        const isFirstUser = (count || 0) === 0;
        
        const { data: newProfile, error: insertError } = await supabase
          .from('users')
          .insert([
            { 
              id: userId, 
              name: metaName || fallbackName, 
              role: isFirstUser ? 'admin' : 'siswa' 
            }
          ])
          .select()
          .single();
        
        if (insertError) throw insertError;
        setProfile(newProfile);
      } else {
        // Logika Sinkronisasi Otomatis: Jika nama masih generic tapi ada nama di metadata
        if (metaName && (data.name === 'User Baru' || data.name === 'User' || data.name === 'siswa' || !data.name)) {
          const { data: updatedProfile } = await supabase
            .from('users')
            .update({ name: metaName })
            .eq('id', userId)
            .select()
            .single();
          
          if (updatedProfile) {
            setProfile(updatedProfile);
            return;
          }
        }
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching/creating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/login" 
          element={session ? <Navigate to="/app" /> : <LoginPage />} 
        />
        
        <Route path="/app" element={
          session ? <MainLayout profile={profile} /> : <Navigate to="/login" />
        }>
          <Route index element={<Dashboard profile={profile} />} />
          
          {/* Guru & Admin Access */}
          {(profile?.role === 'admin' || profile?.role === 'guru') && (
            <>
              <Route path="questions" element={<BankSoal userId={session?.user.id} />} />
            </>
          )}

          <Route path="results" element={<ExamResults profile={profile} />} />
          <Route path="exams" element={<ExamList profile={profile} />} />
          <Route path="exams/take/:id" element={<TakeExam />} />

          {/* Admin Exclusive */}
          {profile?.role === 'admin' && (
            <Route path="users" element={<UserManagement />} />
          )}
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/app" />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
