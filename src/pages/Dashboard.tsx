import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  BookOpen, 
  ClipboardCheck, 
  Trophy,
  ArrowRight,
  PlusCircle,
  Edit,
  Save,
  X as XIcon
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface DashboardProps {
  profile: UserProfile | null;
}

interface SystemStat {
  key: string;
  value: string;
}

interface Announcement {
  id: string;
  date: string;
  month: string;
  title: string;
  description: string;
}

interface Activity {
  id: string;
  description: string;
  created_at: string;
  user_name?: string;
  type: string;
}

export default function Dashboard({ profile }: DashboardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState({
    siswa: '0',
    soal: '0',
    ujian: '0',
    nilai: '0'
  });
  
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isEditingAnnouncements, setIsEditingAnnouncements] = useState(false);
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [announceForm, setAnnounceForm] = useState({ title: '', description: '' });
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [editForm, setEditForm] = useState({ ...statsData });

  useEffect(() => {
    fetchStats();
    fetchAnnouncements();
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (error) {
        console.error('Error fetching activities:', error);
        return;
      }
      setActivities(data || []);
    } catch (err) {
      console.error('Err:', err);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching announcements:', error);
        return;
      }
      setAnnouncements(data || []);
    } catch (err) {
      console.error('Err:', err);
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('system_settings')
        .select('*');
      
      if (error) {
        console.error('Error fetching stats:', error);
        return;
      }

      if (data && data.length > 0) {
        const statsObj = {
          siswa: data.find(s => s.key === 'stats_siswa')?.value || '0',
          soal: data.find(s => s.key === 'stats_soal')?.value || '0',
          ujian: data.find(s => s.key === 'stats_ujian')?.value || '0',
          nilai: data.find(s => s.key === 'stats_nilai')?.value || '0',
        };
        setStatsData(statsObj);
        setEditForm(statsObj);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStats = async () => {
    try {
      const updates = [
        { key: 'stats_siswa', value: editForm.siswa },
        { key: 'stats_soal', value: editForm.soal },
        { key: 'stats_ujian', value: editForm.ujian },
        { key: 'stats_nilai', value: editForm.nilai },
      ];

      const { error } = await supabase
        .from('system_settings')
        .upsert(updates);

      if (error) throw error;
      
      setStatsData(editForm);
      setIsEditing(false);
    } catch (err) {
      console.error('Save stats error:', err);
      alert('Gagal menyimpan statistik.');
    }
  };

  const handleAddAnnouncement = () => {
    setAnnounceForm({ title: '', description: '' });
    setShowAnnounceModal(true);
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const { title, description } = announceForm;
    const date = new Date().getDate().toString();
    const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date());

    if (title && description) {
      const { error } = await supabase
        .from('announcements')
        .insert([{ title, description, date, month }]);
      
      if (error) {
        alert('Gagal menambah pengumuman. Pastikan tabel announcements sudah dibuat.');
      } else {
        setShowAnnounceModal(false);
        fetchAnnouncements();
      }
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Delete error:', error);
        alert('Gagal menghapus pengumuman.');
      } else {
        setDeletingId(null);
        fetchAnnouncements();
      }
    } catch (err) {
      console.error('Delete exception:', err);
    }
  };

  const stats = [
    { id: 'siswa', label: 'Siswa Aktif', value: statsData.siswa, icon: Users, color: 'bg-blue-500' },
    { id: 'soal', label: 'Bank Soal', value: statsData.soal, icon: BookOpen, color: 'bg-primary-500' },
    { id: 'ujian', label: 'Ujian Berjalan', value: statsData.ujian, icon: ClipboardCheck, color: 'bg-amber-500' },
    { id: 'nilai', label: 'Rata-rata Nilai', value: statsData.nilai, icon: Trophy, color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-10">
      {/* Welcome Section */}
      <section>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-600 rounded-3xl p-8 lg:p-12 text-white relative overflow-hidden shadow-2xl shadow-primary-200"
        >
          <div className="relative z-10 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl lg:text-4xl font-bold">Halo, {profile?.name}! 👋</h2>
                <p className="text-primary-100 text-lg mt-2 max-w-xl">
                  Selamat datang di portal CBT SMK Prima Unggul. Anda login sebagai <span className="font-bold uppercase underline underline-offset-4">{profile?.role}</span>.
                </p>
              </div>
              
              {profile?.role === 'admin' && (
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-xl hover:bg-white/30 transition-all font-bold text-sm border border-white/20"
                >
                  {isEditing ? <><XIcon size={18} /> Batal Edit</> : <><Edit size={18} /> Edit Dashboard</>}
                </button>
              )}
            </div>

            <div className="pt-4 flex flex-wrap gap-4">
              {profile?.role === 'siswa' ? (
                <Link to="/app/exams" className="px-6 py-3 bg-white text-primary-600 rounded-xl font-bold hover:bg-primary-50 transition-colors flex items-center gap-2">
                  Lihat Daftar Ujian <ArrowRight size={18} />
                </Link>
              ) : (
                <>
                  <Link to="/app/questions" className="px-6 py-3 bg-white text-primary-600 rounded-xl font-bold hover:bg-primary-50 transition-colors flex items-center gap-2">
                    Kelola Soal <PlusCircle size={18} />
                  </Link>
                  <Link to="/app/exams" className="px-6 py-3 bg-primary-700/50 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors border border-primary-500/50">
                    Jadwal Ujian
                  </Link>
                </>
              )}
            </div>
          </div>
          {/* Abstract Decorations */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
          <div className="absolute bottom-0 right-10 w-32 h-32 bg-primary-400/20 rounded-full translate-y-1/2 blur-2xl"></div>
        </motion.div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute -top-12 right-0 flex gap-2 z-20"
            >
              <button 
                onClick={handleSaveStats}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all"
              >
                <Save size={18} /> Simpan Angka
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {stats.map((stat, idx) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className={`bg-white p-6 rounded-3xl shadow-sm border ${isEditing ? 'border-primary-400 ring-2 ring-primary-50' : 'border-slate-100'} flex items-center gap-5 transition-all relative`}
          >
            <div className={`w-14 h-14 ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
              <stat.icon size={28} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
              {isEditing ? (
                <input 
                  type="text"
                  value={editForm[stat.id as keyof typeof editForm]}
                  onChange={(e) => setEditForm({...editForm, [stat.id]: e.target.value})}
                  className="w-full mt-1 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg font-bold text-xl text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <h4 className="text-2xl font-extrabold text-slate-900">
                  {loading ? '...' : stat.value}
                </h4>
              )}
            </div>
          </motion.div>
        ))}
      </section>

      {/* Main Content Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="text-primary-600" /> Pengumuman Terbaru
            </h3>
            {profile?.role === 'admin' && (
              <button 
                onClick={handleAddAnnouncement}
                className="p-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                title="Tambah Pengumuman"
              >
                <PlusCircle size={20} />
              </button>
            )}
          </div>
          
          <div className="space-y-6">
            {announcements.length > 0 ? (
              announcements.map((ann) => (
                <div key={ann.id} className="flex gap-4 p-4 bg-slate-50 rounded-2xl relative group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary-600 font-bold border border-slate-100 shrink-0 text-xs text-center px-1">
                    {ann.date} <br/> {ann.month}
                  </div>
                  <div className="flex-1">
                    <h5 className="font-bold text-slate-900 line-clamp-1">{ann.title}</h5>
                    <p className="text-sm text-slate-500 mt-1">{ann.description}</p>
                  </div>
                  {profile?.role === 'admin' && (
                    <div className="absolute top-2 right-2 flex gap-1 z-30">
                      {deletingId === ann.id ? (
                        <div className="flex gap-1 animate-in fade-in slide-in-from-right-2">
                          <button 
                            onClick={() => handleDeleteAnnouncement(ann.id)}
                            className="px-3 py-1 bg-red-600 text-white text-[10px] font-bold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                          >
                            Ya, Hapus
                          </button>
                          <button 
                            onClick={() => setDeletingId(null)}
                            className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-[10px] font-bold rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setDeletingId(ann.id)}
                          className="p-1.5 bg-white border border-slate-100 text-red-500 rounded-md opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 shadow-sm border border-slate-200"
                        >
                          <XIcon size={14} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-slate-400 font-medium">
                Belum ada pengumuman.
              </div>
            )}
          </div>
        </section>

        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
           <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Trophy className="text-amber-500" /> Aktivitas Terakhir
          </h3>
          <div className="space-y-4">
            {activities.length > 0 ? (
              activities.map((act) => (
                <div key={act.id} className="p-4 bg-slate-50 rounded-2xl text-sm font-medium text-slate-700 flex justify-between items-start gap-4">
                  <div dangerouslySetInnerHTML={{ __html: act.description }} />
                  <span className="text-[10px] text-slate-400 shrink-0 font-bold uppercase tracking-tighter">
                    {new Date(act.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-slate-400 font-medium">
                Belum ada aktivitas tercatat.
              </div>
            )}
          </div>
        </section>
      </div>
      {/* Modal Tambah Pengumuman */}
      <AnimatePresence>
        {showAnnounceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowAnnounceModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl p-8 space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-800 tracking-tight">Tambah Pengumuman</h3>
                <button onClick={() => setShowAnnounceModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <XIcon size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Judul Pengumuman</label>
                  <input 
                    type="text" 
                    required
                    value={announceForm.title}
                    onChange={(e) => setAnnounceForm({...announceForm, title: e.target.value})}
                    placeholder="Contoh: Jadwal UAS Ganjil"
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Isi Pengumuman</label>
                  <textarea 
                    required
                    value={announceForm.description}
                    onChange={(e) => setAnnounceForm({...announceForm, description: e.target.value})}
                    placeholder="Tulis detail pengumuman di sini..."
                    rows={4}
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 shadow-xl shadow-primary-100 transition-all flex items-center justify-center gap-2"
                >
                  <Save size={18} /> Simpan Pengumuman
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
