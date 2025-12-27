
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Scale, Building2, BarChart3, Users, FileText, Gavel, Globe, Shield, ArrowRight, ExternalLink, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import AdvancedChatbot from "../components/AdvancedChatbot";
import LiveStatsOverview from "../components/home/LiveStatsOverview";
import InitiativeModal from "../components/InitiativeModal";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function HomePage() {
  const [selectedInitiative, setSelectedInitiative] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: initiatives = [] } = useQuery({
    queryKey: ['initiatives'],
    queryFn: () => base44.entities.Initiative.list(),
    initialData: []
  });

  const keyServices = [
    {
      icon: FileText,
      title: "eCourts Services",
      description: "Access case status, judgments, cause lists, and court orders online.",
      link: "https://ecourts.gov.in",
      color: "bg-blue-500"
    },
    {
      icon: BarChart3,
      title: "NJDG Portal",
      description: "National Judicial Data Grid for case statistics and pendency information.",
      link: "https://njdg.ecourts.gov.in",
      color: "bg-green-500"
    },
    {
      icon: Users,
      title: "Tele-Law Services",
      description: "Free legal consultation and aid through video conferencing.",
      link: "https://doj.gov.in/tele-law",
      color: "bg-purple-500"
    },
    {
      icon: Gavel,
      title: "e-Filing Portal",
      description: "File cases electronically and track your submissions online.",
      link: "https://efiling.ecourts.gov.in",
      color: "bg-amber-500"
    },
    {
      icon: CreditCard,
      title: "Pay Traffic Fines",
      description: "Quick and secure online payment for traffic challans.",
      link: createPageUrl("FinePayment"),
      color: "bg-red-500"
    },
  ];

  const defaultInitiatives = [
    {
      id: "ecourts",
      title: "e-Courts Mission",
      description: "Transforming the justice delivery system through ICT enablement of courts.",
      icon: Globe,
      slug: "ecourts-mission"
    },
    {
      id: "ftc",
      title: "Fast Track Courts",
      description: "Specialized courts for speedy trial of heinous crimes including POCSO cases.",
      icon: Shield,
      slug: "fast-track-courts"
    },
    {
      id: "legal_aid",
      title: "Legal Aid & Services",
      description: "Ensuring access to justice for marginalized and economically weaker sections.",
      icon: Scale,
      slug: "legal-aid"
    },
    {
      id: "reforms",
      title: "Judicial Reforms",
      description: "Continuous improvements in judicial appointments and infrastructure.",
      icon: Building2,
      slug: "judicial-reforms"
    }
  ];

  const handleInitiativeClick = (initiative) => {
    setSelectedInitiative(initiative);
    setIsModalOpen(true);
  };

  const displayInitiatives = initiatives.length > 0 ? initiatives : defaultInitiatives;

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }} />
        </div>
        
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20">
              <Scale className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium">Official Government Portal</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Department of Justice
              <span className="block text-3xl md:text-4xl mt-2 text-amber-400">न्याय विभाग</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed">
              Empowering Justice Digitally – Accessible, Transparent, Efficient
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link to={createPageUrl("CitizenServices")}>
                <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-blue-900 font-semibold shadow-xl">
                  Access Services
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl("Statistics")}>
                <Button size="lg" variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm">
                  View Statistics
                  <BarChart3 className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f8fafc"/>
          </svg>
        </div>
      </section>

      {/* Live Stats */}
      <section className="container mx-auto px-4 -mt-16 relative z-20">
        <LiveStatsOverview />
      </section>

      {/* Mission */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Our Mission</h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            The Department of Justice is committed to facilitating the delivery of justice through a robust judicial system. 
            We work towards reducing case pendency, improving judicial infrastructure, ensuring timely appointments, 
            and leveraging technology to make justice accessible to all citizens, especially the marginalized and underserved sections of society.
          </p>
        </div>
      </section>

      {/* Key Services */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Key Services & Portals</h2>
            <p className="text-lg text-slate-600">Access judicial services through our digital platforms</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
            {keyServices.map((service, index) => (
              <Card key={index} className="group hover:shadow-2xl transition-all duration-300 border-none overflow-hidden">
                <CardContent className="p-6">
                  <div className={`w-14 h-14 ${service.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <service.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{service.title}</h3>
                  <p className="text-slate-600 mb-4 text-sm leading-relaxed">{service.description}</p>
                  {service.link.startsWith('http') ? (
                    <a 
                      href={service.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm group-hover:gap-2 gap-1 transition-all"
                    >
                      Access Portal
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <Link 
                      to={service.link}
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm group-hover:gap-2 gap-1 transition-all"
                    >
                      Access Service
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Initiatives */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Key Initiatives</h2>
          <p className="text-lg text-slate-600">Transforming the judicial system through innovative programs</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {displayInitiatives.map((initiative, index) => {
            const IconComponent = initiative.icon || Globe;
            return (
              <button
                key={initiative.id || index}
                onClick={() => handleInitiativeClick(initiative)}
                className="bg-gradient-to-br from-white to-blue-50 p-8 rounded-2xl border border-blue-100 hover:shadow-xl transition-all duration-300 text-left w-full"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <IconComponent className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{initiative.title}</h3>
                <p className="text-slate-600 leading-relaxed">{initiative.description}</p>
                <p className="text-blue-600 text-sm mt-3 font-medium">Learn more →</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-blue-900 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Need Assistance?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Our AI-powered DoJ Assistant v3 delivers <strong>ultra-fast responses</strong> with real-time streaming, location intelligence, and live support connectivity.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-blue-200">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Instant Responses</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Live Support</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Location-Aware</span>
            </div>
          </div>
          <p className="text-blue-200 text-lg mt-6">
            Click the chat icon to get started! 💬
          </p>
        </div>
      </section>

      {/* Initiative Modal */}
      <InitiativeModal 
        initiative={selectedInitiative}
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <AdvancedChatbot />
    </div>
  );
}
