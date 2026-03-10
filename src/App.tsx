/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Map, 
  BookOpen, 
  Wrench, 
  Briefcase, 
  Award, 
  CheckCircle2,
  Loader2,
  ArrowRight,
  Sparkles,
  Youtube,
  MessageSquare,
  X,
  Send,
  User,
  Bot
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { generateCareerRoadmap, RoadmapResponse, RoadmapLevel, chatWithMentor, ChatMessage } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const LevelIcon = ({ title }: { title: string }) => {
  switch (title.toLowerCase()) {
    case 'foundation': return <BookOpen className="w-5 h-5" />;
    case 'core skills': return <Sparkles className="w-5 h-5" />;
    case 'tools': return <Wrench className="w-5 h-5" />;
    case 'projects': return <Map className="w-5 h-5" />;
    case 'certifications': return <Award className="w-5 h-5" />;
    case 'career readiness': return <Briefcase className="w-5 h-5" />;
    default: return <CheckCircle2 className="w-5 h-5" />;
  }
};

export default function App() {
  const [career, setCareer] = useState('');
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!career.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const data = await generateCareerRoadmap(career);
      setRoadmap(data);
      // Reset chat when new roadmap is generated
      setChatMessages([
        { role: 'model', text: `Hi! I'm your career mentor. I've analyzed the ${career} roadmap for you. Do you have any specific questions about where to start or how to tackle these skills?` }
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isChatLoading) return;

    const userMessage = userInput.trim();
    setUserInput('');
    const newMessages: ChatMessage[] = [...chatMessages, { role: 'user', text: userMessage }];
    setChatMessages(newMessages);
    
    setIsChatLoading(true);
    try {
      const response = await chatWithMentor(career, newMessages, userMessage);
      setChatMessages([...newMessages, { role: 'model', text: response }]);
    } catch (err) {
      setChatMessages([...newMessages, { role: 'model', text: "Sorry, I'm having trouble connecting right now. Please try again." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header Section */}
      <header className="pt-16 pb-12 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold uppercase tracking-wider mb-6"
        >
          <Sparkles className="w-3 h-3" />
          AI-Powered Career Guidance
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 font-display"
        >
          Career Path Architect
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-gray-500 max-w-2xl mx-auto"
        >
          Design your professional future. Enter a job role to receive a structured, 
          industry-aligned roadmap with curated resources and mentor support.
        </motion.p>
      </header>

      {/* Search Section */}
      <main className="max-w-5xl mx-auto px-4 pb-24">
        <motion.form 
          onSubmit={handleGenerate}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="relative max-w-2xl mx-auto mb-16"
        >
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input
              type="text"
              value={career}
              onChange={(e) => setCareer(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer, Data Scientist, Product Manager..."
              className="block w-full pl-11 pr-32 py-4 bg-white border border-gray-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-lg placeholder:text-gray-400"
            />
            <button
              type="submit"
              disabled={loading || !career.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Generate
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </motion.form>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 mb-8 bg-red-50 border border-red-100 text-red-600 rounded-xl text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {loading ? (
              // Skeleton Loading
              Array.from({ length: 6 }).map((_, i) => (
                <motion.div
                  key={`skeleton-${i}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm animate-pulse"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl" />
                    <div className="h-4 bg-gray-100 rounded w-24" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-3 bg-gray-50 rounded w-full" />
                    <div className="h-3 bg-gray-50 rounded w-5/6" />
                    <div className="h-3 bg-gray-50 rounded w-4/6" />
                  </div>
                </motion.div>
              ))
            ) : roadmap ? (
              roadmap.levels.map((level, index) => (
                <motion.div
                  key={level.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all flex flex-col"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      <LevelIcon title={level.title} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">Level {index + 1}</span>
                      <h3 className="font-bold text-gray-900 font-display">{level.title}</h3>
                    </div>
                  </div>
                  
                  <ul className="space-y-4 flex-grow mb-6">
                    {level.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 group/item">
                        <div className="mt-1 flex-shrink-0 w-4 h-4 rounded-full border border-gray-200 flex items-center justify-center group-hover/item:border-indigo-500 transition-colors">
                          <div className="w-1.5 h-1.5 rounded-full bg-transparent group-hover/item:bg-indigo-500 transition-colors" />
                        </div>
                        <span className="text-sm text-gray-600 group-hover/item:text-gray-900 transition-colors leading-relaxed">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {level.youtubeLinks && level.youtubeLinks.length > 0 && (
                    <div className="pt-4 border-t border-gray-50">
                      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-3 flex items-center gap-1.5">
                        <Youtube className="w-3 h-3 text-red-500" />
                        Learning Resources
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {level.youtubeLinks.map((link, i) => (
                          <a
                            key={i}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs px-2.5 py-1.5 rounded-lg bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors border border-gray-100 flex items-center gap-1.5"
                          >
                            {link.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ))
            ) : (
              // Empty State / Welcome
              <div className="col-span-full flex flex-col items-center justify-center py-12 text-gray-400">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <Map className="w-8 h-8 opacity-20" />
                </div>
                <p className="text-sm">Enter a career above to start building your roadmap</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Chat Interface */}
      <AnimatePresence>
        {roadmap && (
          <>
            {/* Chat Toggle Button */}
            {!isChatOpen && (
              <motion.button
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                onClick={() => setIsChatOpen(true)}
                className="fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center z-50 group"
              >
                <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
              </motion.button>
            )}

            {/* Chat Window */}
            {isChatOpen && (
              <motion.div
                initial={{ opacity: 0, y: 100, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 100, scale: 0.9 }}
                className="fixed bottom-8 right-8 w-[90vw] md:w-[400px] h-[600px] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col z-50 overflow-hidden"
              >
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-indigo-600 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Career Mentor</h3>
                      <p className="text-[10px] opacity-80">Online • Expert Advice</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsChatOpen(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Chat Messages */}
                <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                  {chatMessages.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={cn(
                        "flex items-start gap-2 max-w-[85%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                        msg.role === 'user' ? "bg-indigo-100 text-indigo-600" : "bg-white border border-gray-200 text-gray-400"
                      )}>
                        {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>
                      <div className={cn(
                        "p-3 rounded-2xl text-sm leading-relaxed",
                        msg.role === 'user' 
                          ? "bg-indigo-600 text-white rounded-tr-none" 
                          : "bg-white border border-gray-100 text-gray-700 rounded-tl-none shadow-sm"
                      )}>
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                  {isChatLoading && (
                    <div className="flex items-start gap-2 max-w-[85%] mr-auto">
                      <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-400 flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="p-3 rounded-2xl bg-white border border-gray-100 text-gray-400 rounded-tl-none shadow-sm">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white">
                  <div className="relative">
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder="Ask your mentor anything..."
                      className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-sm"
                    />
                    <button
                      type="submit"
                      disabled={!userInput.trim() || isChatLoading}
                      className="absolute right-2 top-2 bottom-2 px-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-indigo-50/50 blur-[120px]" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-50/50 blur-[120px]" />
      </div>
    </div>
  );
}
