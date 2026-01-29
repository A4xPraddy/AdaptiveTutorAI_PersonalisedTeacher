import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, ShieldCheck, X, Zap, ExternalLink } from 'lucide-react';

export default function NeuralSettings({ isOpen, onClose }) {
    const [key, setKey] = useState('');
    const [saveStatus, setSaveStatus] = useState(false);

    useEffect(() => {
        const savedKey = localStorage.getItem('GROQ_API_KEY');
        if (savedKey) setKey(savedKey);
    }, [isOpen]);

    const handleSave = () => {
        localStorage.setItem('GROQ_API_KEY', key);
        setSaveStatus(true);
        setTimeout(() => {
            setSaveStatus(false);
            onClose();
        }, 1500);
    };

    const handleClear = () => {
        localStorage.removeItem('GROQ_API_KEY');
        setKey('');
        setSaveStatus(true);
        setTimeout(() => setSaveStatus(false), 1500);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
                    >
                        {/* Glow effect */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/20 blur-[60px] rounded-full" />

                        <div className="flex justify-between items-center mb-8 relative">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-600/20 rounded-xl">
                                    <Key className="text-blue-400 w-5 h-5" />
                                </div>
                                <h2 className="text-xl font-black text-white uppercase tracking-tighter italic">Neural-Link <span className="text-blue-500">Setup</span></h2>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-500 transition-colors"><X size={20} /></button>
                        </div>

                        <div className="space-y-6 relative">
                            <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                                    Your personal API key allows for <span className="text-blue-400 font-bold italic">Unlimited Hybrid Requests</span>.
                                    If left empty, the app will fall back to the community neural-link (rate-limited).
                                </p>
                                <a
                                    href="https://console.groq.com/"
                                    target="_blank" rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[10px] font-black text-blue-500 uppercase tracking-widest mt-3 hover:text-blue-400 transition-colors"
                                >
                                    Get Free Key <ExternalLink size={10} />
                                </a>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Groq API Key</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        placeholder="gsk_..."
                                        value={key}
                                        onChange={(e) => setKey(e.target.value)}
                                        className="w-full bg-slate-950 border-2 border-slate-800 focus:border-blue-500/50 rounded-2xl p-4 text-white outline-none transition-all placeholder:text-slate-700 font-mono text-sm"
                                    />
                                    {key && <CheckCircle2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500" />}
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleSave}
                                    className="flex-1 bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-black text-xs text-white uppercase tracking-widest shadow-lg shadow-blue-900/40 transition-all flex items-center justify-center gap-2"
                                >
                                    {saveStatus ? <ShieldCheck size={18} /> : <Zap size={18} />}
                                    {saveStatus ? 'Link Secured' : 'Activate Link'}
                                </button>
                                <button
                                    onClick={handleClear}
                                    className="px-6 bg-slate-800 hover:bg-slate-700 py-4 rounded-2xl font-black text-xs text-slate-400 uppercase tracking-widest transition-all"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>

                        <p className="text-[9px] text-center text-slate-600 font-bold uppercase tracking-[0.2em] mt-8 italic">
                            Data is stored locally on your device. Never shared.
                        </p>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

const CheckCircle2 = ({ size, className }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg" width={size} height={size}
        viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
        strokeLinecap="round" strokeLinejoin="round" className={className}
    >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);
