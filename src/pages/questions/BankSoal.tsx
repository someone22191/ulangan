import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Question } from '../../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  X, 
  Save, 
  Loader2,
  AlertCircle,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BankSoalProps {
  userId: string;
}

export default function BankSoal({ userId }: BankSoalProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<Question, 'id' | 'created_by'>>({
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
  });

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuestions(data || []);
    } catch (err) {
      console.error('Error fetching questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    // Basic Validation
    const { question, option_a, option_b, option_c, option_d } = formData;
    if (!question || !option_a || !option_b || !option_c || !option_d) {
      setMessage({ type: 'error', text: 'Semua field wajib diisi!' });
      setIsSubmitting(false);
      return;
    }

    try {
      if (!userId) throw new Error('User ID tidak ditemukan. Silakan logout dan login kembali.');

      const { error } = await supabase.from('questions').insert([
        {
          question: formData.question,
          option_a: formData.option_a,
          option_b: formData.option_b,
          option_c: formData.option_c,
          option_d: formData.option_d,
          correct_answer: formData.correct_answer,
          created_by: userId,
        }
      ]);

      if (error) {
        console.error('Supabase Error:', error);
        throw new Error(`[Database Error] ${error.message} (Code: ${error.code})`);
      }

      // 3. Log Activity
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from('activities').insert([{
        user_id: userId,
        type: 'question_add',
        description: `<span class="font-bold text-primary-600">Guru ${user?.user_metadata?.full_name || 'Pengajar'}</span> menambahkan soal baru di Bank Soal.`
      }]);

      setMessage({ type: 'success', text: 'Soal berhasil disimpan ke bank soal.' });
      setShowModal(false);
      resetForm();
      fetchQuestions();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Gagal menyimpan soal.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Konfirmasi manual lewat tombol
    const btn = e.currentTarget as HTMLButtonElement;
    if (btn.dataset.confirm !== 'true') {
      btn.dataset.confirm = 'true';
      btn.innerHTML = 'Hapus?';
      btn.classList.add('bg-red-600', 'text-white', 'w-24', 'px-2');
      
      setTimeout(() => {
        if (btn) {
          btn.dataset.confirm = 'false';
          btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>';
          btn.classList.remove('bg-red-600', 'text-white', 'w-24', 'px-2');
        }
      }, 3000);
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '...';
    
    try {
      const { error } = await supabase.from('questions').delete().eq('id', id);
      if (error) throw error;
      fetchQuestions();
      setMessage({ type: 'success', text: 'Soal berhasil dihapus dari bank soal.' });
    } catch (err: any) {
       console.error('Error deleting question:', err);
       setMessage({ type: 'error', text: `Gagal: ${err.message}` });
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>';
        btn.classList.remove('bg-red-600', 'text-white', 'w-24', 'px-2');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      question: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: 'A',
    });
  };

  const filteredQuestions = questions.filter(q => 
    q.question.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header Cards */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Bank Soal</h2>
          <p className="text-slate-500 mt-1">Kelola dan tambahkan soal pilihan ganda.</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-primary-600 text-white px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 scale-100 hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          <span>Tambah Soal Baru</span>
        </button>
      </div>

      {/* Global Notifications */}
      {message && message.type === 'success' && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center gap-3 border border-emerald-100"
        >
          <CheckCircle2 size={20} />
          <p className="font-semibold">{message.text}</p>
        </motion.div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder="Cari soal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-6 py-4 bg-white border border-slate-100 rounded-3xl shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
        />
      </div>

      {/* Question List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="animate-spin text-primary-600" size={40} />
            <p className="text-slate-500 font-medium">Memuat data soal...</p>
          </div>
        ) : filteredQuestions.length > 0 ? (
          filteredQuestions.map((q, idx) => (
            <motion.div 
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 group hover:border-primary-200 transition-all"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500">
                      {idx + 1}
                    </span>
                    <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-bold uppercase tracking-wider">
                      Pilihan Ganda
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-800 leading-relaxed">{q.question}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className={`p-3 rounded-xl border ${q.correct_answer === 'A' ? 'bg-primary-50 border-primary-100 text-primary-700 font-bold' : 'border-slate-50 text-slate-600'}`}>
                      <span className="font-bold mr-2">A.</span> {q.option_a}
                    </div>
                    <div className={`p-3 rounded-xl border ${q.correct_answer === 'B' ? 'bg-primary-50 border-primary-100 text-primary-700 font-bold' : 'border-slate-50 text-slate-600'}`}>
                      <span className="font-bold mr-2">B.</span> {q.option_b}
                    </div>
                    <div className={`p-3 rounded-xl border ${q.correct_answer === 'C' ? 'bg-primary-50 border-primary-100 text-primary-700 font-bold' : 'border-slate-50 text-slate-600'}`}>
                      <span className="font-bold mr-2">C.</span> {q.option_c}
                    </div>
                    <div className={`p-3 rounded-xl border ${q.correct_answer === 'D' ? 'bg-primary-50 border-primary-100 text-primary-700 font-bold' : 'border-slate-50 text-slate-600'}`}>
                      <span className="font-bold mr-2">D.</span> {q.option_d}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => handleDelete(q.id, e)}
                    className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center min-w-[48px]"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
            <HelpCircle className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-500 font-semibold text-lg">Belum ada soal dalam bank soal.</p>
            <p className="text-slate-400">Klik tombol di atas untuk menambahkan soal pertama Anda.</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => !isSubmitting && setShowModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-bold text-slate-800 tracking-tight">Tambah Soal Baru</h3>
                  <p className="text-sm text-slate-500">Isi detail soal pilihan ganda berikut.</p>
                </div>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveSoal} className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide">
                {message && message.type === 'error' && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-start gap-3 text-sm">
                    <AlertCircle className="shrink-0" size={18} />
                    <p>{message.text}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs">1</span>
                    Pertanyaan
                  </label>
                  <textarea 
                    required
                    value={formData.question}
                    onChange={(e) => setFormData({...formData, question: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all min-h-[120px] text-lg font-medium"
                    placeholder="Tuliskan isi soal di sini..."
                  />
                </div>

                <div className="space-y-6">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs">2</span>
                    Pilihan Jawaban
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {['A', 'B', 'C', 'D'].map((opt) => (
                      <div key={opt} className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Pilihan {opt}</label>
                        <input 
                          required
                          value={formData[`option_${opt.toLowerCase()}` as keyof typeof formData]}
                          onChange={(e) => setFormData({...formData, [`option_${opt.toLowerCase()}`]: e.target.value})}
                          className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium"
                          placeholder={`Jawaban ${opt}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs">3</span>
                    Jawaban Benar
                  </label>
                  <div className="flex gap-4">
                    {['A', 'B', 'C', 'D'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFormData({...formData, correct_answer: opt as any})}
                        className={`flex-1 py-4 rounded-xl font-bold transition-all border-2 ${
                          formData.correct_answer === opt 
                            ? 'bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-100' 
                            : 'bg-white text-slate-500 border-slate-100 hover:border-primary-200'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </form>

              <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 px-6 text-slate-600 font-bold hover:bg-slate-100 rounded-2xl transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={handleSaveSoal}
                  disabled={isSubmitting}
                  className="flex-[2] py-4 px-6 bg-primary-600 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-primary-700 shadow-xl shadow-primary-100 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Simpan Soal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
