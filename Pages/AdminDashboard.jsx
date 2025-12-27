import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, MessageSquare, Video, FileText, TrendingUp, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function AdminDashboard() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await base44.auth.me();
      if (user.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setCurrentUser(user);
    } catch (error) {
      base44.auth.redirectToLogin(window.location.pathname);
    }
  };

  const { data: allUsers = [] } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.entities.User.list(),
    enabled: currentUser?.role === 'admin',
    initialData: []
  });

  const { data: consultations = [] } = useQuery({
    queryKey: ['allConsultations'],
    queryFn: () => base44.entities.VideoConsultation.list('-created_date'),
    enabled: currentUser?.role === 'admin',
    initialData: []
  });

  const { data: trackedCases = [] } = useQuery({
    queryKey: ['allTrackedCases'],
    queryFn: () => base44.entities.TrackedCase.list('-created_date'),
    enabled: currentUser?.role === 'admin',
    initialData: []
  });

  const { data: chatHistory = [] } = useQuery({
    queryKey: ['allChatHistory'],
    queryFn: () => base44.entities.ChatHistory.list('-created_date', 100),
    enabled: currentUser?.role === 'admin',
    initialData: []
  });

  const { data: apiLogs = [] } = useQuery({
    queryKey: ['apiLogs'],
    queryFn: () => base44.entities.APILog.list('-created_date', 100),
    enabled: currentUser?.role === 'admin',
    initialData: []
  });

  // Calculate statistics
  const consultationStats = {
    pending: consultations.filter(c => c.status === 'pending').length,
    scheduled: consultations.filter(c => c.status === 'scheduled').length,
    completed: consultations.filter(c => c.status === 'completed').length,
    cancelled: consultations.filter(c => c.status === 'cancelled').length
  };

  const consultationChartData = [
    { name: 'Pending', value: consultationStats.pending, color: '#f59e0b' },
    { name: 'Scheduled', value: consultationStats.scheduled, color: '#3b82f6' },
    { name: 'Completed', value: consultationStats.completed, color: '#10b981' },
    { name: 'Cancelled', value: consultationStats.cancelled, color: '#ef4444' }
  ];

  const chatLanguageData = chatHistory.reduce((acc, chat) => {
    const lang = chat.language || 'english';
    acc[lang] = (acc[lang] || 0) + 1;
    return acc;
  }, {});

  const languageChartData = Object.entries(chatLanguageData).map(([lang, count]) => ({
    name: lang,
    value: count
  }));

  const apiSuccessRate = apiLogs.length > 0
    ? ((apiLogs.filter(log => log.status === 'success').length / apiLogs.length) * 100).toFixed(1)
    : 0;

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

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
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-blue-200">Department of Justice - Analytics & Management</p>
            </div>
            <Badge variant="outline" className="bg-amber-500 text-amber-900 border-amber-600">
              Administrator
            </Badge>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="container mx-auto px-4 -mt-8 relative z-10 mb-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Total Users</p>
                  <p className="text-3xl font-bold text-blue-600">{allUsers.length}</p>
                </div>
                <Users className="w-10 h-10 text-blue-600 opacity-20" />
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
                  <p className="text-sm text-slate-600 mb-1">Tracked Cases</p>
                  <p className="text-3xl font-bold text-amber-600">{trackedCases.length}</p>
                </div>
                <FileText className="w-10 h-10 text-amber-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">API Success</p>
                  <p className="text-3xl font-bold text-green-600">{apiSuccessRate}%</p>
                </div>
                <TrendingUp className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Detailed Analytics */}
      <section className="container mx-auto px-4 pb-16">
        <Tabs defaultValue="consultations">
          <TabsList className="grid w-full max-w-3xl mx-auto grid-cols-4 mb-8">
            <TabsTrigger value="consultations">Consultations</TabsTrigger>
            <TabsTrigger value="chatbot">Chatbot Usage</TabsTrigger>
            <TabsTrigger value="cases">Cases</TabsTrigger>
            <TabsTrigger value="api">API Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="consultations">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Consultation Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={consultationChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {consultationChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Consultation Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {consultations.slice(0, 10).map((consultation) => (
                      <div key={consultation.id} className="p-3 bg-slate-50 rounded-lg">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-medium text-sm">{consultation.user_name}</p>
                          <Badge className={
                            consultation.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            consultation.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            consultation.status === 'completed' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {consultation.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600">{consultation.consultation_type.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {format(new Date(consultation.created_date), "PPp")}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="chatbot">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Language Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={languageChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Chat Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-700 mb-1">Total Conversations</p>
                      <p className="text-2xl font-bold text-purple-900">{chatHistory.length}</p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-700 mb-1">Avg Messages</p>
                      <p className="text-2xl font-bold text-blue-900">
                        {chatHistory.length > 0 
                          ? (chatHistory.reduce((sum, chat) => sum + (chat.message_count || 0), 0) / chatHistory.length).toFixed(1)
                          : 0
                        }
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                    <h4 className="font-semibold text-slate-900 mb-2">Most Active Users</h4>
                    <div className="space-y-2">
                      {Object.entries(
                        chatHistory.reduce((acc, chat) => {
                          if (chat.user_id) {
                            acc[chat.user_id] = (acc[chat.user_id] || 0) + 1;
                          }
                          return acc;
                        }, {})
                      )
                        .sort(([, a], [, b]) => b - a)
                        .slice(0, 5)
                        .map(([userId, count]) => (
                          <div key={userId} className="flex justify-between text-sm">
                            <span className="text-slate-700">User {userId.slice(0, 8)}...</span>
                            <Badge variant="secondary">{count} chats</Badge>
                          </div>
                        ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="cases">
            <Card>
              <CardHeader>
                <CardTitle>Case Tracking Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                    <p className="text-sm text-blue-700 mb-2">Total Tracked Cases</p>
                    <p className="text-3xl font-bold text-blue-900">{trackedCases.length}</p>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl">
                    <p className="text-sm text-amber-700 mb-2">Active Notifications</p>
                    <p className="text-3xl font-bold text-amber-900">
                      {trackedCases.filter(c => c.notify_on_update).length}
                    </p>
                  </div>
                  <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                    <p className="text-sm text-green-700 mb-2">Unique Users</p>
                    <p className="text-3xl font-bold text-green-900">
                      {new Set(trackedCases.map(c => c.user_id)).size}
                    </p>
                  </div>
                </div>

                <h4 className="font-semibold mb-3">Case Type Distribution</h4>
                <div className="space-y-2">
                  {['civil', 'criminal', 'family', 'writ', 'other'].map(type => {
                    const count = trackedCases.filter(c => c.case_type === type).length;
                    const percentage = trackedCases.length > 0 
                      ? ((count / trackedCases.length) * 100).toFixed(1)
                      : 0;
                    return (
                      <div key={type} className="flex items-center gap-3">
                        <div className="w-32 text-sm text-slate-700 capitalize">{type}</div>
                        <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="w-20 text-sm text-slate-600 text-right">{count} ({percentage}%)</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="api">
            <Card>
              <CardHeader>
                <CardTitle>API Performance & Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-700 mb-1">Success Rate</p>
                    <p className="text-2xl font-bold text-green-900">{apiSuccessRate}%</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700 mb-1">Total Calls</p>
                    <p className="text-2xl font-bold text-blue-900">{apiLogs.length}</p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-700 mb-1">Errors</p>
                    <p className="text-2xl font-bold text-red-900">
                      {apiLogs.filter(log => log.status === 'error').length}
                    </p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <p className="text-sm text-amber-700 mb-1">Avg Response</p>
                    <p className="text-2xl font-bold text-amber-900">
                      {apiLogs.length > 0 
                        ? (apiLogs.reduce((sum, log) => sum + (log.response_time || 0), 0) / apiLogs.length).toFixed(0)
                        : 0
                      }ms
                    </p>
                  </div>
                </div>

                <h4 className="font-semibold mb-3">Recent API Activity</h4>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {apiLogs.slice(0, 20).map((log, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-sm">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="uppercase">{log.api_name}</Badge>
                        <span className="text-slate-600">{log.request_type}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500">{log.response_time}ms</span>
                        <Badge className={
                          log.status === 'success' ? 'bg-green-100 text-green-800' :
                          log.status === 'error' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }>
                          {log.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}