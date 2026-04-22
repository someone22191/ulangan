import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Question, Exam } from '../../types';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function TakeExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  useEffect(() => {
    if (id) fetchExamData();
  }, [id]);

  const fetchExamData = async () => {
    try {
      setLoading(true);
      setErrorHeader(null);

      // 1. Ambil Data Ujian
      const { data: examData, error: examError } = await supabase
        .from('exams')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      
      if (examError) throw examError;
      if (!examData) throw new Error('Jadwal ujian tidak ditemukan.');
      
      setExam(examData);
      setTimeLeft(examData.duration * 60);

      // 2. Ambil Soal melalui tabel penghubung exam_questions
      // Kita ambil ID soal dulu, baru ambil detail soalnya
      const { data: relData, error: relError } = await supabase
        .from('exam_questions')
        .select(`
          question_id,
          questions (*)
        `)
        .eq('exam_id', id);

      if (relError) throw relError;
      
      if (!relData || relData.length === 0) {
        throw new Error('Ujian ini belum memiliki soal. Silakan hubungi Guru/Admin.');
      }
      
      const formattedQuestions = relData
        .map((item: any) => item.questions)
        .filter(Boolean);

      if (formattedQuestions.length === 0) {
        throw new Error('Gagal memuat detail soal. Hubungan antar tabel bermasalah.');
      }

      setQuestions(formattedQuestions);

    } catch (err: any) {
      console.error('Fetch Exam Error:', err);
      setErrorHeader(err.message || 'Gagal memuat ujian.');
    } finally {
      setLoading(false);
    }
  };

  // Timer logic
  useEffect(() => {
    if (timeLeft <= 0 && !loading) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, loading]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentIndex];

  const handleAnswerSelect = (option: string) => {
    setAnswers({ ...answers, [currentQuestion.id]: option });
  };

  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [examResult, setExamResult] = useState<number | null>(null);

  const handleSubmitRequest = () => {
    if (isSubmitting) return;
    setShowConfirmSubmit(true);
  };

  const handleSubmit = async () => {
    setShowConfirmSubmit(false);
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not found');

      // 1. Save all answers
      const answerInserts = questions.map(q => ({
        user_id: user.id,
        exam_id: id,
        question_id: q.id,
        answer: answers[q.id] || ''
      }));

      const { error: ansError } = await supabase.from('answers').insert(answerInserts);
      if (ansError) throw ansError;

      // 2. Simple score calculation
      let scoreValue = 0;
      questions.forEach(q => {
        if (answers[q.id] === q.correct_answer) scoreValue += (100 / questions.length);
      });

      const finalScore = Math.round(scoreValue);

      // 3. Save result
      const { error: resError } = await supabase.from('results').insert([{
        user_id: user.id,
        exam_id: id,
        score: finalScore
      }]);
      
      if (resError) throw resError;

      // 4. Log Activity
      await supabase.from('activities').insert([{
        user_id: user.id,
        type: 'exam_finish',
        description: `<span class="font-bold text-primary-600">Siswa ${user.user_metadata?.full_name || user.email?.split('@')[0]}</span> menyelesaikan ujian <span class="font-bold">${exam?.title}</span> dengan nilai <span class="font-bold">${finalScore}</span>.`
      }]);

      setExamResult(finalScore);
    } catch (err: any) {
      console.error('Submit error:', err);
      setErrorHeader('Gagal menyimpan jawaban: ' + (err.message || 'Error tidak dikenal'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || errorHeader) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        {errorHeader ? (
          <div className="max-w-md space-y-6">
            <div className="w-20 h-20 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto">
              <AlertCircle size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Gagal Memulai Ujian</h2>
              <p className="text-slate-500 mt-2">{errorHeader}</p>
            </div>
            <button 
              onClick={() => navigate('/app/exams')}
              className="px-8 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all"
            >
              Kembali ke Daftar Ujian
            </button>
          </div>
        ) : (
          <>
            <Loader2 className="animate-spin text-primary-600 mb-4" size={48} />
            <h2 className="text-xl font-bold text-slate-800">Menyiapkan Lembar Soal...</h2>
            <p className="text-slate-500 mt-1">Sistem sedang memvalidasi sesi dan memuat data ujian.</p>
          </>
        )}
      </div>
    );
  }

  if (examResult !== null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200 space-y-8"
        >
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={56} />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Ujian Selesai!</h2>
            <p className="text-slate-500 mt-2 font-medium">Jawaban Anda telah berhasil disimpan.</p>
          </div>
          
          <div className="py-8 bg-slate-50 rounded-3xl border border-slate-100">
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Skor Akhir</span>
            <div className="text-7xl font-black text-primary-600 mt-1">{examResult}</div>
          </div>
          
          <button 
            onClick={() => navigate('/app')}
            className="w-full py-4 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
          >
            Kembali ke Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Exam Header */}
      <header className="h-20 bg-white border-b border-slate-200 px-6 lg:px-12 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">S</div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-slate-900 line-clamp-1">{exam?.title}</h1>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">SMK Prima Unggul CBT</p>
          </div>
        </div>

        <div className={cn(
          "px-6 py-2 rounded-full border-2 flex items-center gap-3 font-bold text-lg",
          timeLeft < 300 ? "bg-red-50 border-red-500 text-red-600 animate-pulse" : "bg-primary-50 border-primary-500 text-primary-600"
        )}>
          <Clock size={20} />
          <span>{formatTime(timeLeft)}</span>
        </div>

        <button 
          onClick={handleSubmitRequest}
          disabled={isSubmitting}
          className="px-6 py-3 bg-primary-600 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          <span className="hidden sm:inline">Selesai Ujian</span>
        </button>
      </header>

      {/* Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white max-w-sm w-full p-8 rounded-[2rem] shadow-2xl text-center space-y-6"
          >
            <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto italic font-black text-2xl">?</div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900">Yakin Selesai?</h3>
              <p className="text-slate-500 text-sm font-medium">
                Anda telah menjawab {Object.keys(answers).length} dari {questions.length} soal. 
                Jawaban tidak dapat diubah setelah dikirim.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setShowConfirmSubmit(false)}
                className="py-3 bg-slate-50 text-slate-600 rounded-xl font-bold hover:bg-slate-100 transition-all border border-slate-100"
              >
                Batal
              </button>
              <button 
                onClick={handleSubmit}
                className="py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
              >
                Ya, Kirim
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Question Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 lg:p-14">
          <div className="max-w-3xl mx-auto space-y-10">
            <AnimatePresence mode="wait">
              <motion.div 
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center gap-3">
                  <span className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold text-xl">
                    {currentIndex + 1}
                  </span>
                  <div className="h-px flex-1 bg-slate-200"></div>
                </div>

                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-relaxed">
                  {currentQuestion?.question}
                </h2>

                <div className="grid grid-cols-1 gap-4">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const key = `option_${opt.toLowerCase()}` as keyof Question;
                    const isSelected = answers[currentQuestion?.id] === opt;
                    
                    return (
                      <button
                        key={opt}
                        onClick={() => handleAnswerSelect(opt)}
                        className={cn(
                          "w-full p-6 bg-white border-2 rounded-2xl text-left transition-all flex items-center gap-6 group hover:shadow-md",
                          isSelected 
                            ? "border-primary-600 ring-4 ring-primary-100" 
                            : "border-slate-100 hover:border-primary-200"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-lg shrink-0",
                          isSelected ? "bg-primary-600 border-primary-600 text-white" : "border-slate-200 text-slate-400 group-hover:border-primary-400"
                        )}>
                          {opt}
                        </div>
                        <span className={cn(
                          "text-lg font-semibold",
                          isSelected ? "text-primary-700" : "text-slate-700"
                        )}>
                          {currentQuestion?.[key]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between pt-10">
              <button 
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="px-6 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-30"
              >
                <ChevronLeft size={20} /> Sebelumnya
              </button>
              <button 
                onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                disabled={currentIndex === questions.length - 1}
                className="px-6 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all disabled:opacity-30"
              >
                Berikutnya <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </main>

        {/* Question Navigator (Sidebar Right) */}
        <aside className="w-full lg:w-96 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-y-auto">
          <div className="p-8 space-y-8">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Navigasi Soal</h3>
              <p className="text-sm text-slate-500 mt-1">Total {questions.length} soal tersedia.</p>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {questions.map((q, idx) => {
                const isAnswered = !!answers[q.id];
                const isActive = currentIndex === idx;

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      "aspect-square rounded-xl flex items-center justify-center font-bold text-sm transition-all border-2",
                      isActive ? "bg-primary-600 border-primary-600 text-white shadow-lg shadow-primary-200" :
                      isAnswered ? "bg-emerald-50 border-emerald-500 text-emerald-600" :
                      "bg-slate-50 border-slate-100 text-slate-500 hover:border-primary-300"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <div className="w-3 h-3 bg-primary-600 rounded-full"></div> Sedang Dilihat
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div> Sudah Dijawab
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <div className="w-3 h-3 bg-slate-200 rounded-full"></div> Belum Dijawab
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

// Utility function for Tailwind classes
function cn(...inputs: any[]) {
   return inputs.filter(Boolean).join(' ');
}
