import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';
import { fetchJson } from '../lib/api';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  sources?: string[];
}

interface ChatResponse {
  reply: string;
  sources: string[];
}

const INITIAL_MESSAGE: Message = {
  id: '1',
  type: 'bot',
  content: 'Hello. I am the Nuclear Insights AI Assistant. You can ask me educational questions about nuclear arsenals, treaties, and history. Please note I only provide public, non-sensitive data and focus on historical and geopolitical analysis.'
};

const AiExplainer = () => {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), type: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Call Backend API
    fetchJson<ChatResponse>('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: input }),
    })
      .then((data) => {
        const botMsg: Message = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: data.reply,
          sources: data.sources,
        };
        setMessages((prev) => [...prev, botMsg]);
      })
      .catch((error) => {
        console.error('Error fetching response:', error);
        const errorMsg: Message = {
          id: (Date.now() + 1).toString(),
          type: 'bot',
          content: 'Error: Could not connect to the backend. Make sure the FastAPI server is running on port 8000.'
        };
        setMessages((prev) => [...prev, errorMsg]);
      })
      .finally(() => {
        setIsTyping(false);
      });
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col max-w-4xl mx-auto">
      <header className="mb-8 flex items-center gap-4 relative">
        <div className="absolute -left-10 top-0 w-20 h-full bg-primary/10 filter blur-xl"></div>
        <div className="p-3 bg-surfaceHighlight border border-primary text-primary rounded-none shadow-[0_0_15px_rgba(0,240,255,0.3)] relative">
          <div className="absolute top-0 left-0 w-1 h-1 bg-primary"></div>
          <Bot className="w-8 h-8 animate-pulse-glow" />
        </div>
        <div>
          <h1 className="text-3xl font-black font-mono tracking-widest text-primary uppercase animate-glitch">SYS.AI_EXPLAINER</h1>
          <p className="text-primary/70 font-mono text-sm uppercase tracking-widest flex items-center gap-2 mt-1">
            <ShieldCheck className="w-4 h-4 text-accent" />
            Neural Link // Active
          </p>
        </div>
      </header>

      <div className="flex-1 scifi-panel flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx(
                "flex gap-4 max-w-[80%]",
                msg.type === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div className={clsx(
                "w-10 h-10 rounded-none border flex items-center justify-center flex-shrink-0 relative",
                msg.type === 'user' ? "border-accent text-accent bg-accent/10 shadow-[0_0_10px_rgba(255,0,60,0.3)]" : "border-primary text-primary bg-primary/10 shadow-[0_0_10px_rgba(0,240,255,0.3)]"
              )}>
                {msg.type === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={clsx(
                "p-4 rounded-none border backdrop-blur-md relative",
                msg.type === 'user' 
                  ? "bg-surfaceHighlight/80 border-accent/30 text-white" 
                  : "bg-primary/5 border-primary/30 text-primary/90"
              )}>
                <div className={clsx("absolute top-0 w-2 h-2", msg.type === 'user' ? "bg-accent right-0" : "bg-primary left-0")}></div>
                <p className="font-mono text-sm leading-relaxed">{msg.content}</p>
                {msg.type === 'bot' && msg.sources?.length ? (
                  <div className="mt-3 border-t border-primary/20 pt-3">
                    <p className="mb-2 text-[10px] font-mono uppercase tracking-[0.25em] text-primary/60">
                      Sources
                    </p>
                    <ul className="space-y-1 text-xs text-primary/70">
                      {msg.sources.map((source) => (
                        <li key={source}>{source}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <div className="flex gap-4 max-w-[80%]">
              <div className="w-10 h-10 rounded-none border border-primary bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(0,240,255,0.3)]">
                <Bot className="w-5 h-5" />
              </div>
              <div className="p-4 bg-primary/5 border border-primary/30 flex items-center gap-2">
                <div className="w-2 h-4 bg-primary animate-pulse" />
                <div className="w-2 h-4 bg-primary animate-pulse delay-75" />
                <div className="w-2 h-4 bg-primary animate-pulse delay-150" />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/5 bg-surface/50">
          <form onSubmit={handleSend} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the neural net about history, treaties..."
              className="neo-input w-full pl-4 pr-14 text-lg"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 p-2 text-primary hover:text-primaryHighlight disabled:opacity-50 disabled:text-textMuted transition-colors bg-surfaceHighlight/50 rounded-xl"
            >
              <Send className="w-6 h-6" />
            </button>
          </form>
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-none">
            {["Which countries have weapons?", "What is deterrence theory?", "Explain the NPT"].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setInput(q)}
                className="whitespace-nowrap px-4 py-2 rounded-none bg-surfaceHighlight/50 border border-primary/20 font-mono text-xs text-primary/70 hover:text-primary hover:border-primary hover:bg-primary/10 transition-colors uppercase"
              >
                &gt; {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiExplainer;
