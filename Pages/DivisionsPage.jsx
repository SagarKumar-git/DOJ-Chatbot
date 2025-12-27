
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Scale, Users, Laptop, Shield, FileCheck, BookOpen, Award } from "lucide-react";
import AdvancedChatbot from "../components/AdvancedChatbot";

export default function DivisionsPage() {
  const divisions = [
    {
      icon: Scale,
      title: "Judicial Appointments",
      description: "Responsible for the appointment of judges to the Supreme Court, High Courts, and subordinate judiciary. Coordinates with collegium system and state governments.",
      responsibilities: [
        "Processing recommendations for judicial appointments",
        "Coordination with High Court collegia",
        "Monitoring judge strength and vacancies",
        "Policy formulation for transparent appointment process"
      ],
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: Users,
      title: "Legal Aid & Access to Justice",
      description: "Ensures that justice is accessible to all, especially marginalized communities through legal aid services and awareness programs.",
      responsibilities: [
        "Implementation of Legal Services Authorities Act",
        "Coordination with NALSA and State Legal Services Authorities",
        "Tele-Law and legal literacy programs",
        "Special provisions for SC/ST/Women/Children"
      ],
      color: "from-green-500 to-green-600"
    },
    {
      icon: Laptop,
      title: "e-Courts Project",
      description: "Spearheading the ICT enablement of Indian judiciary through comprehensive computerization and digitalization initiatives.",
      responsibilities: [
        "Implementation of eCourts Mission Mode Project",
        "Development of Case Information System",
        "National Judicial Data Grid (NJDG) management",
        "e-Filing, e-Payment, and virtual court systems"
      ],
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: Shield,
      title: "Fast Track Courts",
      description: "Establishment and monitoring of Fast Track Special Courts (FTSCs) for speedy trial of heinous crimes including POCSO cases.",
      responsibilities: [
        "Setting up FTSCs across states",
        "Monitoring pendency and disposal in FTSCs",
        "Special focus on crimes against women and children",
        "Coordination with state governments for infrastructure"
      ],
      color: "from-red-500 to-red-600"
    },
    {
      icon: FileCheck,
      title: "Judicial Infrastructure",
      description: "Development and modernization of court buildings, residential complexes for judges, and related facilities.",
      responsibilities: [
        "Centrally Sponsored Scheme for infrastructure",
        "Construction of court complexes and judge residences",
        "Modernization of existing facilities",
        "Quality monitoring and compliance"
      ],
      color: "from-amber-500 to-amber-600"
    },
    {
      icon: BookOpen,
      title: "Judicial Training & Reforms",
      description: "Continuous capacity building through training programs and implementation of judicial reforms for enhanced efficiency.",
      responsibilities: [
        "Coordination with National Judicial Academy",
        "Training programs for newly appointed judges",
        "Workshops on contemporary legal issues",
        "Research and policy initiatives"
      ],
      color: "from-indigo-500 to-indigo-600"
    },
    {
      icon: Award,
      title: "Alternative Dispute Resolution",
      description: "Promoting mediation, arbitration, and conciliation to reduce burden on courts and provide faster resolution.",
      responsibilities: [
        "Implementation of Mediation Act provisions",
        "Training and certification of mediators",
        "Establishment of mediation centers",
        "Awareness campaigns on ADR mechanisms"
      ],
      color: "from-cyan-500 to-cyan-600"
    },
    {
      icon: Building2,
      title: "Administration & Coordination",
      description: "Overall administrative management, policy coordination, and liaison with various stakeholders in the justice system.",
      responsibilities: [
        "Coordination with Ministry of Law and Justice",
        "Policy formulation and review",
        "Budget management and fund allocation",
        "Inter-ministerial coordination"
      ],
      color: "from-slate-500 to-slate-600"
    }
  ];

  return (
    <div>
      {/* Header Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20">
              <Building2 className="w-4 h-4" />
              <span className="text-sm font-medium">Organizational Structure</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Department Divisions</h1>
            <p className="text-xl text-blue-100">
              Specialized divisions working collaboratively to strengthen India's judicial system and ensure efficient delivery of justice
            </p>
          </div>
        </div>
      </section>

      {/* Divisions Grid */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          {divisions.map((division, index) => (
            <Card key={index} className="group hover:shadow-2xl transition-all duration-300 border-none overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${division.color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg`}>
                    <division.icon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl mb-2">{division.title}</CardTitle>
                    <p className="text-sm text-slate-600 leading-relaxed">{division.description}</p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <h4 className="font-semibold text-sm text-slate-700 mb-3">Key Responsibilities:</h4>
                <ul className="space-y-2">
                  {division.responsibilities.map((resp, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                      <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-br ${division.color} mt-1.5 flex-shrink-0`} />
                      <span className="leading-relaxed">{resp}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-gradient-to-br from-slate-50 to-blue-50 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Need More Information?</h2>
            <p className="text-lg text-slate-600 mb-8">
              For specific queries about any division or to learn more about our work, please feel free to reach out or use our AI assistant.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="mailto:doj@nic.in" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                Contact via Email
              </a>
              <a href="tel:+911123387336" className="px-6 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium">
                Call Us
              </a>
            </div>
          </div>
        </div>
      </section>

      <AdvancedChatbot />
    </div>
  );
}
