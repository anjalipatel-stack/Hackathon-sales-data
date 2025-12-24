
import React, { useState, useRef, useEffect } from 'react';
import { Message, MessageType, ConfidenceLevel } from './types';
import { geminiService } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import Button from './components/Button';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message
  useEffect(() => {
    const welcome: Message = {
      id: 'welcome',
      role: 'assistant',
      content: `Namaste! I am SalesIQ, your AI-powered Sales Intelligence Assistant. 

I am connected to the production intelligence hub to help you with:
• **Salespersons:** Incentives, leave rules, and personal performance.
• **Leaders:** Team trends, regional comparisons, and risk analysis.

How can I assist you today?`,
      timestamp: new Date(),
      type: MessageType.SYSTEM,
      confidence: ConfidenceLevel.COMPLETE
    };
    setMessages([welcome]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await geminiService.generateResponse(input, history);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        explanation: response.explanation,
        type: response.type,
        reference: response.reference,
        confidence: response.confidence,
        chartData: response.chartData,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      setError("I'm having trouble connecting to the intelligence hub. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
  };

  return (
    <div className="flex flex-col h-screen bg-white text-gray-900 font-sans overflow-hidden">
      {/* Sleek Navigation Bar */}
      <header className="flex-shrink-0 h-16 border-b border-gray-100 flex items-center justify-between px-6 bg-white z-20">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20">
            <i className="fa-solid fa-bolt text-white text-lg"></i>
          </div>
          <div>
            <h1 className="font-bold text-gray-900 tracking-tight leading-none">SalesIQ</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Enterprise Intelligence Active</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
            <i className="fa-solid fa-link text-[10px] text-blue-500"></i>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Production Backend</span>
          </div>
          <button 
            onClick={() => setMessages(messages.slice(0, 1))}
            className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
            title="Reset Conversation"
          >
            <i className="fa-solid fa-trash-can text-sm"></i>
          </button>
        </div>
      </header>

      {/* Main Chat Feed */}
      <main className="flex-1 overflow-y-auto bg-white custom-scrollbar flex flex-col items-center">
        <div className="w-full max-w-3xl px-4 py-8 flex flex-col">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          
          {isLoading && (
            <div className="flex items-start gap-4 mb-8">
              <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                <i className="fa-solid fa-robot text-blue-600 animate-pulse"></i>
              </div>
              <div className="bg-gray-50 border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-none">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce"></span>
                </div>
              </div>
            </div>
          )}
          
          {error && (
            <div className="mx-auto bg-red-50 border border-red-100 text-red-600 text-xs px-4 py-2 rounded-full mb-8 flex items-center gap-2 shadow-sm">
              <i className="fa-solid fa-circle-exclamation"></i>
              {error}
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Interactive Input Section */}
      <footer className="flex-shrink-0 w-full border-t border-gray-100 bg-white p-4 md:p-6 pb-6 md:pb-8">
        <div className="max-w-3xl mx-auto flex flex-col gap-4">
          
          {/* Quick Suggestions - Only visible if few messages exist */}
          {messages.length < 4 && !isLoading && (
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { label: "Check Incentives", icon: "fa-coins" },
                { label: "My Leave Balance", icon: "fa-calendar" },
                { label: "Region Performance", icon: "fa-chart-pie" },
                { label: "Lead Policy", icon: "fa-shield-halved" }
              ].map((s) => (
                <button
                  key={s.label}
                  onClick={() => handleSuggestion(s.label === "Check Incentives" ? "What is my quarterly incentive?" : s.label === "My Leave Balance" ? "What is my current leave balance?" : s.label === "Region Performance" ? "Which region is leading in revenue achievement?" : "What is the lead protection policy?")}
                  className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-full text-xs font-medium hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all shadow-sm"
                >
                  <i className={`fa-solid ${s.icon} text-[10px] opacity-70`}></i>
                  {s.label}
                </button>
              ))}
            </div>
          )}

          <form 
            onSubmit={handleSendMessage}
            className="relative flex items-center gap-3"
          >
            <div className="relative flex-1 group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask SalesIQ... (e.g., 'Am I eligible for incentives?')"
                className="w-full pl-5 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all text-sm group-hover:border-gray-300 shadow-sm"
                disabled={isLoading}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <div className={`text-[10px] font-bold px-2 py-1 rounded ${input.length > 0 ? 'text-blue-600 bg-blue-50' : 'text-gray-300'}`}>
                  {input.length}
                </div>
              </div>
            </div>
            <Button
              type="submit"
              disabled={!input.trim() || isLoading}
              isLoading={isLoading}
              className="rounded-xl h-[52px] w-[52px] !p-0 shadow-lg shadow-blue-500/20"
            >
              <i className="fa-solid fa-arrow-up text-lg"></i>
            </Button>
          </form>
          
          <div className="flex justify-center">
            <p className="text-[10px] text-gray-400 font-medium">
              Enterprise Data Verified • Secure Backend Connection
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
