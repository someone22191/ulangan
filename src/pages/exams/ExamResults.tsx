import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Trophy, 
  User, 
  Calendar, 
  Search, 
  Loader2, 
  AlertCircle,
  ClipboardList,
  CheckCircle2,
  XCircle,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { UserProfile } from '../../types';

interface Result {
  id: string;
  user_id: string;
  exam_id: string;
  score: number;
  created_at: string;
  users: {
    name: string;
    email?: string;
  };
  exams: {
    title: string;
  };
}

interface AnswerDetail {
  id: string;
  question_id: string;
  answer: string;
  questions: {
    question: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_answer: string;
  };
}

interface ExamResultsProps {
  profile: UserProfile | null;
}

export default function ExamResults({ profile }: ExamResultsProps) {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedResult, setSelectedResult] = useState<Result | null>(null);
  const [answerDetails, setAnswerDetails] = useState<AnswerDetail[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [kkm, setKkm] = useState(75);

  const isStudent = profile?.role === 'siswa';

  useEffect(() => {
    if (profile) {
      fetchResults();
      fetchKkm();
    }
  }, [profile]);

  const fetchKkm = async () => {
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .eq('key', 'stats_nilai')
        .maybeSingle();
      
      if (data) {
        setKkm(parseFloat(data.value) || 75);
      }
    } catch (err) {
      console.error('Error fetching KKM:', err);
    }
  };

  const fetchResults = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('results')
        .select(`
          *,
          users (name),
          exams (title)
        `)
        .order('created_at', { ascending: false });

      if (isStudent) {
        query = query.eq('user_id', profile.id);
      }

      const { data, error } = await query;

      if (error) throw error;
      setResults(data || []);
    } catch (err) {
      console.error('Error fetching results:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnswerDetails = async (result: Result) => {
    setSelectedResult(result);
    setLoadingDetails(true);
    try {
      const { data, error } = await supabase
        .from('answers')
        .select(`
          *,
          questions (*)
        `)
        .eq('exam_id', result.exam_id)
        .eq('user_id', result.user_id);

      if (error) throw error;
      setAnswerDetails(data || []);
    } catch (err) {
      console.error('Error fetching answer details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const filteredResults = results.filter(r => 
    r.users?.name.toLowerCase().includes(search.toLowerCase()) ||
    r.exams?.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {isStudent ? 'Hasil Ujian Saya' : 'Hasil Ujian'}
          </h2>
          <p className="text-slate-500 mt-1">
            {isStudent ? 'Lihat riwayat nilai dan jawaban Anda.' : 'Pantau nilai dan jawaban peserta ujian.'}
          </p>
        </div>
      </div>

      {/* Search Bar - only for teachers/admins or if student has many results */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder={isStudent ? "Cari nama ujian..." : "Cari nama peserta atau judul ujian..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-6 py-4 bg-white border border-slate-100 rounded-3xl shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
        />
      </div>

      {/* Results Table/List */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary-600" size={40} />
            <p className="text-slate-500 font-medium">Memuat data hasil ujian...</p>
          </div>
        ) : filteredResults.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  {!isStudent && <th className="px-8 py-5 text-sm font-bold text-slate-400 uppercase tracking-widest">Peserta</th>}
                  <th className="px-8 py-5 text-sm font-bold text-slate-400 uppercase tracking-widest">Ujian</th>
                  <th className="px-8 py-5 text-sm font-bold text-slate-400 uppercase tracking-widest">Skor</th>
                  <th className="px-8 py-5 text-sm font-bold text-slate-400 uppercase tracking-widest">Waktu</th>
                  {!isStudent && <th className="px-8 py-5 text-sm font-bold text-slate-400 uppercase tracking-widest text-center">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredResults.map((result) => (
                  <tr key={result.id} className="hover:bg-primary-50/30 transition-colors group">
                    {!isStudent && (
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold">
                            {result.users?.name.charAt(0)}
                          </div>
                          <span className="font-bold text-slate-800">{result.users?.name}</span>
                        </div>
                      </td>
                    )}
                    <td className="px-8 py-5">
                      <span className="font-semibold text-slate-600">{result.exams?.title}</span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col gap-1">
                        <div className={cn(
                          "inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-black text-lg w-fit",
                          result.score >= kkm ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                        )}>
                          <Trophy size={18} />
                          {result.score}
                        </div>
                        {result.score < kkm ? (
                          <span className="text-[10px] font-black uppercase tracking-widest text-red-500 bg-red-50 px-2 py-0.5 rounded-md w-fit">
                            Remedial
                          </span>
                        ) : (
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-md w-fit">
                            Tuntas
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-col text-sm font-medium text-slate-400">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          {new Date(result.created_at).toLocaleDateString('id-ID')}
                        </div>
                        <span>{new Date(result.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </td>
                    {!isStudent && (
                      <td className="px-8 py-5 text-center">
                        <button 
                          onClick={() => fetchAnswerDetails(result)}
                          className="p-3 bg-white border border-slate-200 text-slate-400 rounded-xl hover:text-primary-600 hover:border-primary-200 hover:bg-primary-50 transition-all shadow-sm"
                        >
                          <ClipboardList size={20} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center">
            <AlertCircle className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-500 font-bold text-lg">Belum ada hasil ujian.</p>
            <p className="text-slate-400 mt-1">Data akan muncul setelah siswa menyelesaikan ujian.</p>
          </div>
        )}
      </div>

      {/* Details Side-over / Modal */}
      <AnimatePresence>
        {selectedResult && (
          <div className="fixed inset-0 z-[60] flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedResult(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setSelectedResult(null)}
                    className="p-3 hover:bg-white rounded-2xl transition-colors text-slate-400"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Detail Jawaban</h3>
                    <p className="text-sm text-slate-500 font-medium">{selectedResult.users.name} - {selectedResult.exams.title}</p>
                  </div>
                </div>
                <div className="text-center bg-white px-6 py-3 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Skor</p>
                  <p className="text-2xl font-black text-primary-600 leading-none">{selectedResult.score}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
                {loadingDetails ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="animate-spin text-primary-600" />
                    <p className="text-slate-500 text-sm font-medium">Menganalisis jawaban...</p>
                  </div>
                ) : answerDetails.length > 0 ? (
                  answerDetails.map((ans, idx) => {
                    const q = ans.questions;
                    const isCorrect = ans.answer === q.correct_answer;
                    
                    return (
                      <div key={ans.id} className={cn(
                        "p-6 rounded-3xl border transition-all",
                        isCorrect ? "bg-emerald-50/30 border-emerald-100" : "bg-red-50/30 border-red-100"
                      )}>
                        <div className="flex justify-between items-start gap-4 mb-4">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-400 text-sm">
                              {idx + 1}
                            </span>
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5",
                              isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                            )}>
                              {isCorrect ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                              {isCorrect ? 'Benar' : 'Salah'}
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-400">
                            Kunci: <span className="text-slate-800">{q.correct_answer}</span>
                          </div>
                        </div>
                        
                        <p className="font-bold text-slate-800 leading-relaxed mb-6">{q.question}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {['A', 'B', 'C', 'D'].map(opt => {
                            const key = `option_${opt.toLowerCase()}` as keyof typeof q;
                            const isUserChoice = ans.answer === opt;
                            const isCorrectAns = q.correct_answer === opt;
                            
                            return (
                              <div key={opt} className={cn(
                                "p-3 rounded-xl border text-sm flex items-center gap-3 transition-all",
                                isUserChoice && isCorrectAns ? "bg-emerald-50 border-emerald-200 text-emerald-700 font-bold" :
                                isUserChoice && !isCorrectAns ? "bg-red-50 border-red-200 text-red-700 font-bold" :
                                isCorrectAns ? "bg-emerald-50/50 border-emerald-100 text-emerald-600" :
                                "bg-white border-slate-100 text-slate-500"
                              )}>
                                <span className={cn(
                                  "w-6 h-6 rounded flex items-center justify-center text-[10px] border shrink-0",
                                  isUserChoice ? "bg-slate-900 border-slate-900 text-white" : "bg-slate-50 border-slate-200"
                                )}>{opt}</span>
                                <span className="line-clamp-2">{q[key] as string}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-20 text-center">
                    <AlertCircle className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-500 font-bold">Rincian jawaban tidak ditemukan.</p>
                  </div>
                )}
              </div>
              
              <div className="p-8 border-t border-slate-100 bg-slate-50/50">
                <button 
                  onClick={() => setSelectedResult(null)}
                  className="w-full py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm"
                >
                  Tutup Rincian
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
