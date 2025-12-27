import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, X, Send, Loader2, Sparkles, Mic, MicOff, Volume2, VolumeX, Globe, Save } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import MessageBubble from "./chatbot/MessageBubble";

const LANGUAGES = {
  english: { name: "English", code: "en" },
  hindi: { name: "हिंदी", code: "hi" },
  tamil: { name: "தமிழ்", code: "ta" },
  telugu: { name: "తెలుగు", code: "te" },
  bengali: { name: "বাংলা", code: "bn" },
  marathi: { name: "मराठी", code: "mr" }
};

export default function EnhancedChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("english");
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        toast.error("Voice recognition error. Please try again.");
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  useEffect(() => {
    loadUserPreferences();
  }, []);

  const loadUserPreferences = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
      
      // Load user preferences
      const prefs = await base44.entities.UserPreferences.filter({ user_id: user.id });
      if (prefs.length > 0) {
        setSelectedLanguage(prefs[0].preferred_language);
        setVoiceEnabled(prefs[0].enable_voice);
      }
    } catch (error) {
      // User not logged in or preferences not found
      console.log("User not logged in or no preferences found");
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const translateMessage = async (text, targetLang) => {
    if (targetLang === "english") return text;
    
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Translate the following text to ${LANGUAGES[targetLang].name}. Only return the translation, nothing else:\n\n${text}`,
        response_json_schema: {
          type: "object",
          properties: {
            translation: { type: "string" }
          }
        }
      });
      return result.translation || text;
    } catch (error) {
      console.error("Translation error:", error);
      return text;
    }
  };

  const speakMessage = (text) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANGUAGES[selectedLanguage].code;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const initializeConversation = async () => {
    try {
      const greeting = await translateMessage(
        "🏛️ Namaste! I'm the DoJ Assistant. I can help you with case status, eFiling, legal aid, and more. How may I assist you?",
        selectedLanguage
      );

      const newConversation = await base44.agents.createConversation({
        agent_name: "doj_assistant",
        metadata: {
          name: "DoJ Assistant Chat",
          source: "website_widget",
          language: selectedLanguage,
          user_id: currentUser?.id
        }
      });
      
      setConversation(newConversation);
      setMessages([{
        role: "assistant",
        content: greeting
      }]);

      if (voiceEnabled) {
        speakMessage(greeting);
      }

      // Save to chat history if user is logged in
      if (currentUser) {
        await base44.entities.ChatHistory.create({
          user_id: currentUser.id,
          conversation_id: newConversation.id,
          conversation_title: "New Conversation",
          language: selectedLanguage,
          message_count: 1,
          last_message: greeting
        });
      }
    } catch (error) {
      console.error("Error initializing conversation:", error);
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (!conversation) {
      initializeConversation();
    }
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast.error("Voice recognition not supported in this browser");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.lang = LANGUAGES[selectedLanguage].code;
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !conversation || isLoading) return;

    let userMessage = inputMessage.trim();
    setInputMessage("");
    
    // Translate to English if needed for AI processing
    if (selectedLanguage !== "english") {
      const translatedToEnglish = await translateMessage(userMessage, "english");
      
      // Add user message in their language to UI
      setMessages(prev => [...prev, { role: "user", content: userMessage }]);
      setIsLoading(true);

      // Send English version to agent
      try {
        const unsubscribe = base44.agents.subscribeToConversation(conversation.id, async (data) => {
          const lastMessage = data.messages[data.messages.length - 1];
          if (lastMessage.role === "assistant") {
            // Translate response back to user's language
            const translatedResponse = await translateMessage(lastMessage.content, selectedLanguage);
            setMessages(prev => [...prev, { ...lastMessage, content: translatedResponse }]);
            
            if (voiceEnabled) {
              speakMessage(translatedResponse);
            }
          }
        });

        await base44.agents.addMessage(conversation, {
          role: "user",
          content: translatedToEnglish
        });

        setIsLoading(false);
        setTimeout(() => unsubscribe(), 100);
      } catch (error) {
        console.error("Error sending message:", error);
        setIsLoading(false);
      }
    } else {
      // English - no translation needed
      setMessages(prev => [...prev, { role: "user", content: userMessage }]);
      setIsLoading(true);

      try {
        const unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
          setMessages(data.messages);
          const lastMessage = data.messages[data.messages.length - 1];
          if (lastMessage.role === "assistant" && voiceEnabled) {
            speakMessage(lastMessage.content);
          }
        });

        await base44.agents.addMessage(conversation, {
          role: "user",
          content: userMessage
        });

        setIsLoading(false);
        setTimeout(() => unsubscribe(), 100);
      } catch (error) {
        console.error("Error sending message:", error);
        setIsLoading(false);
      }
    }
  };

  const handleLanguageChange = async (newLang) => {
    setSelectedLanguage(newLang);
    
    // Save preference if user is logged in
    if (currentUser) {
      try {
        const prefs = await base44.entities.UserPreferences.filter({ user_id: currentUser.id });
        if (prefs.length > 0) {
          await base44.entities.UserPreferences.update(prefs[0].id, { preferred_language: newLang });
        } else {
          await base44.entities.UserPreferences.create({ 
            user_id: currentUser.id, 
            preferred_language: newLang 
          });
        }
      } catch (error) {
        console.error("Error saving preference:", error);
      }
    }

    // Restart conversation with new language
    setConversation(null);
    setMessages([]);
    initializeConversation();
  };

  const toggleVoiceOutput = async () => {
    const newVoiceState = !voiceEnabled;
    setVoiceEnabled(newVoiceState);

    if (currentUser) {
      try {
        const prefs = await base44.entities.UserPreferences.filter({ user_id: currentUser.id });
        if (prefs.length > 0) {
          await base44.entities.UserPreferences.update(prefs[0].id, { enable_voice: newVoiceState });
        } else {
          await base44.entities.UserPreferences.create({ 
            user_id: currentUser.id, 
            enable_voice: newVoiceState 
          });
        }
      } catch (error) {
        console.error("Error saving preference:", error);
      }
    }

    toast.success(newVoiceState ? "Voice output enabled" : "Voice output disabled");
  };

  const quickQuestions = [
    "Check case status",
    "How to e-file?",
    "Legal aid info",
    "Tele-Law services"
  ];

  return (
    <>
      {/* Floating Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              onClick={handleOpen}
              size="lg"
              className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 shadow-2xl group relative"
            >
              <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20" />
              <MessageCircle className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[400px] h-[650px] flex flex-col"
          >
            <Card className="flex flex-col h-full shadow-2xl border-none overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-blue-900" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">DoJ Assistant</h3>
                      <p className="text-xs text-blue-200">AI-Powered Help</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="text-white hover:bg-blue-700"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Language & Voice Controls */}
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
                      <SelectTrigger className="h-8 bg-blue-800 border-blue-700 text-white text-xs">
                        <Globe className="w-3 h-3 mr-1" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(LANGUAGES).map(([key, lang]) => (
                          <SelectItem key={key} value={key} className="text-xs">
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleVoiceOutput}
                    className="h-8 w-8 text-white hover:bg-blue-700"
                  >
                    {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((message, index) => (
                  <MessageBubble key={index} message={message} />
                ))}
                
                {isLoading && (
                  <div className="flex items-center gap-2 text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Assistant is thinking...</span>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Questions */}
              {messages.length <= 1 && (
                <div className="px-4 pb-3 space-y-2">
                  <p className="text-xs text-slate-600 font-medium">Quick questions:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickQuestions.slice(0, 3).map((question, index) => (
                      <button
                        key={index}
                        onClick={() => setInputMessage(question)}
                        className="text-xs px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="p-4 bg-white border-t">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleVoiceInput}
                    disabled={isLoading}
                    className={isListening ? "bg-red-100 border-red-300" : ""}
                  >
                    {isListening ? <MicOff className="w-4 h-4 text-red-600" /> : <Mic className="w-4 h-4" />}
                  </Button>
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={isListening ? "Listening..." : "Type your question..."}
                    className="flex-1"
                    disabled={isLoading || isListening}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}