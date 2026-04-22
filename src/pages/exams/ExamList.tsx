import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Exam, UserProfile, Question } from '../../types';
import { 
  ClipboardCheck, 
  Plus, 
  Play, 
  Clock, 
  Calendar,
  AlertCircle,
  Loader2,
  Trash2,
  X
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

interface ExamListProps {
  profile: UserProfile | null;
}

export default function ExamList({ profile }: ExamListProps) {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    duration: 60,
    selectedQuestions: [] as string[]
  });

  useEffect(() => {
    fetchExams();
    if (profile?.role === 'admin' || profile?.role === 'guru') {
      fetchQuestions();
    }
  }, [profile]);

  const fetchExams = async () => {
    try {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setExams(data || []);
    } catch (err) {
      console.error('Error fetching exams:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async () => {
    const { data } = await supabase.from('questions').select('*');
    setQuestions(data || []);
  };

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.selectedQuestions.length === 0) {
      setErrorMsg('Pilih minimal 1 soal untuk ujian ini!');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Sesi login tidak ditemukan. Silakan login kembali.');

      // 1. Create the Exam
      console.log('Inserting exam...', formData);
      const { data: newExam, error: examError } = await supabase
        .from('exams')
        .insert([{
          title: formData.title,
          duration: formData.duration,
          created_by: user.id
        }])
        .select()
        .single();

      if (examError) {
        console.error('Exam Insert Error:', examError);
        throw new Error(`Gagal simpan jadwal: ${examError.message}`);
      }

      // 2. Link selected questions to this exam
      console.log('Linking questions to exam:', newExam.id);
      const links = formData.selectedQuestions.map(qId => ({
        exam_id: newExam.id,
        question_id: qId
      }));

      const { error: linkError } = await supabase.from('exam_questions').insert(links);
      
      if (linkError) {
        console.error('Link Questions Error:', linkError);
        throw new Error(`Gagal menghubungkan soal: ${linkError.message}`);
      }

      setShowModal(false);
      setFormData({ title: '', duration: 60, selectedQuestions: [] });
      fetchExams();
    } catch (err: any) {
      console.error('Full Error Object:', err);
      setErrorMsg(err.message || 'Terjadi kesalahan tidak terduga.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleQuestion = (id: string) => {
    setFormData(prev => ({
      ...prev,
      selectedQuestions: prev.selectedQuestions.includes(id)
        ? prev.selectedQuestions.filter(q => q !== id)
        : [...prev.selectedQuestions, id]
    }));
  };

  const handleDeleteExam = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Kita buat konfirmasi manual lewat tombol (pencet sekali siap hapus, pencet lagi eksekusi)
    const btn = e.currentTarget as HTMLButtonElement;
    if (btn.dataset.confirm !== 'true') {
      btn.dataset.confirm = 'true';
      btn.innerHTML = 'Hapus?';
      btn.classList.add('bg-red-600', 'text-white', 'w-24');
      
      // Reset kembali jika tidak diklik dalam 3 detik
      setTimeout(() => {
        if (btn) {
          btn.dataset.confirm = 'false';
          btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>';
          btn.classList.remove('bg-red-600', 'text-white', 'w-24');
        }
      }, 3000);
      return;
    }

    // Eksekusi Hapus
    btn.disabled = true;
    btn.innerHTML = '...';
    
    try {
      const { error, count } = await supabase
        .from('exams')
        .delete({ count: 'exact' })
        .eq('id', id);
      
      if (error) throw error;
      
      if (count === 0) {
        setErrorMsg('Gagal: Ujian tidak ditemukan atau ditolak database.');
      } else {
        fetchExams();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(`Gagal: ${err.message}`);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>';
        btn.classList.remove('bg-red-600', 'text-white', 'w-24');
      }
    }
  };

  const [viewingExam, setViewingExam] = useState<any>(null);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const handleViewDetail = async (exam: Exam) => {
    setViewingExam(exam);
    setLoadingDetails(true);
    try {
      const { data, error } = await supabase
        .from('exam_questions')
        .select('questions(*)')
        .eq('exam_id', exam.id);
      
      if (error) throw error;
      setExamQuestions(data.map((item: any) => item.questions).filter(Boolean));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleStartExam = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const btn = e.currentTarget as HTMLButtonElement;
    
    if (btn.dataset.confirm !== 'true') {
      btn.dataset.confirm = 'true';
      btn.innerHTML = 'Yakin Mulai?';
      btn.classList.add('bg-emerald-600');
      
      setTimeout(() => {
        if (btn) {
          btn.dataset.confirm = 'false';
          btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="5 3 19 12 5 21 5 3"/></svg>Mulai Ujian';
          btn.classList.remove('bg-emerald-600');
        }
      }, 3000);
      return;
    }
    
    navigate(`/app/exams/take/${id}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Daftar Ujian</h2>
          <p className="text-slate-500 mt-1">
            {profile?.role === 'siswa' ? 'Pilih ujian yang ingin Anda kerjakan.' : 'Kelola jadwal dan daftar ujian sekolah.'}
          </p>
        </div>
        {(profile?.role === 'admin' || profile?.role === 'guru') && (
          <button 
            onClick={() => setShowModal(true)}
            className="bg-primary-600 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
          >
            <Plus size={20} />
            <span>Buat Ujian Baru</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Exam Cards - Same logic as before */}
        {loading ? (
          <div className="col-span-full py-20 flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary-600" size={40} />
            <p className="text-slate-500 font-medium">Memuat daftar ujian...</p>
          </div>
        ) : exams.length > 0 ? (
          exams.map((exam, idx) => (
            <motion.div 
              key={exam.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:border-primary-200 transition-all flex flex-col h-full"
            >
              <div className="flex-1 space-y-4">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center">
                  <ClipboardCheck size={24} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 line-clamp-2">{exam.title}</h3>
                <div className="space-y-2 text-sm text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <Clock size={16} />
                    <span>Durasi: {exam.duration} Menit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    <span>Dibuat: {new Date(exam.created_at || '').toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-50">
                {profile?.role === 'siswa' ? (
                  <button 
                    onClick={(e) => handleStartExam(exam.id, e)}
                    className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-sm"
                  >
                    <Play size={18} fill="currentColor" />
                    Mulai Ujian
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleViewDetail(exam)}
                      className="flex-1 py-3 bg-slate-50 text-slate-600 rounded-xl font-bold hover:bg-slate-100 transition-all border border-slate-100"
                    >
                      Detail
                    </button>
                    <button 
                      onClick={(e) => handleDeleteExam(exam.id, e)}
                      className="p-3 text-red-500 bg-red-50 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-100 flex items-center justify-center min-w-[48px]"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 text-center">
            <AlertCircle className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-500 font-bold text-lg">Belum ada ujian tersedia.</p>
            <p className="text-slate-400">Harap hubungi guru Anda untuk jadwal ujian.</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {viewingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">{viewingExam.title}</h3>
                <p className="text-sm text-slate-500 font-medium">Daftar soal yang diujikan</p>
              </div>
              <button 
                onClick={() => setViewingExam(null)}
                className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6 overflow-y-auto flex-1 bg-white">
              {loadingDetails ? (
                <div className="py-12 flex flex-col items-center gap-3">
                  <Loader2 className="animate-spin text-primary-600" />
                  <p className="text-slate-500 text-sm font-medium">Memuat rincian soal...</p>
                </div>
              ) : examQuestions.length > 0 ? (
                <div className="space-y-4">
                  {examQuestions.map((q, i) => (
                    <div key={q.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex gap-4">
                        <span className="shrink-0 w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center font-bold text-slate-400 text-sm">
                          {i + 1}
                        </span>
                        <div className="space-y-3">
                          <p className="font-bold text-slate-800 leading-relaxed">{q.question}</p>
                          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                            {['A', 'B', 'C', 'D'].map(opt => (
                              <div key={opt} className={`text-sm flex items-center gap-2 ${q.correct_answer === opt ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>
                                <span className={`w-5 h-5 rounded flex items-center justify-center text-[10px] border ${q.correct_answer === opt ? 'bg-emerald-100 border-emerald-200' : 'bg-white border-slate-200'}`}>{opt}</span>
                                <span>{(q as any)[`option_${opt.toLowerCase()}`]}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <AlertCircle className="mx-auto text-slate-300 mb-2" />
                  <p className="text-slate-500 font-medium whitespace-pre-wrap">Tidak ada soal yang ditemukan untuk ujian ini.</p>
                </div>
              )}
            </div>

            <div className="p-8 border-t border-slate-100 bg-slate-50">
              <button 
                onClick={() => setViewingExam(null)}
                className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm"
              >
                Tutup Detail
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Create Exam Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-slate-900">Buat Jadwal Ujian</h3>
              <button onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>

            <form onSubmit={handleCreateExam} className="p-8 space-y-6 overflow-y-auto flex-1 scrollbar-hide">
              {errorMsg && (
                <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-start gap-3 text-sm border border-red-100">
                  <AlertCircle className="shrink-0" size={18} />
                  <p className="font-semibold">{errorMsg}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Judul Ujian</label>
                <input 
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl"
                  placeholder="Contoh: UAS Matematika Ganjil"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Durasi (Menit)</label>
                <input 
                  type="number"
                  required
                  value={formData.duration}
                  onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl"
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-700">Pilih Soal ({formData.selectedQuestions.length} dipilih)</label>
                <div className="space-y-3">
                  {questions.length > 0 ? (
                    questions.map(q => (
                      <div 
                        key={q.id} 
                        onClick={() => toggleQuestion(q.id)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.selectedQuestions.includes(q.id) 
                          ? 'border-primary-600 bg-primary-50' 
                          : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                        }`}
                      >
                        <p className="font-semibold text-slate-800 line-clamp-1">{q.question}</p>
                        <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-widest">Kunci: {q.correct_answer}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 italic text-sm">Belum ada soal di Bank Soal.</p>
                  )}
                </div>
              </div>
            </form>

            <div className="p-8 border-t border-slate-100 bg-slate-50 flex gap-4">
              <button 
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 py-4 font-bold text-slate-600"
              >
                Batal
              </button>
              <button 
                onClick={handleCreateExam}
                disabled={isSubmitting}
                className="flex-[2] py-4 bg-primary-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
                Gelar Ujian
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
