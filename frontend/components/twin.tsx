'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Briefcase, Code2, MapPin, Sparkles, GraduationCap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

const SUGGESTED_PROMPTS = [
    { label: "What's your tech stack?", icon: Code2 },
    { label: 'Tell me about a recent project', icon: Briefcase },
    { label: 'Where have you worked?', icon: MapPin },
    { label: 'What are you learning now?', icon: GraduationCap },
    { label: 'What makes you unique?', icon: Sparkles },
];

const SKILLS = [
    'TypeScript', 'React', 'Next.js', 'Node.js',
    'Python', 'FastAPI', 'AWS', 'PostgreSQL',
    'Docker', 'Terraform',
];

export default function Twin() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string>('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 140) + 'px';
    }, [input]);

    const sendMessage = useCallback(async (text?: string) => {
        const content = (text ?? input).trim();
        if (!content || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/chat`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: content,
                        session_id: sessionId || undefined,
                    }),
                }
            );

            if (!response.ok) throw new Error('Failed to send message');

            const data = await response.json();
            if (!sessionId) setSessionId(data.session_id);

            setMessages(prev => [
                ...prev,
                {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: data.response,
                    timestamp: new Date(),
                },
            ]);
        } catch {
            setMessages(prev => [
                ...prev,
                {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: 'Something went wrong. Please try again in a moment.',
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading, sessionId]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-white">

            {/* ── Left Sidebar ── */}
            <aside className="w-60 shrink-0 bg-slate-950 text-white flex flex-col border-r border-slate-800">

                {/* Profile */}
                <div className="px-5 pt-7 pb-6 border-b border-slate-800/80">
                    <div className="w-11 h-11 rounded-xl bg-slate-700 flex items-center justify-center text-xs font-bold tracking-widest mb-3.5 select-none ring-1 ring-slate-600">
                        EC
                    </div>
                    <p className="text-sm font-semibold leading-snug text-slate-100">
                        Ebenezer Casley-Hayford
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                        Senior Software &amp; AI Engineer
                    </p>
                    <div className="flex items-center gap-1.5 mt-2.5">
                        <MapPin className="w-3 h-3 text-slate-600 shrink-0" />
                        <span className="text-[11px] text-slate-500">Accra, Ghana</span>
                    </div>
                </div>

                {/* Nav-style suggested prompts */}
                <div className="px-3 pt-5">
                    <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-2 mb-1.5">
                        Ask about
                    </p>
                    <nav className="space-y-0.5">
                        {SUGGESTED_PROMPTS.map(({ label, icon: Icon }) => (
                            <button
                                key={label}
                                onClick={() => sendMessage(label)}
                                className="w-full flex items-center gap-2.5 px-2 py-2 rounded-md text-[12px] text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors text-left"
                            >
                                <Icon className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                                <span className="leading-tight">{label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Skills */}
                <div className="px-5 mt-auto pt-5 pb-5 border-t border-slate-800/80">
                    <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2.5">
                        Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {SKILLS.map(skill => (
                            <span
                                key={skill}
                                className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px] font-mono border border-slate-700/60"
                            >
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-4 border-t border-slate-800/80">
                    <p className="text-[10px] text-slate-700 leading-relaxed">
                        &copy; 2026 Ebenezer Casley-Hayford
                        <br />
                        <span className="text-slate-800">Powered by AI</span>
                    </p>
                </div>
            </aside>

            {/* ── Chat Area ── */}
            <div className="flex-1 flex flex-col min-w-0 bg-white">

                {/* Top bar */}
                <header className="shrink-0 h-14 px-6 border-b border-slate-100 bg-white flex items-center justify-between">
                    <div>
                        <h1 className="text-sm font-semibold text-slate-900 leading-none">
                            Career Assistant
                        </h1>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                            Ask about experience, skills &amp; projects
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 online-pulse" />
                        <span className="text-[11px] text-slate-500 font-medium">Online</span>
                    </div>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 messages-scroll">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center px-8 select-none">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-4 border border-slate-200">
                                <span className="text-sm font-bold text-slate-400 tracking-widest">EC</span>
                            </div>
                            <h2 className="text-sm font-semibold text-slate-700">
                                Hi, I&apos;m Eben&apos;s AI assistant.
                            </h2>
                            <p className="text-xs text-slate-400 mt-1.5 max-w-xs leading-relaxed">
                                Ask about his background, projects, skills, or career. Use the sidebar shortcuts to jump right in.
                            </p>
                        </div>
                    ) : (
                        <>
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex gap-2.5 message-enter ${
                                        message.role === 'user' ? 'justify-end' : 'justify-start'
                                    }`}
                                >
                                    {/* Assistant avatar */}
                                    {message.role === 'assistant' && (
                                        <div className="shrink-0 w-7 h-7 rounded-lg bg-slate-950 ring-1 ring-slate-700 flex items-center justify-center text-[9px] font-bold text-slate-300 tracking-wider select-none mt-0.5">
                                            EC
                                        </div>
                                    )}

                                    <div className="flex flex-col max-w-[70%]">
                                        {/* Sender name + time */}
                                        <div className={`flex items-baseline gap-1.5 mb-1 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <span className="text-[11px] font-semibold text-slate-600">
                                                {message.role === 'assistant' ? 'Eben' : 'You'}
                                            </span>
                                            <span className="text-[10px] text-slate-400">
                                                {message.timestamp.toLocaleTimeString([], {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </span>
                                        </div>

                                        {/* Bubble */}
                                        <div
                                            className={`px-4 py-2.5 text-sm leading-relaxed ${
                                                message.role === 'user'
                                                    ? 'bg-slate-950 text-white rounded-2xl rounded-tr-sm'
                                                    : 'bg-slate-100 text-slate-800 rounded-2xl rounded-tl-sm'
                                            }`}
                                        >
                                            {message.role === 'assistant' ? (
                                                <div className="prose-chat">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {message.content}
                                                    </ReactMarkdown>
                                                </div>
                                            ) : (
                                                <p className="whitespace-pre-wrap">{message.content}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* User avatar */}
                                    {message.role === 'user' && (
                                        <div className="shrink-0 w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600 tracking-wider select-none mt-0.5">
                                            EC
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Typing indicator */}
                            {isLoading && (
                                <div className="flex gap-2.5 justify-start message-enter">
                                    <div className="shrink-0 w-7 h-7 rounded-lg bg-slate-950 ring-1 ring-slate-700 flex items-center justify-center text-[9px] font-bold text-slate-300 tracking-wider select-none mt-0.5">
                                        EC
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-baseline gap-1.5 mb-1">
                                            <span className="text-[11px] font-semibold text-slate-600">Eben</span>
                                        </div>
                                        <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100" />
                                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input bar */}
                <div className="shrink-0 border-t border-slate-100 px-6 py-4 bg-white">
                    <div className="max-w-2xl mx-auto">
                        <div className="flex gap-3 items-end border border-slate-200 rounded-lg px-4 py-2.5 bg-white transition-all focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-100">
                            <textarea
                                ref={textareaRef}
                                rows={1}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask a question..."
                                className="flex-1 text-sm text-slate-800 placeholder:text-slate-400 bg-transparent border-none outline-none resize-none overflow-hidden leading-6 disabled:opacity-50"
                                disabled={isLoading}
                            />
                            <button
                                onClick={() => sendMessage()}
                                disabled={!input.trim() || isLoading}
                                className="shrink-0 p-1.5 bg-slate-950 text-white rounded-md hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-2 text-center tracking-wide">
                            Press Enter to send &middot; Shift + Enter for a new line
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}
