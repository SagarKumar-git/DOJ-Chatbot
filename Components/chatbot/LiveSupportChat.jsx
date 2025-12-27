import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, Paperclip, Check, CheckCheck, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function LiveSupportChat({ user, onBack }) {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [assignedAdmin, setAssignedAdmin] = useState(null);
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);

  useEffect(() => {
    initializeLiveChat();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const initializeLiveChat = async () => {
    try {
      // Create support ticket
      const ticket = await base44.entities.AdminMessage.create({
        user_id: user.id,
        admin_id: "pending",
        message_type: "text",
        message_content: "User requested live support",
        priority: "high",
        status: "sent"
      });

      // Simulate WebSocket connection (in production, use real WebSocket)
      // For now, we'll poll for admin responses
      setConnectionStatus("connected");
      setMessages([{
        id: Date.now(),
        role: "system",
        content: "🔄 Connecting you with a DoJ support officer...",
        timestamp: new Date()
      }]);

      // Simulate admin joining
      setTimeout(() => {
        setAssignedAdmin({ name: "DoJ Support Officer", id: "admin_1" });
        setMessages(prev => [...prev, {
          id: Date.now(),
          role: "admin",
          content: "Hello! I'm a DoJ support officer. How can I assist you today?",
          timestamp: new Date(),
          status: "delivered"
        }]);
      }, 2000);

      // Start polling for messages
      startMessagePolling();
    } catch (error) {
      console.error("Error initializing live chat:", error);
      setConnectionStatus("error");
      toast.error("Failed to connect to live support");
    }
  };

  const startMessagePolling = () => {
    // In production, use WebSocket for real-time updates
    // For now, simulate real-time with polling
    const interval = setInterval(async () => {
      // Check for new admin messages
      try {
        const adminMessages = await base44.entities.AdminMessage.filter({
          user_id: user.id,
          message_type: "text"
        });
        
        // Process new messages (simplified)
        // In production, track message IDs to avoid duplicates
      } catch (error) {
        console.error("Error polling messages:", error);
      }
    }, 3000);

    return () => clearInterval(interval);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMsg = {
      id: Date.now(),
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
      status: "sending"
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage("");

    try {
      // Save message to database
      await base44.entities.AdminMessage.create({
        user_id: user.id,
        admin_id: assignedAdmin?.id || "pending",
        message_type: "text",
        message_content: inputMessage,
        priority: "medium",
        status: "sent"
      });

      // Update message status
      setMessages(prev => prev.map(msg => 
        msg.id === userMsg.id ? { ...msg, status: "delivered" } : msg
      ));

      // Simulate admin typing
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          // Simulate admin response
          const responses = [
            "I understand your concern. Let me help you with that.",
            "Could you please provide more details?",
            "I'm checking that information for you right now.",
            "That's a great question. Here's what I can tell you..."
          ];
          const randomResponse = responses[Math.floor(Math.random() * responses.length)];
          
          setMessages(prev => [...prev, {
            id: Date.now(),
            role: "admin",
            content: randomResponse,
            timestamp: new Date(),
            status: "delivered"
          }]);
        }, 2000);
      }, 1000);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
      
      setMessages(prev => prev.map(msg => 
        msg.id === userMsg.id ? { ...msg, status: "failed" } : msg
      ));
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-600 to-pink-700 text-white p-4">
        <div className="flex items-center justify-between mb-2">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-pink-600">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to AI
          </Button>
          <Badge className="bg-green-500">
            {connectionStatus === "connected" ? "● Live" : "Connecting..."}
          </Badge>
        </div>
        
        {assignedAdmin && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-pink-600">
                {assignedAdmin.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="font-semibold text-sm">{assignedAdmin.name}</p>
              <p className="text-xs text-pink-100">Support Officer</p>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'system' ? (
              <div className="w-full flex justify-center">
                <div className="bg-blue-100 text-blue-900 px-4 py-2 rounded-full text-sm">
                  {message.content}
                </div>
              </div>
            ) : (
              <div className={`max-w-[75%] ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`rounded-2xl px-4 py-2.5 ${
                    message.role === 'user'
                      ? 'bg-pink-600 text-white'
                      : 'bg-white border border-slate-200'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className={`text-xs ${
                      message.role === 'user' ? 'text-pink-200' : 'text-slate-500'
                    }`}>
                      {format(message.timestamp, "p")}
                    </p>
                    {message.role === 'user' && (
                      <span className="text-pink-200">
                        {message.status === "delivered" ? (
                          <CheckCheck className="w-3 h-3" />
                        ) : message.status === "sending" ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3 h-3" />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-slate-500">
            <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
            <span className="text-xs">Officer is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t">
        <div className="flex gap-2">
          <Button variant="outline" size="icon">
            <Paperclip className="w-4 h-4" />
          </Button>
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type your message..."
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim()}
            className="bg-pink-600 hover:bg-pink-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Connected to live support • Response time: ~2 min
        </p>
      </div>
    </div>
  );
}