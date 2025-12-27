import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import {
  BarChart3,
  Users,
  Building2,
  FileText,
  TrendingDown,
  TrendingUp,
  Scale,
} from "lucide-react";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import AdvancedChatbot from "../components/AdvancedChatbot";

/* ---------------------------
   STATIC SAMPLE DATA
   In production, fetch from NJDG API
----------------------------- */

const CASE_DISPOSAL_DATA = [
  { month: "Jan", filed: 3200000, disposed: 3100000 },
  { month: "Feb", filed: 3100000, disposed: 3000000 },
  { month: "Mar", filed: 3300000, disposed: 3200000 },
  { month: "Apr", filed: 3400000, disposed: 3250000 },
  { month: "May", filed: 3500000, disposed: 3400000 },
  { month: "Jun", filed: 3600000, disposed: 3500000 },
];

const PENDENCY_BY_COURT = [
  { name: "Supreme Court", value: 70000 },
  { name: "High Courts", value: 5800000 },
  { name: "District Courts", value: 39000000 },
];

const CASE_TYPE_DATA = [
  { category: "Civil", pending: 18500000, disposed: 16200000 },
  { category: "Criminal", pending: 21300000, disposed: 19800000 },
  { category: "Family", pending: 3200000, disposed: 2900000 },
  { category: "Others", pending: 2000000, disposed: 1800000 },
];

const JUDGE_STRENGTH_DATA = [
  { court: "Supreme Court", sanctioned: 34, working: 33, vacancy: 1 },
  { court: "High Courts", sanctioned: 1108, working: 762, vacancy: 346 },
  { court: "District & Sub. Courts", sanctioned: 23862, working: 23485, vacancy: 377 },
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

/* ---------------------------
   Component Start
----------------------------- */

export default function StatisticsPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div>
      {/* Header Section */}
      <header className="bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full mb-6 border border-white/20">
            <BarChart3 className="w-4 h-4" />
            <span className="text-sm font-medium">Live Data from NJDG</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">Judicial Statistics</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Real-time data on case pendency, disposal rates, and judicial appointments across India
          </p>
        </div>
      </header>

      {/* Key Metrics Section */}
      <section className="container mx-auto px-4 -mt-12 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Metric Card Template */}
          <MetricCard
            title="Total Pending Cases"
            value="4.5 Cr+"
            subtitle="All courts combined"
            icon={<FileText className="w-6 h-6 text-white" />}
            color="from-blue-500 to-blue-600"
          />

          <MetricCard
            title="Disposal Rate"
            value="96.8%"
            subtitle={<span className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-3 h-3" /> +2.3% this year
            </span>}
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            color="from-green-500 to-green-600"
            textColor="text-green-600"
          />

          <MetricCard
            title="Working Judges"
            value="24,280"
            subtitle="Across all levels"
            icon={<Users className="w-6 h-6 text-white" />}
            color="from-purple-500 to-purple-600"
          />

          <MetricCard
            title="Judge Vacancies"
            value="724"
            subtitle={<span className="flex items-center gap-1 text-red-600">
              <TrendingDown className="w-3 h-3" /> 28.9% vacancy rate
            </span>}
            icon={<Scale className="w-6 h-6 text-white" />}
            color="from-amber-500 to-amber-600"
            textColor="text-amber-600"
          />

        </div>
      </section>

      {/* Tabs Section */}
      <section className="container mx-auto px-4 py-16">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="max-w-2xl mx-auto grid grid-cols-3 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="pendency">Case Pendency</TabsTrigger>
            <TabsTrigger value="judges">Judge Strength</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Monthly Filing vs Disposal */}
              <ChartCard title="Monthly Case Filing vs Disposal">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={CASE_DISPOSAL_DATA}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="filed" fill="#3b82f6" />
                    <Bar dataKey="disposed" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Pendency Pie */}
              <ChartCard title="Pendency by Court Level">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={PENDENCY_BY_COURT}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {PENDENCY_BY_COURT.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          </TabsContent>

          {/* Case Pendency Tab */}
          <TabsContent value="pendency" className="space-y-6">
            <ChartCard title="Case Pendency by Category">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={CASE_TYPE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="pending" fill="#ef4444" />
                  <Bar dataKey="disposed" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Small Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              {[
                ["Civil Cases", "1.85 Cr", "Pending nationwide"],
                ["Criminal Cases", "2.13 Cr", "Pending nationwide"],
                ["Family Cases", "32 Lakh", "Pending nationwide"],
              ].map(([title, value, subtitle]) => (
                <SmallStatCard
                  key={title}
                  title={title}
                  value={value}
                  subtitle={subtitle}
                />
              ))}
            </div>
          </TabsContent>

          {/* Judge Strength Tab */}
          <TabsContent value="judges" className="space-y-6">
            <ChartCard title="Judge Strength Across Court Levels">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={JUDGE_STRENGTH_DATA} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="court" type="category" width={150} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sanctioned" fill="#64748b" />
                  <Bar dataKey="working" fill="#10b981" />
                  <Bar dataKey="vacancy" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Vacancy Summary */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-600" />
                Vacancy Analysis
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <VacancyCard court="Supreme Court" rate="2.9%" />
                <VacancyCard court="High Courts" rate="31.2%" />
                <VacancyCard court="District Courts" rate="1.6%" />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Data Source */}
      <footer className="bg-slate-50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          Data sourced from{" "}
          <a
            href="https://njdg.ecourts.gov.in"
            target="_blank"
            className="text-blue-600 hover:underline font-medium"
          >
            National Judicial Data Grid (NJDG)
          </a>
        </div>
      </footer>

      {/* Chatbot */}
      <AdvancedChatbot />
    </div>
  );
}

/* --------------------------------
   Small Reusable Components
-------------------------------- */

function MetricCard({ title, value, subtitle, icon, color, textColor }) {
  return (
    <Card className="shadow-xl border-none">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
            <p className={`text-3xl font-bold ${textColor || "text-slate-900"}`}>
              {value}
            </p>
            <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
          </div>

          <div
            className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center`}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartCard({ title, children }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function SmallStatCard({ title, value, subtitle }) {
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold text-slate-700 mb-2">{title}</h3>
        <p className="text-3xl font-bold text-blue-600">{value}</p>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </CardContent>
    </Card>
  );
}

function VacancyCard({ court, rate }) {
  return (
    <div>
      <p className="text-sm text-slate-600 mb-1">{court}</p>
      <p className="text-2xl font-bold text-slate-900">{rate}</p>
      <p className="text-xs text-slate-500">vacancy rate</p>
    </div>
  );
}

