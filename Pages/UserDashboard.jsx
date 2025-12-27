
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { User, FileText, Video, MessageSquare, Settings, Bell, Plus, ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import TrackedCasesList from "../components/dashboard/TrackedCasesList";
import ConsultationsList from "../components/dashboard/ConsultationsList";
import ChatHistoryList from "../components/dashboard/ChatHistoryList";
import UserSettings from "../components/dashboard/UserSettings";
import VideoConsultationWorkflow from "../components/VideoConsultationWorkflow";

export default function UserDashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("cases");
  const [showConsultationModal, setShowConsultationModal] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      // Redirect to login if not authenticated
      base44.auth.redirectToLogin(window.location.pathname);
    }
  };

  const { data: trackedCases = [], isLoading: loadingCases } = useQuery({
    queryKey: ['trackedCases', currentUser?.id],
    queryFn: () => base44.entities.TrackedCase.filter({ user_id: currentUser.id }, '-created_date'),
    enabled: !!currentUser,
    initialData: []
  });

  const { data: consultations = [], isLoading: loadingConsultations } = useQuery({
    queryKey: ['consultations', currentUser?.id],
    queryFn: () => base44.entities.VideoConsultation.filter({ user_id: currentUser.id }, '-created_date'),
    enabled: !!currentUser,
    initialData: []
  });

  const { data: chatHistory = [], isLoading: loadingChats } = useQuery({
    queryKey: ['chatHistory', currentUser?.id],
    queryFn: () => base44.entities.ChatHistory.filter({ user_id: currentUser.id }, '-created_date', 10),
    enabled: !!currentUser,
    initialData: []
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-32 w-96" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-900 to-slate-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-amber-400 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-blue-900" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Welcome, {currentUser.full_name}</h1>
                <p className="text-blue-200">{currentUser.email}</p>
              </div>
            </div>
            <Button
              onClick={() => base44.auth.logout()}
              variant="outline"
              className="bg-transparent border-white text-white hover:bg-white hover:text-blue-900"
            >
              Logout
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="container mx-auto px-4 -mt-8 relative z-10 mb-8">
        <div className="grid md:grid-cols-4 gap-6">
          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Tracked Cases</p>
                  <p className="text-3xl font-bold text-blue-600">{trackedCases.length}</p>
                </div>
                <FileText className="w-10 h-10 text-blue-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Consultations</p>
                  <p className="text-3xl font-bold text-green-600">{consultations.length}</p>
                </div>
                <Video className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Chat Sessions</p>
                  <p className="text-3xl font-bold text-purple-600">{chatHistory.length}</p>
                </div>
                <MessageSquare className="w-10 h-10 text-purple-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Active Alerts</p>
                  <p className="text-3xl font-bold text-amber-600">
                    {trackedCases.filter(c => c.notify_on_update).length}
                  </p>
                </div>
                <Bell className="w-10 h-10 text-amber-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 pb-16">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="cases">
              <FileText className="w-4 h-4 mr-2" />
              My Cases
            </TabsTrigger>
            <TabsTrigger value="consultations">
              <Video className="w-4 h-4 mr-2" />
              Consultations
            </TabsTrigger>
            <TabsTrigger value="chats">
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat History
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cases">
            <TrackedCasesList 
              cases={trackedCases} 
              isLoading={loadingCases}
              userId={currentUser?.id}
            />
          </TabsContent>

          <TabsContent value="consultations">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Video Consultations</h2>
                <Button
                  onClick={() => setShowConsultationModal(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Book Consultation
                </Button>
              </div>
              <ConsultationsList 
                consultations={consultations}
                isLoading={loadingConsultations}
              />
            </div>
          </TabsContent>

          <TabsContent value="chats">
            <ChatHistoryList 
              chats={chatHistory}
              isLoading={loadingChats}
            />
          </TabsContent>

          <TabsContent value="settings">
            <UserSettings user={currentUser} />
          </TabsContent>
        </Tabs>
      </section>

      {/* Video Consultation Workflow Modal */}
      {currentUser && (
        <VideoConsultationWorkflow
          open={showConsultationModal}
          onClose={() => setShowConsultationModal(false)}
          user={currentUser}
        />
      )}
    </div>
  );
}
