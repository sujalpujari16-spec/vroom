import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Trash2, Plus, Megaphone, Clock, User, X, Zap, Activity, Shield, Cpu } from 'lucide-react';
import { cn } from '../lib/utils';

interface Notice {
  id: number;
  title: string;
  content: string;
  author: string;
  createdAt: string;
}

interface NoticeBoardProps {
  isDarkMode: boolean;
  currentUser: any;
}

export default function NoticeBoard({ isDarkMode, currentUser }: NoticeBoardProps) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const isAdmin = currentUser?.role === 'admin';

  const fetchNotices = async () => {
    try {
      const res = await fetch('/api/notices');
      const data = await res.json();
      setNotices(data);
    } catch (error) {
      console.error('Error fetching notices:', error);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      const res = await fetch('/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, author: currentUser.name, role: currentUser.role })
      });
      if (res.ok) {
        setTitle('');
        setContent('');
        setIsAdding(false);
        fetchNotices();
      }
    } catch (error) {
      console.error('Error adding notice:', error);
    }
  };

  const handleDeleteNotice = async (id: number) => {
    try {
      const res = await fetch(`/api/notices/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: currentUser.role })
      });
      if (res.ok) {
        fetchNotices();
      }
    } catch (error) {
      console.error('Error deleting notice:', error);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Campus Notice Board</h2>
          <p className="text-slate-500 text-sm mt-1">Stay updated with the latest campus announcements</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-black rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
          >
            <Plus className="w-5 h-5" />
            Post Notice
          </button>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "p-8 rounded-3xl border relative overflow-hidden",
              isDarkMode ? "bg-[#111111] border-emerald-500/20" : "bg-white border-slate-200 shadow-lg"
            )}
          >
            <button
              onClick={() => setIsAdding(false)}
              className="absolute top-6 right-6 p-2 hover:bg-red-500/10 text-slate-500 hover:text-red-500 rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-6">
              <h3 className="text-xl font-bold tracking-tight">Create New Announcement</h3>
              <p className="text-slate-500 text-xs mt-1">Share important information with the campus</p>
            </div>
            <form onSubmit={handleAddNotice} className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Notice Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a descriptive title"
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border outline-none text-sm font-medium transition-all",
                    isDarkMode ? "bg-white/5 border-white/10 focus:border-emerald-500/50" : "bg-slate-50 border-slate-200 focus:border-emerald-500/50"
                  )}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Notice Content</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your announcement details here..."
                  rows={4}
                  className={cn(
                    "w-full px-4 py-3 rounded-xl border outline-none text-sm font-medium transition-all resize-none",
                    isDarkMode ? "bg-white/5 border-white/10 focus:border-emerald-500/50" : "bg-slate-50 border-slate-200 focus:border-emerald-500/50"
                  )}
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-emerald-500 text-black rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg transition-all active:scale-95"
              >
                Publish Announcement
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {notices.map((notice, i) => (
          <motion.div
            key={notice.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              "p-8 rounded-3xl border flex flex-col relative group transition-all hover:scale-[1.02] overflow-hidden",
              isDarkMode ? "bg-[#111111] border-white/5 hover:border-emerald-500/20" : "bg-white border-slate-200 shadow-sm hover:shadow-md"
            )}
          >
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Megaphone className="w-6 h-6 text-emerald-500" />
              </div>
              {isAdmin && (
                <button
                  onClick={() => handleDeleteNotice(notice.id)}
                  className="p-2 text-slate-500 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 bg-red-500/5 rounded-lg border border-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <div className="relative z-10 flex-grow">
              <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider mb-2 block">Announcement</span>
              <h3 className="text-xl font-bold mb-3 tracking-tight leading-tight">{notice.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-6 line-clamp-4">{notice.content}</p>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-white/5 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center">
                  <User className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Author</span>
                  <span className="text-xs font-bold">{notice.author}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Date</span>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Clock className="w-3 h-3" />
                  {new Date(notice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {notices.length === 0 && (
          <div className="col-span-full py-24 flex flex-col items-center justify-center text-center opacity-30">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-slate-500 flex items-center justify-center mb-6">
              <Bell className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold">No Active Notices</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-2">Checking for new announcements...</p>
          </div>
        )}
      </div>
    </div>
  );
}
