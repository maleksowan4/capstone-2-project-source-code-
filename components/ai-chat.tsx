'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { X, Send, Bot, User, Sparkles } from 'lucide-react';

type ChatAction = {
  id: number;
  title: string;
};

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  actions?: ChatAction[];
};

function parseEventIds(text: string) {
  const ids: number[] = [];
  // Match flexible variations such as:
  // - Event ID: 123
  // - **Event ID:** 123
  // - [Event ID: 123]
  // - Event ID - 123
  const regex = /Event\s*ID[^0-9\n\r]*(\d{1,6})/gi;
  let match: RegExpExecArray | null = null;
  while ((match = regex.exec(text)) !== null) {
    ids.push(Number(match[1]));
  }
  return Array.from(new Set(ids));
}

function splitIntoBlocks(text: string) {
  // Split on two or more newlines to keep event entries together.
  return text.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
}

export function AIChat() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hello! I am your VoluNet Assistant. Ask me anything about volunteering opportunities, S.A.F.E. matching, or managing events!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const isVolunteerDashboard = pathname === '/volunteer-dashboard';
  if (!isVolunteerDashboard) return null;

  const openEventModal = (eventId: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set('details', String(eventId));
    router.push(url.pathname + url.search);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      if (window.location.protocol === 'file:') {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'The chat API only works when VoluNet is opened from the Next.js server. Please open http://localhost:3000/volunteer-dashboard instead of a file path.',
        }]);
        return;
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      const data = await res.json().catch(() => null);
      if (data?.message?.content) {
        setMessages(prev => [...prev, data.message]);
      } else if (data?.error) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.error }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not read the assistant response. Please try again.' }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Network error. Please open VoluNet from http://localhost:3000/volunteer-dashboard or http://127.0.0.1:3000/volunteer-dashboard, then try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans">
      {/* Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="h-12 pl-3 pr-4 bg-white/35 backdrop-blur-2xl text-slate-900 rounded-full flex items-center gap-2.5 shadow-[0_18px_45px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] transition-all hover:-translate-y-0.5 hover:bg-white/50 hover:shadow-[0_22px_55px_rgba(15,23,42,0.2),inset_0_1px_0_rgba(255,255,255,1)] active:translate-y-0 border border-white/80 ring-1 ring-slate-900/5 group"
          aria-label="Ask VoluNet AI"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
            <Bot className="w-4.5 h-4.5 transition-transform group-hover:scale-110" />
            <Sparkles className="absolute -right-1 -top-1 w-3.5 h-3.5 text-blue-200 fill-blue-200" />
          </span>
          <span className="hidden sm:block text-xs font-black tracking-wide">Ask VoluNet AI</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-[380px] h-[500px] bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 transform scale-100 origin-bottom-right">
          
          {/* Header */}
          <div className="bg-[#0F172A] dark:bg-[#020617] p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-black text-white text-sm tracking-tight flex items-center gap-1.5">
                  VoluNet AI <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">Live</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">VoluNet Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-4 rounded-2xl max-w-[75%] text-xs font-medium leading-relaxed border ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white border-blue-500 rounded-tr-none'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-100 dark:border-slate-700 rounded-tl-none shadow-sm'
                }`}>
                  {msg.role === 'assistant' ? (
                    <>
                      {splitIntoBlocks(msg.content).map((block, bi) => {
                        const ids = parseEventIds(block);
                        return (
                          <div key={bi} className="mb-2">
                            <p className="whitespace-pre-wrap">{block}</p>
                            {ids.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                {ids.map((eventId) => (
                                  <button
                                    key={eventId}
                                    type="button"
                                    onClick={() => openEventModal(eventId)}
                                    className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                                  >
                                    View event
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-slate-400 animate-bounce" />
                </div>
                <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about opportunities..."
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none focus:border-blue-500 transition-colors"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-10 h-10 bg-blue-600 hover:bg-blue-500 text-white rounded-xl flex items-center justify-center transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
