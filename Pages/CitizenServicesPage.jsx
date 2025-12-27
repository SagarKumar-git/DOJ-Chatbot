
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, CreditCard, Video, Gavel, Phone, Search, ExternalLink, HelpCircle, Download, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdvancedChatbot from "../components/AdvancedChatbot";

export default function CitizenServicesPage() {
  const services = [
    {
      icon: Search,
      title: "Case Status",
      description: "Track your case status, view orders, and access case history online through eCourts portal.",
      steps: [
        "Visit eCourts Services India website",
        "Select your state and district",
        "Search using CNR number, case number, or party name",
        "View detailed case information and status"
      ],
      link: "https://ecourts.gov.in/ecourts_home/",
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: FileText,
      title: "e-Filing",
      description: "File cases electronically from anywhere, anytime. Save time and reduce physical visits to court.",
      steps: [
        "Register on the e-Filing portal",
        "Prepare your case documents in required format",
        "Fill the e-Filing form with case details",
        "Upload documents and pay filing fees online",
        "Submit and receive acknowledgment"
      ],
      link: "https://efiling.ecourts.gov.in/",
      color: "from-green-500 to-green-600"
    },
    {
      icon: CreditCard,
      title: "e-Payment",
      description: "Pay court fees, fines, and other charges online through secure payment gateway.",
      steps: [
        "Access ePay portal through eCourts website",
        "Enter case details and payment information",
        "Select payment type (filing fee, fine, etc.)",
        "Complete payment using net banking/card/UPI",
        "Download payment receipt"
      ],
      link: "https://pay.ecourts.gov.in/epay/",
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: Phone,
      title: "Tele-Law Services",
      description: "Get free legal advice and consultation through video conferencing with panel lawyers.",
      steps: [
        "Visit nearest Common Service Centre (CSC)",
        "Register for Tele-Law services",
        "Schedule consultation with panel lawyer",
        "Connect via video call for legal advice",
        "Receive guidance on your legal matter"
      ],
      link: "https://doj.gov.in/tele-law/",
      color: "from-amber-500 to-amber-600"
    },
    {
      icon: Gavel,
      title: "Legal Aid",
      description: "Access free legal services if you're eligible. Get representation and support from legal aid authorities.",
      steps: [
        "Check eligibility criteria (income, special category)",
        "Visit State/District Legal Services Authority",
        "Submit application with required documents",
        "Get assigned a panel lawyer",
        "Receive free legal representation"
      ],
      link: "https://nalsa.gov.in/",
      color: "from-red-500 to-red-600"
    },
    {
      icon: Video,
      title: "Live Court Proceedings",
      description: "Watch live streaming of Supreme Court and High Court proceedings for transparency.",
      steps: [
        "Visit respective court's official website",
        "Navigate to live streaming section",
        "Select court hall/bench",
        "View proceedings in real-time",
        "No registration required for viewing"
      ],
      link: "https://www.sci.gov.in/live-streaming/",
      color: "from-indigo-500 to-indigo-600"
    }
  ];

  const quickLinks = [
    { title: "Download eCourts Mobile App", icon: Download, link: "https://play.google.com/store/apps/details?id=in.gov.ecourts.eCourtsServices" },
    { title: "Cause List", icon: FileText, link: "https://ecourts.gov.in/ecourts_home/" },
    { title: "Judgment Search", icon: Search, link: "https://ecourts.gov.in/ecourts_home/" },
    { title: "NJDG Dashboard", icon: Globe, link: "https://njdg.ecourts.gov.in/" }
  ];

  const faqs = [
    {
      question: "What is CNR number?",
      answer: "Case Number Record (CNR) is a unique 16-digit number assigned to every case filed in any court in India. It helps track cases across the country."
    },
    {
      question: "How to check if I'm eligible for legal aid?",
      answer: "You're eligible if your annual income is below ₹3 lakhs (varies by state), or if you belong to SC/ST, women facing domestic violence, senior citizens, children, or persons with disabilities."
    },
    {
      question: "Is e-Filing mandatory?",
      answer: "Currently, e-Filing is optional in most courts but is being encouraged. Some High Courts have made it mandatory for certain types of cases. Check your specific court's guidelines."
    },
    {
      question: "How long does it take for e-Filing to be processed?",
      answer: "Once you submit your e-Filing, it typically takes 1-2 working days for verification. You'll receive a notification once your filing is accepted."
    }
  ];

  return (
    <div>
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6 border border-white/20">
              <HelpCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Accessible Justice for All</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Citizen Services</h1>
            <p className="text-xl text-blue-100">
              Access judicial services online - from filing cases to checking status, everything at your fingertips
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="group hover:shadow-2xl transition-all duration-300 border-none overflow-hidden">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${service.color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg`}>
                    <service.icon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl mb-2">{service.title}</CardTitle>
                    <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <h4 className="font-semibold text-sm text-slate-700 mb-3">How to Access:</h4>
                <ol className="space-y-2 mb-4">
                  {service.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                      <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${service.color} text-white flex items-center justify-center text-xs font-bold flex-shrink-0`}>
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
                
                <a href={service.link} target="_blank" rel="noopener noreferrer">
                  <Button className={`w-full bg-gradient-to-r ${service.color} hover:opacity-90 transition-opacity`}>
                    Access Service
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick Links */}
      <section className="bg-gradient-to-br from-slate-50 to-blue-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Quick Access Links</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {quickLinks.map((link, index) => (
              <a 
                key={index}
                href={link.link}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-6 rounded-xl border border-slate-200 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <link.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {link.title}
                </h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Frequently Asked Questions</h2>
        
        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <Card key={index} className="border-none shadow-md">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2 flex items-start gap-2">
                  <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  {faq.question}
                </h3>
                <p className="text-slate-600 leading-relaxed ml-7">{faq.answer}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Help Section */}
      <section className="bg-gradient-to-r from-blue-900 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Our DoJ Assistant can guide you through any service or answer your questions about judicial procedures.
          </p>
          <p className="text-blue-200 text-lg">
            Click the chat icon in the bottom-right corner or call our helpline: <strong>+91-11-23387336</strong>
          </p>
        </div>
      </section>

      <AdvancedChatbot />
    </div>
  );
}
