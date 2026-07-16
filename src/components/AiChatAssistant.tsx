import { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  RefreshCw, 
  User, 
  X,
  HelpCircle
} from "lucide-react";

interface ChatMessage {
  sender: "user" | "bot";
  text: string;
}

export default function AiChatAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: "bot", text: "Bonjour! I am QRFusion's design architect. Ask me how to optimize vector color schemes, configure custom domains DNS paths, or trigger AI style suggestions!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput("");
    setMessages(prev => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, contextType: "assistant" })
      });
      const data = await res.json();
      if (data && data.text) {
        setMessages(prev => [...prev, { sender: "bot", text: data.text }]);
      } else {
        setMessages(prev => [...prev, { sender: "bot", text: "My neural models are currently resting. Please try again soon!" }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { sender: "bot", text: "Something went wrong on the network gateway." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl flex flex-col h-[550px] overflow-hidden max-w-xl mx-auto animate-fade-in">
      
      {/* Title */}
      <div className="bg-slate-900 text-slate-100 p-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600/30 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-100">QRFusion Generative Copilot</h3>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
              Online • Powered by Gemini 2.0
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scrollbar-thin" ref={scrollRef}>
        {messages.map((m, i) => (
          <div 
            key={i}
            className={`flex items-start gap-2 max-w-[85%] ${
              m.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div className={`p-1.5 rounded-xl shrink-0 ${
              m.sender === "user" ? "bg-slate-800 text-slate-200" : "bg-indigo-600 text-slate-100"
            }`}>
              {m.sender === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>
            
            <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line shadow-xs ${
              m.sender === "user" 
                ? "bg-slate-800 text-slate-100" 
                : "bg-white text-slate-800 border border-slate-150"
            }`}>
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2 max-w-[85%] mr-auto">
            <div className="p-1.5 bg-indigo-600 text-slate-100 rounded-xl shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3 bg-white border border-slate-150 text-slate-500 text-xs rounded-2xl flex items-center gap-1.5 shadow-xs">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              Thinking...
            </div>
          </div>
        )}
      </div>

      {/* Inputs */}
      <div className="p-3 border-t border-slate-100 flex gap-2 bg-white">
        <input
          type="text"
          placeholder="Ask about design contrasts, QR analytics forecasts, domain configuration..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSendMessage();
          }}
          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none"
        />
        <button
          onClick={handleSendMessage}
          disabled={loading || !input.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl transition cursor-pointer disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
