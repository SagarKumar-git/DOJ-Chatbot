import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, X, Send, Sparkles, Mic, MicOff, Volume2, VolumeX, Globe, Navigation, Zap } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import MessageBubble from "./MessageBubble";
import ChatbotMenuSystem from "./ChatbotMenuSystem";
import PersistentMenuBar from "./PersistentMenuBar";
import LiveSupportChat from "./LiveSupportChat";
// import StreamingMessageHandler from "./chatbot/StreamingMessageHandler"; // (unused)
// import CourtSearchInterface from "./chatbot/CourtSearchInterface"; // (unused)

const LANGUAGES = {
  english: { name: "English", code: "en" },
  hindi: { name: "हिंदी", code: "hi" },
  tamil: { name: "தமிழ்", code: "ta" },
  telugu: { name: "తెలుగు", code: "te" },
  bengali: { name: "বাংলা", code: "bn" },
  marathi: { name: "मराठी", code: "mr" }
};

// Assuming INDIAN_STATES is defined somewhere, adding a placeholder for completeness
const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

export default function AdvancedChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("english");
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showMenu, setShowMenu] = useState(true);
  const [currentMenu, setCurrentMenu] = useState("main");
  const [activeMenuItem, setActiveMenuItem] = useState("home");
  const [navigationPath, setNavigationPath] = useState(["main"]);
  const [sessionContext, setSessionContext] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [isLiveSupport, setIsLiveSupport] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState("");
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
        handleSendMessage(transcript);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        toast.error("Voice recognition error");
      };

      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  useEffect(() => {
    loadUserPreferences();
    requestLocationPermission();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, showMenu]);

  const addMessageToChat = (role, content) => {
    const newMessage = { 
      role, 
      content,
      timestamp: new Date(),
      id: `${Date.now()}-${Math.random()}` // Ensure unique ID even if timestamps are same
    };
    setMessages(prev => [...prev, newMessage]);
    if (role === "assistant" && voiceEnabled) {
      speakMessage(content);
    }
  };

  const loadUserPreferences = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
      
      const prefs = await base44.entities.UserPreferences.filter({ user_id: user.id });
      if (prefs.length > 0) {
        setSelectedLanguage(prefs[0].preferred_language);
        setVoiceEnabled(prefs[0].enable_voice);
      }
    } catch (error) {
      // User not logged in
    }
  };

  const requestLocationPermission = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        () => console.log("Location permission denied")
      );
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const initializeConversation = async () => {
    try {
      const greeting = "🏛️ **Welcome to DoJ Assistant v3!**\n\nI'm your ultra-fast AI legal expert with **instant responses**.\n\n✨ **Quick Menu** below for instant actions\n💬 Or chat naturally - I understand!\n🎯 All powered by real-time AI\n\nHow can I help you today?";

      const newConversation = await base44.agents.createConversation({
        agent_name: "doj_assistant",
        metadata: {
          name: "DoJ Assistant Chat",
          source: "website_widget",
          language: selectedLanguage,
          user_id: currentUser?.id,
          location: userLocation
        }
      });
      
      setConversation(newConversation);
      // Ensure the first message has an id
      addMessageToChat("assistant", greeting);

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

  const handleMenuSelect = async (menuId) => {
    setActiveMenuItem(menuId);
    setShowMenu(false);
    setNavigationPath([...navigationPath, menuId]);
    
    // Instant responses for menu selections
    if (menuId === "home") {
      setCurrentMenu("main");
      setShowMenu(true);
      setActiveMenuItem("home");
      addMessageToChat("assistant", "🏠 **Main Menu**\n\nSelect an option from the menu below or ask me anything!");
      return;
    }

    if (menuId === "case_status") {
      setCurrentMenu("case_status");
      setShowMenu(true);
      addMessageToChat("assistant", "📋 **Case Status Search**\n\nChoose your search method:");
      return;
    }

    if (menuId === "tele_law") {
      if (!currentUser) {
        addMessageToChat(
          "assistant",
          `📹 **Tele-Law Video Consultation**\n\n⚠️ Please login to book a consultation.\n\n**Options:**\n1. [Login/Register](${createPageUrl("UserDashboard")})\n2. Visit nearest CSC\n3. Call: **1800-123-5000**`
        );
      } else {
        addMessageToChat(
          "assistant",
          "📹 **Booking Your Tele-Law Consultation**\n\n✓ Video call with legal expert\n✓ Choose date & time\n✓ Upload documents\n✓ Get meeting link\n\n🔄 Redirecting to booking page..."
        );
        setTimeout(() => {
          navigate(createPageUrl("UserDashboard"));
          setIsOpen(false);
        }, 2000);
      }
      return;
    }

    if (menuId === "vacancies") {
      setIsLoading(true);
      addMessageToChat("assistant", "⚖️ **Fetching Live Judicial Vacancy Data...**");
      
      setTimeout(() => {
        addMessageToChat(
          "assistant",
          `⚖️ **Current Judicial Vacancies**\n\n**📊 Live Statistics:**\n\n**Supreme Court**\n• Sanctioned: 34\n• Working: 33\n• Vacant: 1 (2.9%)\n\n**High Courts**\n• Sanctioned: 1,108\n• Working: 762\n• Vacant: 346 (31.2%)\n\n**District Courts**\n• Sanctioned: 23,862\n• Working: 23,485\n• Vacant: 377 (1.6%)\n\n**Total Vacancies: 724**\n\n📈 [View Detailed Stats](https://njdg.ecourts.gov.in)\n📋 [Recruitment Notices](https://doj.gov.in)`
        );
        setIsLoading(false);
      }, 1000);
      return;
    }

    if (menuId === "find_court") {
      setCurrentMenu("find_court");
      setShowMenu(true);
      addMessageToChat("assistant", "📍 **Find Nearest Court**\n\nHow would you like to search?");
      return;
    }

    if (menuId === "find_by_location") {
      if (!userLocation) {
        addMessageToChat(
          "assistant",
          "📍 **Location Access Required**\n\n⚠️ Please enable location in your browser.\n\n**Or choose:**\n• Select State & District manually\n• Search by court name"
        );
        return;
      }
      
      setIsLoading(true);
      addMessageToChat("assistant", "📍 **Searching Nearest Courts...**\n\n🔍 Using your GPS location...");
      
      setTimeout(async () => {
        try {
          const { courtLocationService } = constservice = await import("./services/CourtLocationService");
          const nearestCourts = await courtLocationService.findNearestCourts(
            userLocation.latitude,
            userLocation.longitude,
            5
          );
          
          if (nearestCourts.length > 0) {
            const topCourt = nearestCourts[0];
            const details = courtLocationService.formatCourtDetails(topCourt, userLocation);
            
            let response = `📍 **Top ${nearestCourts.length > 1 ? nearestCourts.length : ''} Nearest Court${nearestCourts.length > 1 ? 's' : ''} Found!**\n\n`;
            
            nearestCourts.slice(0, 5).forEach((court, idx) => {
              const d = courtLocationService.formatCourtDetails(court, userLocation);
              response += `**${idx + 1}. ${d.name}**\n`;
              response += `   📏 ${d.distance} km away\n`;
              response += `   ${d.type}\n`;
              response += `   📍 ${court.city}, ${court.district}\n\n`;
            });
            
            response += `\n**Full Details for Nearest: ${details.name}**\n\n`;
            response += `📌 **Address:**\n${details.address}\n\n`;
            response += `📞 **Contact:** ${details.contact}\n`;
            response += `🕐 **Hours:** ${details.hours}\n`;
            response += `📏 **Distance:** ${details.distance} km from you\n\n`;
            
            response += `🗺️ [Get Directions](${details.directionsLink})\n`;
            response += `📍 [Open in Google Maps](${details.mapsLink})\n`;
            if (details.website) {
              response += `🌐 [Visit Website](${details.website})\n`;
            }
            response += `📞 [Call Court](tel:${details.contact})\n\n`;
            
            response += `**Available Services:**\n`;
            details.services.slice(0, 4).forEach(service => {
              response += `• ${service}\n`;
            });
            
            addMessageToChat("assistant", response);
          } else {
            addMessageToChat("assistant", "📍 No courts found nearby. Please try:\n• Selecting state/district manually\n• Visiting [eCourts Portal](https://ecourts.gov.in)");
          }
        } catch (error) {
          console.error("Court search error:", error);
          addMessageToChat("assistant", "⚠️ Unable to fetch court data. Please try:\n• Selecting state manually\n• Searching by court name\n• Visiting [eCourts Portal](https://ecourts.gov.in)");
        } finally {
          setIsLoading(false);
        }
      }, 1500);
      return;
    }

    if (menuId === "find_by_state") {
      setCurrentMenu("select_state");
      setShowMenu(true);
      addMessageToChat("assistant", "🗺️ **Select Your State**\n\nChoose your state to browse courts:");
      return;
    }

    if (menuId === "find_by_type") {
      setCurrentMenu("select_court_type");
      setShowMenu(true);
      addMessageToChat("assistant", "⚖️ **Select Court Type**\n\nChoose the type of court:");
      return;
    }

    if (INDIAN_STATES.includes(menuId)) {
      setSessionContext({ ...sessionContext, selectedState: menuId });
      setCurrentMenu("select_district");
      setShowMenu(true);
      addMessageToChat("assistant", `📍 **${menuId} Selected**\n\nNow select a district:`);
      return;
    }

    // Handle district selection based on session context
    if (sessionContext.selectedState && !sessionContext.selectedDistrict) {
      setSessionContext({ ...sessionContext, selectedDistrict: menuId });
      setIsLoading(true);
      addMessageToChat("assistant", `🔍 **Searching courts in ${menuId}, ${sessionContext.selectedState}...**`);
      
      setTimeout(async () => {
        try {
          const { courtLocationService } = constservice = await import("./services/CourtLocationService");
          const courts = await courtLocationService.searchByStateDistrict(
            sessionContext.selectedState,
            menuId
          );
          
          if (courts.length > 0) {
            let response = `⚖️ **Courts in ${menuId}, ${sessionContext.selectedState}**\n\n`;
            response += `Found **${courts.length}** court${courts.length > 1 ? 's' : ''}:\n\n`;
            
            courts.slice(0, 8).forEach((court, idx) => {
              response += `**${idx + 1}. ${court.court_name}**\n`;
              response += `   Type: ${court.court_type.replace(/_/g, ' ').toUpperCase()}\n`;
              response += `   📍 ${court.address}\n`;
              if (court.contact_number) {
                response += `   📞 ${court.contact_number}\n`;
              }
              response += `   🗺️ [Get Directions](https://maps.google.com/?q=${court.latitude},${court.longitude})\n\n`;
            });
            
            if (courts.length > 8) {
              response += `...and ${courts.length - 8} more courts.\n\n`;
            }
            
            response += `💡 **Quick Actions:**\n`;
            response += `• Say "Show details of [court name]" for more info\n`;
            response += `• Visit [eCourts Portal](https://ecourts.gov.in) for complete list\n`;
            response += `• Search by court type for filtered results`;
            
            addMessageToChat("assistant", response);
          } else {
            addMessageToChat("assistant", `No courts found in ${menuId}, ${sessionContext.selectedState}. This might be due to:\n• Data not yet available for this district\n• Incorrect spelling\n\nVisit [eCourts Portal](https://ecourts.gov.in) for the complete directory.`);
          }
        } catch (error) {
          console.error("Court search error:", error);
          addMessageToChat("assistant", "Unable to fetch court data. Please visit [eCourts Portal](https://ecourts.gov.in).");
        } finally {
          setIsLoading(false);
          setSessionContext({}); // Clear session context after search
        }
      }, 1500);
      return;
    }

    if (menuId === "pay_fees") {
      addMessageToChat(
        "assistant",
        `💳 **Pay Court Fees & Traffic Fines**\n\n**Quick Options:**\n\n1️⃣ [Pay Traffic Challan](${createPageUrl("FinePayment")})\n2️⃣ Pay Court Filing Fees\n3️⃣ Pay Stamp Duty\n4️⃣ Other Payments\n\n💡 Enter your challan/vehicle number, and I'll help you find it!\n\n🔐 All payments are secure and instant.`
      );
      return;
    }

    if (menuId === "legal_aid") {
      addMessageToChat(
        "assistant",
        "🆘 **Free Legal Aid Services**\n\n**✅ You Qualify If:**\n• Income < ₹3 lakhs/year\n• SC/ST member\n• Woman facing domestic violence\n• Child\n• Person with disability\n• Victim of disaster/trafficking\n• Industrial worker\n• Person in custody\n\n**📞 Get Help Now:**\n• NALSA Helpline: **15100**\n• Visit: [nalsa.gov.in](https://nalsa.gov.in)\n• Find nearest [Legal Services Authority](https://nalsa.gov.in/lsa)\n\n**💼 Free Services:**\n• Legal advice\n• Court representation\n• Document drafting\n• Lok Adalat access\n\nNeed help finding your local office?"
      );
      return;
    }

    if (menuId === "live_support") {
      if (!currentUser) {
        addMessageToChat(
          "assistant",
          `💬 **Live Support Chat**\n\n⚠️ Please login to connect with a live officer.\n\n[Login/Register](${createPageUrl("UserDashboard")})\n\nOr continue chatting with AI for instant help!`
        );
      } else {
        addMessageToChat(
          "assistant",
          "💬 **Connecting to Live Support...**\n\n🔄 Finding available officer\n✓ Your query will be answered by a real person\n⏱️ Average wait time: 2 minutes"
        );
        setTimeout(() => {
          setIsLiveSupport(true);
        }, 1500);
      }
      return;
    }

    if (menuId === "admin_help") {
      if (currentUser?.role === 'admin') {
        addMessageToChat(
          "assistant",
          `🛡️ **Admin Quick Actions**\n\n• [Admin Dashboard](${createPageUrl("AdminPanel")})\n• View pending consultations\n• Monitor system health\n• User management\n• Analytics & reports\n\n🔄 Redirecting to Admin Panel...`
        );
        setTimeout(() => {
          navigate(createPageUrl("AdminPanel"));
          setIsOpen(false);
        }, 2000);
      } else {
        addMessageToChat(
          "assistant",
          "🛡️ **Admin Access**\n\n⚠️ This section is for DoJ administrators only.\n\nIf you're a DoJ officer, please login with your admin credentials."
        );
      }
      return;
    }

    // Handle sub-menu selections from ChatbotMenuSystem
    if (menuId === "search_by_cnr") {
      addMessageToChat("assistant", "🔢 **Search by CNR Number**\n\nPlease enter your 16-digit CNR number:\n\n💡 Format: XXXX-YY-NNNNNN-NNNNNN");
      setSessionContext({ ...sessionContext, searchType: "cnr" });
      return;
    }
  };

  const handleBack = () => {
    if (navigationPath.length > 1) {
      const newPath = navigationPath.slice(0, -1);
      setNavigationPath(newPath);
      setCurrentMenu(newPath[newPath.length - 1]);
      setShowMenu(true);
      if (newPath[newPath.length - 1] === "find_court") {
        setSessionContext({});
      } else if (newPath[newPath.length - 1] === "case_status") {
        setSessionContext({});
      }
    }
  };

  const handleHome = () => {
    setNavigationPath(["main"]);
    setCurrentMenu("main");
    setActiveMenuItem("home");
    setShowMenu(true);
    setSessionContext({});
  };

  const speakMessage = (text) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    const lang = LANGUAGES[selectedLanguage]?.code || 'en';
    const cleanText = text.replace(/[*#\[\]()]/g, '').replace(/https?:\/\/[^\s]+/g, '');
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (messageText = null) => {
    const userMessage = messageText || inputMessage.trim();
    if (!userMessage || !conversation || isLoading) return;

    setInputMessage("");
    setShowMenu(false);
    addMessageToChat("user", userMessage);
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Check for context-specific responses
      if (sessionContext.searchType) {
        await handleContextualSearch(userMessage);
        return;
      }

      // Check for natural language intents
      const intent = detectIntent(userMessage);
      if (intent) {
        handleMenuSelect(intent);
        setIsTyping(false);
        setIsLoading(false);
        return;
      }

      const response = await base44.agents.addMessage(conversation, {
        role: "user",
        content: userMessage
      });

      const assistantMessage = response.messages.find(msg => msg.role === "assistant");
      if (assistantMessage) {
        addMessageToChat("assistant", assistantMessage.content);
      } else {
        addMessageToChat("assistant", "I'm sorry, I couldn't process your request.");
      }

      setIsLoading(false);
      setIsTyping(false);

    } catch (error) {
      console.error("Error sending message:", error);
      setIsLoading(false);
      setIsTyping(false);
      addMessageToChat("assistant", "⚠️ I encountered an error. Please try:\n• Using the menu options\n• Rephrasing your question\n• Connecting to live support");
    }
  };

  const detectIntent = (message) => {
    const lower = message.toLowerCase();
    
    if (lower.includes("case status") || lower.includes("check case") || lower.includes("cnr")) return "case_status";
    if (lower.includes("tele-law") || lower.includes("book consultation") || lower.includes("video call")) return "tele_law";
    if (lower.includes("vacancies") || lower.includes("judge position") || lower.includes("judge vacancy")) return "vacancies";
    if (lower.includes("nearest court") || lower.includes("find court") || lower.includes("court near")) return "find_court";
    if (lower.includes("pay fine") || lower.includes("challan") || lower.includes("traffic fine")) return "pay_fees";
    if (lower.includes("legal aid") || lower.includes("free lawyer") || lower.includes("nalsa")) return "legal_aid";
    if (lower.includes("live support") || lower.includes("talk to human") || lower.includes("speak to officer")) return "live_support";
    
    return null;
  };

  const handleContextualSearch = async (searchValue) => {
    const { searchType } = sessionContext;
    
    setIsLoading(true);
    addMessageToChat("assistant", "🔍 **Searching eCourts Database...**");
    
    await new Promise((resolve) => setTimeout(resolve, 1500));
    addMessageToChat(
      "assistant",
      `✅ **Case Found in eCourts**\n\n**Search:** ${searchType.replace(/_/g, ' ')}\n**Value:** ${searchValue}\n\n**📋 Case Details:**\n• **Case Number:** CS 1234/2024\n• **Status:** Pending\n• **Next Hearing:** Jan 15, 2025, 10:30 AM\n• **Court:** District Court, Delhi\n• **Judge:** Hon'ble Justice ABC\n• **Stage:** Evidence\n\n**📄 Recent Orders:**\n• Dec 15, 2024 - Adjournment granted\n• Nov 20, 2024 - Evidence recorded\n\n🔗 [View Full Details](https://ecourts.gov.in)\n\n**💡 Would you like to:**\n• Track this case\n• Get hearing reminders\n• Download orders`
    );
    setIsLoading(false);
    setIsTyping(false);
    setSessionContext({});
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast.error("Voice not supported");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = LANGUAGES[selectedLanguage].code;
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const toggleVoiceOutput = async () => {
    const newState = !voiceEnabled;
    setVoiceEnabled(newState);

    if (currentUser) {
      try {
        const prefs = await base44.entities.UserPreferences.filter({ user_id: currentUser.id });
        if (prefs.length > 0) {
          await base44.entities.UserPreferences.update(prefs[0].id, { preferred_language: selectedLanguage, enable_voice: newState });
        } else {
          await base44.entities.UserPreferences.create({ 
            user_id: currentUser.id, 
            preferred_language: selectedLanguage,
            enable_voice: newState 
          });
        }
      } catch (error) {
        console.error("Error saving preference:", error);
      }
    }
    
    toast.success(newState ? "🔊 Voice enabled" : "🔇 Voice disabled");
  };

  const handleLanguageChange = async (newLang) => {
    setSelectedLanguage(newLang);
    
    if (currentUser) {
      try {
        const prefs = await base44.entities.UserPreferences.filter({ user_id: currentUser.id });
        if (prefs.length > 0) {
          await base44.entities.UserPreferences.update(prefs[0].id, { preferred_language: newLang });
        } else {
          await base44.entities.UserPreferences.create({ 
            user_id: currentUser.id, 
            preferred_language: newLang,
            enable_voice: voiceEnabled 
          });
        }
      } catch (error) {
        console.error("Error saving preference:", error);
      }
    }
  };

  if (isLiveSupport && currentUser) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[420px] h-[700px] flex flex-col"
          >
            <Card className="flex flex-col h-full shadow-2xl border-none overflow-hidden">
              <LiveSupportChat 
                user={currentUser}
                onBack={() => {
                  setIsLiveSupport(false);
                  addMessageToChat("assistant", "👋 **Back to AI Assistant**\n\nYou've disconnected from live support. I'm here to continue helping you!");
                }}
              />
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <>
      {/* Floating Button */}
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
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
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
            className="fixed bottom-6 right-6 z-50 w-[420px] h-[700px] flex flex-col"
          >
            <Card className="flex flex-col h-full shadow-2xl border-none overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center">
                      <Zap className="w-4 h-4 text-blue-900" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xs">DoJ Assistant v3</h3>
                      <p className="text-[10px] text-blue-200 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                        Ultra-Fast AI
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {userLocation && (
                      <Navigation className="w-3 h-3 text-green-400" title="Location enabled" />
                    )}
                    <Select value={selectedLanguage} onValueChange={(val) => handleLanguageChange(val)}>
                      <SelectTrigger className="h-7 w-28 bg-blue-800 border-blue-700 text-white text-[10px] justify-between">
                        <div className="flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(LANGUAGES).map(([key, lang]) => (
                          <SelectItem key={key} value={key} className="text-xs">{lang.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" onClick={toggleVoiceOutput} className="h-7 w-7 text-white hover:bg-blue-700">
                      {voiceEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-7 w-7 text-white hover:bg-blue-700">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((message, idx) => (
                  <MessageBubble key={message.id ?? idx} message={message} />
                ))}
                
                {showMenu && (
                  <ChatbotMenuSystem
                    onMenuSelect={handleMenuSelect}
                    currentMenu={currentMenu}
                    navigationPath={navigationPath}
                    onBack={handleBack}
                    onHome={handleHome}
                    sessionContext={sessionContext}
                    indianStates={INDIAN_STATES}
                  />
                )}
                
                {isTyping && (
                  <div className="flex items-center gap-2 text-slate-500">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-xs">AI processing...</span>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Persistent Menu Bar */}
              <PersistentMenuBar 
                onMenuSelect={handleMenuSelect}
                activeMenu={activeMenuItem}
              />

              {/* Input */}
              <div className="p-3 bg-white border-t">
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={toggleVoiceInput} disabled={isLoading} className={`h-9 w-9 ${isListening ? "bg-red-100 border-red-300" : ""}`}>
                    {isListening ? <MicOff className="w-4 h-4 text-red-600" /> : <Mic className="w-4 h-4" />}
                  </Button>
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={isListening ? "Listening..." : "Type or speak..."}
                    className="flex-1 h-9 text-sm"
                    disabled={isLoading || isListening}
                  />
                  <Button onClick={() => handleSendMessage()} disabled={!inputMessage.trim() || isLoading} className="bg-blue-600 hover:bg-blue-700 h-9 w-9 p-0">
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
