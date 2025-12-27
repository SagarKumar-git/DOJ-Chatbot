import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, MessageSquare, Video, FileText, Search, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import UserManagementTable from "../components/admin/UserManagementTable";
import LiveCommunicationPanel from "../components/admin/LiveCommunicationPanel";
import ConsultationManagement from "../components/admin/ConsultationManagement";
import FinePaymentMonitor from "../components/admin/FinePaymentMonitor";
import SystemAnalytics from "../components/admin/SystemAnalytics";

export default function AdminPanel() {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterState, setFilterState] = useState("all");
  const [activeTab, setActiveTab] = useState("users");

  useEffect(() => {
    loadAdmin();
  }, []);

  const loadAdmin = async () => {
    try {
      const user = await base44.auth.me();
      if (user.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setCurrentAdmin(user);
    } catch (error) {
      base44.auth.redirectToLogin(window.location.pathname);
    }
  };

  const { data: allUsers = [] } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => base44.entities.User.list(),
    enabled: currentAdmin?.role === 'admin',
    initialData: []
  });

  const { data: consultations = [] } = useQuery({
    queryKey: ['adminConsultations'],
    queryFn: () => base44.entities.VideoConsultation.list('-created_date'),
    enabled: currentAdmin?.role === 'admin',
    initialData: []
  });

  const { data: finePayments = [] } = useQuery({
    queryKey: ['adminFinePayments'],
    queryFn: () => base44.entities.FinePayment.list('-created_date'),
    enabled: currentAdmin?.role === 'admin',
    initialData: []
  });

  if (!currentAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Loading Admin Panel...</h2>
          <p className="text-slate-600">Verifying credentials</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-900 to-slate-900 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Admin Control Panel</h1>
              <p className="text-blue-200">Department of Justice - Enterprise Management</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-amber-500 text-amber-900 border-amber-600 text-sm">
                Administrator
              </Badge>
              <div className="text-right">
                <p className="font-medium">{currentAdmin.full_name}</p>
                <p className="text-xs text-blue-200">{currentAdmin.email}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="container mx-auto px-4 -mt-6 relative z-10 mb-8">
        <div className="grid md:grid-cols-4 gap-6">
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
                  <p className="text-sm text-slate-600 mb-1">Pending Consultations</p>
                  <p className="text-3xl font-bold text-amber-600">
                    {consultations.filter(c => c.status === 'pending').length}
                  </p>
                </div>
                <Video className="w-10 h-10 text-amber-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Fine Payments Today</p>
                  <p className="text-3xl font-bold text-green-600">
                    {finePayments.filter(f => {
                      const today = new Date().toDateString();
                      return new Date(f.created_date).toDateString() === today;
                    }).length}
                  </p>
                </div>
                <FileText className="w-10 h-10 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">Active Chats</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {allUsers.filter(u => u.role === 'user').length}
                  </p>
                </div>
                <MessageSquare className="w-10 h-10 text-purple-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 pb-16">
        {/* Search and Filter Bar */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[300px] relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search users, cases, consultations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterState} onValueChange={setFilterState}>
                <SelectTrigger className="w-[200px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  <SelectItem value="maharashtra">Maharashtra</SelectItem>
                  <SelectItem value="delhi">Delhi</SelectItem>
                  <SelectItem value="karnataka">Karnataka</SelectItem>
                  <SelectItem value="tamil_nadu">Tamil Nadu</SelectItem>
                  <SelectItem value="west_bengal">West Bengal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-4xl mx-auto grid-cols-5 mb-8">
            <TabsTrigger value="users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="communication">
              <MessageSquare className="w-4 h-4 mr-2" />
              Live Chat
            </TabsTrigger>
            <TabsTrigger value="consultations">
              <Video className="w-4 h-4 mr-2" />
              Consultations
            </TabsTrigger>
            <TabsTrigger value="fines">
              <FileText className="w-4 h-4 mr-2" />
              Fine Payments
            </TabsTrigger>
            <TabsTrigger value="analytics">
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <UserManagementTable 
              users={allUsers}
              searchQuery={searchQuery}
              filterState={filterState}
              adminId={currentAdmin.id}
            />
          </TabsContent>

          <TabsContent value="communication">
            <LiveCommunicationPanel
              users={allUsers}
              adminId={currentAdmin.id}
            />
          </TabsContent>

          <TabsContent value="consultations">
            <ConsultationManagement
              consultations={consultations}
              adminId={currentAdmin.id}
            />
          </TabsContent>

          <TabsContent value="fines">
            <FinePaymentMonitor
              payments={finePayments}
              searchQuery={searchQuery}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <SystemAnalytics
              users={allUsers}
              consultations={consultations}
              payments={finePayments}
            />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}