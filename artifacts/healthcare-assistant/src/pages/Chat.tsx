import { useState, useRef, useEffect } from "react";
import { useSendChatMessage } from "@workspace/api-client-react";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Mic, Bot, User, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatRequestLanguage } from "@workspace/api-zod";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
  category?: string;
};

export default function Chat() {
  const { language, setLanguage } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      role: "assistant",
      content: "Hello! I am your AI Health Assistant. I can help you with medical queries, medication reminders, emergency assistance, and information about government healthcare schemes. How can I help you today?",
    }
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useSendChatMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;
    
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    try {
      const response = await chatMutation.mutateAsync({
        data: { message: text, language }
      });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.reply,
        suggestions: response.suggestions,
        category: response.category
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Chat error:", error);
    }
  };

  const toggleVoice = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = language === "en" ? "en-IN" : language === "hi" ? "hi-IN" : "te-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }

    recognition.start();
    setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
  };

  return (
    <div className="flex flex-col h-full max-h-[100dvh]">
      <div className="flex-none p-4 border-b bg-card flex justify-between items-center shadow-sm z-10">
        <div>
          <h1 className="text-xl font-bold text-primary flex items-center gap-2">
            <Bot className="h-6 w-6" />
            Health Assistant
          </h1>
          <p className="text-sm text-muted-foreground">Always here to help you</p>
        </div>
        <Select value={language} onValueChange={(val: ChatRequestLanguage) => setLanguage(val)}>
          <SelectTrigger className="w-[120px]" data-testid="select-language">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
            <SelectItem value="te">తెలుగు (Telugu)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-[#e5ddd5]/20 dark:bg-background/90" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
                }`}>
                  {msg.role === "user" ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                </div>
                <div className="flex flex-col gap-1">
                  <Card className={`p-3 px-4 shadow-sm border-0 ${
                    msg.role === "user" 
                      ? "bg-[#dcf8c6] dark:bg-primary text-primary-foreground rounded-tl-xl rounded-tr-xl rounded-bl-xl rounded-br-sm" 
                      : "bg-card text-card-foreground rounded-tl-xl rounded-tr-xl rounded-br-xl rounded-bl-sm"
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </Card>
                  
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {msg.suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSend(suggestion)}
                          className="text-xs bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-full transition-colors font-medium border border-primary/20"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {chatMutation.isPending && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%] flex-row">
                <div className="h-8 w-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center shrink-0">
                  <Bot className="h-5 w-5" />
                </div>
                <Card className="p-3 px-4 bg-card rounded-tl-xl rounded-tr-xl rounded-br-xl rounded-bl-sm shadow-sm border-0">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-none p-4 bg-card border-t z-10">
        <div className="max-w-3xl mx-auto flex gap-2">
          <Button 
            variant="outline" 
            size="icon" 
            className={`shrink-0 rounded-full h-12 w-12 border-primary/20 ${isListening ? 'bg-destructive/10 text-destructive border-destructive/30 animate-pulse' : 'text-primary'}`}
            onClick={toggleVoice}
            data-testid="button-voice"
          >
            <Mic className="h-5 w-5" />
          </Button>
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex-1 flex gap-2"
          >
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your health query..."
              className="flex-1 rounded-full px-6 h-12 border-primary/20 focus-visible:ring-primary/30"
              disabled={chatMutation.isPending || isListening}
              data-testid="input-chat"
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || chatMutation.isPending}
              className="shrink-0 rounded-full h-12 w-12 bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="button-send"
            >
              {chatMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}