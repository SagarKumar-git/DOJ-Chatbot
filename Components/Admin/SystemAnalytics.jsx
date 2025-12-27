import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Video, CreditCard, Download, Filter, MessageSquare } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { format, subDays, startOfDay, endOfDay } from "date-fns";

export default function SystemAnalytics({ users, consultations, payments }) {
  const [dateRange, setDateRange] = useState("30");
  const [stateFilter, setStateFilter] = useState("all");
  const [consultationType, setConsultationType] = useState("all");

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Fetch all chat history for analytics
  const { data: allChats = [] } = useQuery({
    queryKey: ['analyticsChats'],
    queryFn: () => base44.entities.ChatHistory.list('-created_date'),
    initialData: []
  });

  // Fetch all tracked cases for analytics
  const { data: allCases = [] } = useQuery({
    queryKey: ['analyticsCases'],
    queryFn: () => base44.entities.TrackedCase.list('-created_date'),
    initialData: []
  });

  // Filter data by date range
  const filterByDate = (items, dateField = 'created_date') => {
    if (dateRange === "all") return items;
    const daysAgo = parseInt(dateRange);
    const cutoffDate = subDays(new Date(), daysAgo);
    return items.filter(item => new Date(item[dateField]) >= cutoffDate);
  };

  // User registration trend
  const getRegistrationTrend = () => {
    const filteredUsers = filterByDate(users.filter(u => u.role === 'user'));
    const grouped = {};
    
    filteredUsers.forEach(user => {
      const date = format(new Date(user.created_date), 'MMM dd');
      grouped[date] = (grouped[date] || 0) + 1;
    });

    return Object.entries(grouped)
      .map(([date, count]) => ({ date, users: count }))
      .slice(-10);
  };

  // Chatbot usage by day
  const getChatbotUsage = () => {
    const filteredChats = filterByDate(allChats);
    const grouped = {};
    
    filteredChats.forEach(chat => {
      const date = format(new Date(chat.created_date), 'MMM dd');
      grouped[date] = {
        date,
        chats: (grouped[date]?.chats || 0) + 1,
        messages: (grouped[date]?.messages || 0) + (chat.message_count || 0)
      };
    });

    return Object.values(grouped).slice(-10);
  };

  // Consultation stats with filters
  const getFilteredConsultations = () => {
    let filtered = filterByDate(consultations);
    
    if (consultationType !== "all") {
      filtered = filtered.filter(c => c.consultation_type === consultationType);
    }
    
    return filtered;
  };

  const consultationStats = () => {
    const filtered = getFilteredConsultations();
    return [
      { name: 'Pending', value: filtered.filter(c => c.status === 'pending').length, color: '#f59e0b' },
      { name: 'Scheduled', value: filtered.filter(c => c.status === 'scheduled').length, color: '#3b82f6' },
      { name: 'Completed', value: filtered.filter(c => c.status === 'completed').length, color: '#10b981' },
      { name: 'Cancelled', value: filtered.filter(c => c.status === 'cancelled').length, color: '#ef4444' }
    ];
  };

  // Payment analytics
  const getPaymentTrend = () => {
    const filteredPayments = filterByDate(payments);
    const grouped = {};
    
    filteredPayments.forEach(payment => {
      const date = format(new Date(payment.created_date), 'MMM dd');
      grouped[date] = {
        date,
        amount: (grouped[date]?.amount || 0) + (payment.payment_status === 'completed' ? payment.fine_amount : 0),
        count: (grouped[date]?.count || 0) + 1
      };
    });

    return Object.values(grouped).slice(-10);
  };

  // Language distribution in chats
  const getLanguageDistribution = () => {
    const filtered = filterByDate(allChats);
    const langCount = {};
    
    filtered.forEach(chat => {
      const lang = chat.language || 'english';
      langCount[lang] = (langCount[lang] || 0) + 1;
    });

    return Object.entries(langCount).map(([name, value]) => ({ name, value }));
  };

  // Case search patterns
  const getCaseTypeDistribution = () => {
    const filtered = filterByDate(allCases);
    const typeCount = {};
    
    filtered.forEach(caseItem => {
      const type = caseItem.case_type || 'other';
      typeCount[type] = (typeCount[type] || 0) + 1;
    });

    return Object.entries(typeCount).map(([name, value]) => ({ 
      name: name.charAt(0).toUpperCase() + name.slice(1), 
      value 
    }));
  };

  const totalRevenue = filterByDate(payments)
    .filter(p => p.payment_status === 'completed')
    .reduce((sum, p) => sum + (p.fine_amount || 0), 0);

  const avgConsultationTime = 45; // minutes (mock - in production, calculate from session logs)

  const exportToCSV = () => {
    const data = getFilteredConsultations().map(c => ({
      Date: format(new Date(c.created_date), 'yyyy-MM-dd'),
      User: c.user_name,
      Type: c.consultation_type,
      Status: c.status,
      Language: c.preferred_language
    }));

    const csv = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doj-analytics-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">Filters:</span>
            </div>
            
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 Days</SelectItem>
                <SelectItem value="30">Last 30 Days</SelectItem>
                <SelectItem value="90">Last 90 Days</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>

            <Select value={consultationType} onValueChange={setConsultationType}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Consultation Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="legal_aid">Legal Aid</SelectItem>
                <SelectItem value="case_guidance">Case Guidance</SelectItem>
                <SelectItem value="document_review">Document Review</SelectItem>
                <SelectItem value="general_inquiry">General Inquiry</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={exportToCSV} className="ml-auto">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Active Users</p>
                <p className="text-3xl font-bold text-blue-600">
                  {filterByDate(users.filter(u => u.role === 'user')).length}
                </p>
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  +{Math.round((filterByDate(users).length / users.length) * 100)}% in range
                </p>
              </div>
              <Users className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Chatbot Sessions</p>
                <p className="text-3xl font-bold text-purple-600">{filterByDate(allChats).length}</p>
                <p className="text-xs text-purple-600 mt-1 flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  {filterByDate(allChats).reduce((sum, c) => sum + (c.message_count || 0), 0)} messages
                </p>
              </div>
              <MessageSquare className="w-10 h-10 text-purple-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Consultations</p>
                <p className="text-3xl font-bold text-green-600">
                  {getFilteredConsultations().length}
                </p>
                <p className="text-xs text-green-600 mt-1">
                  {getFilteredConsultations().filter(c => c.status === 'completed').length} completed
                </p>
              </div>
              <Video className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Fine Revenue</p>
                <p className="text-3xl font-bold text-amber-600">₹{(totalRevenue / 1000).toFixed(1)}K</p>
                <p className="text-xs text-amber-600 mt-1">
                  {filterByDate(payments).filter(p => p.payment_status === 'completed').length} payments
                </p>
              </div>
              <CreditCard className="w-10 h-10 text-amber-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* User Registration Trend */}
        <Card>
          <CardHeader>
            <CardTitle>User Registration Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getRegistrationTrend()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} name="New Users" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chatbot Usage */}
        <Card>
          <CardHeader>
            <CardTitle>Chatbot Usage Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getChatbotUsage()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="chats" fill="#8b5cf6" name="Chat Sessions" />
                <Bar dataKey="messages" fill="#ec4899" name="Total Messages" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Consultation Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Consultation Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={consultationStats()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {consultationStats().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Payment Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Fine Payment Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getPaymentTrend()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} name="Revenue (₹)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Language Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Chatbot Language Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getLanguageDistribution()}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getLanguageDistribution().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Case Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Case Search by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getCaseTypeDistribution()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Summary Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700 mb-1">Avg. Consultation Time</p>
              <p className="text-2xl font-bold text-blue-900">{avgConsultationTime} min</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700 mb-1">Case Tracking Rate</p>
              <p className="text-2xl font-bold text-green-900">
                {users.length > 0 ? ((allCases.length / users.length) * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-700 mb-1">Avg. Chat Length</p>
              <p className="text-2xl font-bold text-purple-900">
                {allChats.length > 0 ? (allChats.reduce((sum, c) => sum + (c.message_count || 0), 0) / allChats.length).toFixed(1) : 0} msgs
              </p>
            </div>
            <div className="p-4 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-700 mb-1">Payment Success Rate</p>
              <p className="text-2xl font-bold text-amber-900">
                {payments.length > 0 ? ((payments.filter(p => p.payment_status === 'completed').length / payments.length) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}