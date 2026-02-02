import { Layout } from "@/components/Layout";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Assistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: `Hello ${user?.firstName || 'there'}! I'm your Karbon Implementation Assistant. How can I help you configure your firm or migrate your data today?` }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Parse query params for context
  const [location] = useLocation();
  const queryParams = new URLSearchParams(window.location.search);
  const context = queryParams.get("context");

  useEffect(() => {
    if (context && messages.length === 1) {
      setInput(`I need help with: ${context}`);
    }
  }, [context]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user" as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Create a dedicated conversation for "Assistant" if not exists logic would go here
      // For this UI demo, we'll assume conversation ID 1 exists or create on the fly
      // Note: In a real app, you'd fetch/create a conversation ID first.
      
      // Since we don't have conversation creation in frontend yet, 
      // let's simulate the API call structure used in replit_integrations/chat
      
      // First, get or create conversation
      let conversationId = 1; 
      
      try {
        const convRes = await fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: "Implementation Help" }),
          credentials: "include"
        });
        if (convRes.ok) {
           const conv = await convRes.json();
           conversationId = conv.id;
        }
      } catch (err) {
        console.warn("Using default conversation ID");
      }

      // Send message via SSE stream
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage.content }),
        credentials: "include"
      });

      if (!response.ok) throw new Error("Failed to send message");

      // Handle SSE
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = { role: "assistant" as const, content: "" };
      setMessages(prev => [...prev, assistantMessage]);

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              assistantMessage.content += data.content;
              setMessages(prev => [
                ...prev.slice(0, -1),
                { ...assistantMessage }
              ]);
            }
          }
        }
      }

    } catch (error) {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "I'm sorry, I encountered an error. Please try again." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="h-[calc(100vh-8rem)] flex flex-col max-w-4xl mx-auto">
        <div className="mb-4">
          <h2 className="text-3xl font-display font-bold text-slate-900">AI Assistant</h2>
          <p className="text-muted-foreground">Ask questions about your implementation.</p>
        </div>

        <Card className="flex-1 flex flex-col border-none shadow-xl overflow-hidden bg-white/80 backdrop-blur-sm">
          {/* Messages Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center shrink-0
                  ${msg.role === "assistant" ? "bg-primary text-white" : "bg-slate-200 text-slate-600"}
                `}>
                  {msg.role === "assistant" ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>
                
                <div className={`
                  max-w-[80%] px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
                  ${msg.role === "user" 
                    ? "bg-primary text-white rounded-tr-sm" 
                    : "bg-white border border-slate-100 text-slate-700 rounded-tl-sm"}
                `}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                 </div>
                 <div className="bg-white border border-slate-100 px-5 py-3 rounded-2xl rounded-tl-sm shadow-sm">
                   <div className="flex gap-1">
                     <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                     <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                     <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                   </div>
                 </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about workflow configuration..."
                className="flex-1"
                disabled={isLoading}
              />
              <Button type="submit" disabled={isLoading || !input.trim()} className="bg-primary hover:bg-primary/90">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
