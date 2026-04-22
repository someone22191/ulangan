import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { UserProfile } from '../../types';
import { 
  Users, 
  Search, 
  UserCog, 
  Trash2, 
  ShieldCheck, 
  GraduationCap, 
  User, 
  Loader2, 
  AlertCircle,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

export default function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: 'admin' | 'guru' | 'siswa') => {
    setUpdatingId(userId);
    try {
      const { error } = await supabase
        .from('users')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;
      
      // Update local state
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error('Error updating role:', err);
      alert('Gagal mengubah peran user.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <ShieldCheck className="text-red-500" size={16} />;
      case 'guru': return <GraduationCap className="text-amber-500" size={16} />;
      default: return <User className="text-blue-500" size={16} />;
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'admin': return "bg-red-50 text-red-700 border-red-100";
      case 'guru': return "bg-amber-50 text-amber-700 border-amber-100";
      default: return "bg-blue-50 text-blue-700 border-blue-100";
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Manajemen User</h2>
          <p className="text-slate-500 mt-1">Atur peran dan akses pengguna aplikasi.</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder="Cari nama pengguna..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-6 py-4 bg-white border border-slate-100 rounded-3xl shadow-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
        />
      </div>

      {/* User Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary-600" size={40} />
            <p className="text-slate-500 font-medium">Memuat data pengguna...</p>
          </div>
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((u, idx) => (
            <motion.div 
              key={u.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 hover:border-primary-200 transition-all flex flex-col group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-2xl font-black italic">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 leading-tight line-clamp-1">{u.name}</h3>
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mt-2 border",
                      getRoleBadgeClass(u.role)
                    )}>
                      {getRoleIcon(u.role)}
                      {u.role}
                    </div>
                  </div>
                </div>
                {updatingId === u.id && (
                  <Loader2 className="animate-spin text-primary-600" size={18} />
                )}
              </div>

              <div className="mt-auto space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ubah Peran</p>
                <div className="grid grid-cols-3 gap-2">
                  {(['siswa', 'guru', 'admin'] as const).map(role => (
                    <button
                      key={role}
                      disabled={updatingId !== null || u.role === role}
                      onClick={() => handleUpdateRole(u.id, role)}
                      className={cn(
                        "py-2 px-1 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all border",
                        u.role === role 
                          ? "bg-slate-900 border-slate-900 text-white" 
                          : "bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      )}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <AlertCircle className="mx-auto text-slate-300 mb-2" size={48} />
            <p className="text-slate-500 font-bold text-lg">User tidak ditemukan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
