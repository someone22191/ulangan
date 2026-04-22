import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Server, Layout, Database, Terminal, Monitor, PencilLine, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

const JURUSAN = [
  { name: 'TKJ', desc: 'Teknik Komputer & Jaringan', icon: Server },
  { name: 'DKV', desc: 'Desain Komunikasi Visual', icon: Layout },
  { name: 'AK', desc: 'Akuntansi', icon: Database },
  { name: 'BC', desc: 'Broadcasting', icon: Terminal },
  { name: 'MPLB', desc: 'Manajemen Perkantoran', icon: Monitor },
  { name: 'BD', desc: 'Bisnis Digital', icon: PencilLine },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#8B0000] rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-100">
            <GraduationCap size={24} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight leading-none text-slate-900">SMK Prima Unggul</span>
            <span className="text-[10px] font-bold text-[#B8860B] uppercase tracking-widest mt-0.5">CBT Portal</span>
          </div>
        </div>
        <Link 
          to="/login" 
          className="px-6 py-2.5 bg-[#8B0000] text-white rounded-full font-bold hover:bg-[#A52A2A] transition-all shadow-md shadow-red-100 hover:scale-105 active:scale-95"
        >
          Login
        </Link>
      </nav>

      {/* Hero Section */}
      <header className="px-6 py-16 md:py-24 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
        <div className="flex-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-50 text-[#8B0000] rounded-full text-xs font-black uppercase tracking-widest border border-red-100"
          >
            <ShieldCheck size={14} />
            Portal Resmi SMK Prima Unggul
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-slate-900 leading-[1.1]"
          >
            Sistem Ujian <span className="text-[#8B0000]">CBT</span> Modern & Terpercaya.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-slate-600 max-w-lg leading-relaxed"
          >
            Platform ujian berbasis komputer yang efisien, transparan, dan terintegrasi untuk seluruh civitas akademika SMK Prima Unggul.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-4"
          >
            <Link 
              to="/login"
              className="px-10 py-5 bg-[#8B0000] text-white rounded-2xl font-bold flex items-center gap-3 hover:bg-[#A52A2A] shadow-2xl shadow-red-200 transition-all hover:-translate-y-1 text-lg group"
            >
              Mulai Ujian Sekarang <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
        <div className="flex-1 relative w-full max-w-lg">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            className="relative z-10 w-full aspect-square bg-slate-50 border-8 border-white rounded-[3rem] shadow-2xl overflow-hidden flex items-center justify-center p-8 lg:p-16"
          >
            {/* Logo Container */}
            <div className="w-full h-full relative">
              <img 
                src="/logo_smk.png" 
                alt="Logo SMK Prima Unggul"
                className="w-full h-full object-contain relative z-10"
                onError={(e) => {
                  // Fallback if logo not found
                  e.currentTarget.src = "https://pbs.twimg.com/profile_images/3638287927/226043549351d0664b5b88429189eea8_400x400.png";
                  e.currentTarget.className = "w-full h-full object-cover rounded-2xl";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-red-500/10 to-transparent -z-0"></div>
            </div>
          </motion.div>
          {/* Decorative Elements */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-100 rounded-full blur-3xl opacity-60"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-amber-100 rounded-full blur-3xl opacity-60"></div>
        </div>
      </header>

      {/* Jurusan Section */}
      <section className="bg-slate-50 py-24 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <span className="text-[#B8860B] font-black uppercase tracking-[0.3em] text-xs">Excellence in Education</span>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mt-4 italic">Jurusan Keahlian</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {JURUSAN.map((j, idx) => (
              <motion.div 
                key={j.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 hover:border-red-200 transition-all hover:scale-[1.02] group"
              >
                <div className="w-16 h-16 bg-red-50 text-[#8B0000] rounded-2xl flex items-center justify-center mb-8 group-hover:bg-[#8B0000] group-hover:text-white transition-colors">
                  <j.icon size={32} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{j.name}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">{j.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-[#8B0000] rounded-lg flex items-center justify-center text-white">
                <GraduationCap size={18} />
             </div>
             <span className="font-black text-slate-900 tracking-tight">SMK PRIMA UNGGUL</span>
          </div>
          <p className="text-slate-400 font-bold text-sm">© 2024 Portal CBT. Dikembangkan untuk Masa Depan.</p>
        </div>
      </footer>
    </div>
  );
}
