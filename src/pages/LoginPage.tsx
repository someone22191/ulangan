import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { motion } from 'motion/react';
import { LogIn, Mail, Lock, AlertCircle, Loader2, Database, User, ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isSupabaseConfigured) {
      setError('Kunci API Supabase belum dikonfigurasi di editor (Secrets Panel).');
      return;
    }

    if (isSignUp && !fullName) {
      setError('Nama Lengkap wajib diisi!');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName
            }
          }
        });
        if (error) throw error;
        setError('Pendaftaran berhasil! Silakan cek email atau langsung login.');
        setIsSignUp(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/app');
      }
    } catch (err: any) {
      console.error('Auth Error:', err);
      setError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 relative">
      {/* Back Button */}
      <Link 
        to="/" 
        className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 font-bold hover:text-[#8B0000] transition-colors group"
      >
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 group-hover:border-red-100 transition-all">
          <ArrowLeft size={20} />
        </div>
        <span className="hidden sm:inline">Kembali ke Beranda</span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 overflow-hidden"
      >
        <div className="p-8 md:p-12">
          <div className="text-center mb-10">
            <Link to="/" className="inline-block mb-6">
              <div className="w-16 h-16 bg-[#8B0000] rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto shadow-lg shadow-red-100 overflow-hidden">
                <img 
                  src="https://pbs.twimg.com/profile_images/3638287927/226043549351d0664b5b88429189eea8_400x400.png" 
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              </div>
            </Link>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Selamat Datang</h2>
            <p className="text-slate-500 mt-2 font-medium">Portal CBT SMK Prima Unggul</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            {!isSupabaseConfigured && (
              <div className="p-4 bg-amber-50 text-amber-700 rounded-xl flex items-start gap-3 text-sm border border-amber-200">
                <Database className="shrink-0" size={18} />
                <div>
                  <p className="font-bold">Supabase Belum Siap</p>
                  <p className="mt-1">Kunci API belum ditemukan di editor Secrets. Masukkan <strong>VITE_SUPABASE_URL</strong> dan <strong>VITE_SUPABASE_ANON_KEY</strong> di menu Secrets panel agar aplikasi dapat berjalan.</p>
                </div>
              </div>
            )}
            
            {error && (
              <div className={`p-4 rounded-xl flex items-start gap-3 text-sm animate-shake ${error.includes('berhasil') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                <AlertCircle className="shrink-0" size={18} />
                <p>{error}</p>
              </div>
            )}

            {isSignUp && (
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700 ml-1">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-[#8B0000] focus:border-transparent outline-none transition-all font-medium"
                    placeholder="Nama Lengkap Anda"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700 ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-[#8B0000] focus:border-transparent outline-none transition-all font-medium"
                  placeholder="name@school.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-[#8B0000] focus:border-transparent outline-none transition-all font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#8B0000] text-white rounded-2xl font-bold hover:bg-[#A52A2A] transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-red-100"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Memproses...
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  {isSignUp ? 'Daftar Sekarang' : 'Masuk'}
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500 font-medium">
            {isSignUp ? 'Sudah punya akun?' : 'Masalah login atau tidak punya akun?'} <br />
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-[#8B0000] font-black hover:underline underline-offset-4 mt-2"
            >
              {isSignUp ? 'Kembali ke Form Login' : 'Daftar Akun Baru'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
