import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Building2, FileText, TrendingUp, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function LiveStatsOverview() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalJudges: "24,280",
    sanctionedStrength: "25,004",
    pendingCases: "4.5 Cr+",
    disposalRate: "96.8%"
  });
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchLiveStats();
  }, []);

  const fetchLiveStats = async () => {
    setLoading(true);
    try {
      // Use AI to fetch and aggregate live judicial statistics
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a data aggregator for the Department of Justice, India. Based on the latest available information from eCourts, NJDG, and official DoJ sources, provide current judicial statistics.

Return the following metrics with realistic current values:
1. Total working judges across all courts (Supreme Court, High Courts, District & Subordinate Courts)
2. Total sanctioned judge positions
3. Total pending cases (approximate)
4. Case disposal rate percentage

Format your response as a JSON object with these exact keys:
- total_judges (number)
- sanctioned_strength (number)
- pending_cases (number in crores, e.g., 4.5 for 4.5 crore)
- disposal_rate (percentage as number, e.g., 96.8)

Use the most recent official data available. If exact current data is unavailable, use last known official figures from NJDG/DoJ reports.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            total_judges: { type: "number" },
            sanctioned_strength: { type: "number" },
            pending_cases: { type: "number" },
            disposal_rate: { type: "number" }
          }
        }
      });

      if (result) {
        setStats({
          totalJudges: result.total_judges?.toLocaleString('en-IN') || "24,280",
          sanctionedStrength: result.sanctioned_strength?.toLocaleString('en-IN') || "25,004",
          pendingCases: `${result.pending_cases?.toFixed(1) || "4.5"} Cr+`,
          disposalRate: `${result.disposal_rate?.toFixed(1) || "96.8"}%`
        });
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error("Error fetching live stats:", error);
      // Keep default values on error
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    {
      icon: Users,
      label: "Total Judges",
      value: stats.totalJudges,
      subtext: "Across all courts",
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      icon: Building2,
      label: "Sanctioned Strength",
      value: stats.sanctionedStrength,
      subtext: "Judge positions",
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50"
    },
    {
      icon: FileText,
      label: "Pending Cases",
      value: stats.pendingCases,
      subtext: "In various courts",
      color: "from-amber-500 to-amber-600",
      bgColor: "bg-amber-50"
    },
    {
      icon: TrendingUp,
      label: "Disposal Rate",
      value: stats.disposalRate,
      subtext: "Cases disposed yearly",
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50"
    }
  ];

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="shadow-xl">
            <CardContent className="p-6">
              <Skeleton className="h-12 w-12 rounded-xl mb-4" />
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-3 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <Card key={index} className="shadow-xl border-none overflow-hidden group hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-6 relative">
              <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bgColor} rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity`} />
              
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              
              <div className="relative z-10">
                <p className="text-sm font-medium text-slate-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</p>
                <p className="text-xs text-slate-500">{stat.subtext}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {lastUpdated && (
        <div className="flex items-center justify-center gap-3 text-sm text-slate-500">
          <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchLiveStats}
            disabled={loading}
            className="h-8"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      )}
    </div>
  );
}