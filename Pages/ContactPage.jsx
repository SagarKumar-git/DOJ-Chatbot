import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageSquare
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import AdvancedChatbot from "../components/AdvancedChatbot";

/* ---------------------------
   CONTACT INFO (STATIC DATA)
----------------------------- */

const CONTACT_INFO = [
  {
    icon: MapPin,
    title: "Address",
    content:
      "Department of Justice\n4th Floor, Jaisalmer House\n26, Man Singh Road\nNew Delhi - 110001",
    color: "from-blue-500 to-blue-600"
  },
  {
    icon: Phone,
    title: "Phone",
    content:
      "+91-11-23387336\n+91-11-23382475\n(Mon-Fri, 9:30 AM - 6:00 PM)",
    color: "from-green-500 to-green-600"
  },
  {
    icon: Mail,
    title: "Email",
    content: "doj@nic.in\nsecy-justice@nic.in",
    color: "from-purple-500 to-purple-600"
  },
  {
    icon: Clock,
    title: "Office Hours",
    content: "Monday to Friday\n9:30 AM - 6:00 PM\n(Except public holidays)",
    color: "from-amber-500 to-amber-600"
  }
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ---------------------------
     HANDLERS
  ----------------------------- */

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (formData.phone && !/^[0-9+\s-]{8,15}$/.test(formData.phone)) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    setIsSubmitting(true);

    try {
      await base44.integrations.Core.SendEmail({
        to: "doj@nic.in",
        subject: `DoJ Inquiry: ${formData.subject}`,
        body: `
New inquiry from DoJ Contact Form:

Name: ${formData.name}
Email: ${formData.email}
Phone: ${formData.phone}
Subject: ${formData.subject}

Message:
${formData.message}
        `
      });

      toast.success("Message sent successfully. We will reach out soon.");

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });
    } catch (error) {
      console.error("Email error:", error);
      toast.error("Failed to send message. Try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* HEADER */}
      <header className="bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full mb-6 border border-white/20 backdrop-blur-md">
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm font-medium">We're Here to Help</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-xl text-blue-100">
            Reach out to the Department of Justice for inquiries, feedback,
            or assistance with judicial services.
          </p>
        </div>
      </header>

      {/* CONTACT INFO CARDS */}
      <section className="container mx-auto px-4 -mt-12 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CONTACT_INFO.map(({ icon: Icon, title, content, color }, idx) => (
            <Card
              key={idx}
              className="shadow-xl border-none hover:shadow-2xl transition-all duration-300"
            >
              <CardContent className="p-6 text-center">
                <div
                  className={`w-14 h-14 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg`}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                  {content}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CONTACT FORM + MAP */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* CONTACT FORM */}
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Send Us a Message
            </h2>
            <p className="text-slate-600 mb-8">
              Fill out the form below and we will respond as soon as possible.
            </p>

            <Card className="border-none shadow-xl">
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <FormField
                    id="name"
                    label="Full Name *"
                    value={formData.name}
                    onChange={handleChange("name")}
                    placeholder="Enter your full name"
                    required
                  />

                  <FormField
                    id="email"
                    type="email"
                    label="Email Address *"
                    value={formData.email}
                    onChange={handleChange("email")}
                    placeholder="your.email@example.com"
                    required
                  />

                  <FormField
                    id="phone"
                    type="tel"
                    label="Phone Number"
                    value={formData.phone}
                    onChange={handleChange("phone")}
                    placeholder="+91 XXXXX XXXXX"
                  />

                  <FormField
                    id="subject"
                    label="Subject *"
                    value={formData.subject}
                    onChange={handleChange("subject")}
                    placeholder="Brief subject of your inquiry"
                    required
                  />

                  <FormTextarea
                    id="message"
                    label="Message *"
                    value={formData.message}
                    onChange={handleChange("message")}
                    placeholder="Please provide details about your inquiry..."
                    required
                  />

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900"
                  >
                    {isSubmitting ? "Sending..." : "Send Message"}
                    {!isSubmitting && <Send className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* MAP + LINKS */}
          <div className="space-y-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Find Us</h2>

            <Card className="shadow-xl border-none overflow-hidden">
              <div className="aspect-video bg-slate-100">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!..."
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="DoJ Location"
                />
              </div>
            </Card>

            {/* IMPORTANT RESOURCES */}
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>Important Resources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ResourceLink
                  href="https://ecourts.gov.in"
                  title="eCourts Services"
                  subtitle="Access case status and court services"
                  color="bg-blue-50 hover:bg-blue-100"
                />
                <ResourceLink
                  href="https://njdg.ecourts.gov.in"
                  title="NJDG Portal"
                  subtitle="National judicial data and statistics"
                  color="bg-green-50 hover:bg-green-100"
                />
                <ResourceLink
                  href="https://nalsa.gov.in"
                  title="NALSA"
                  subtitle="National Legal Services Authority"
                  color="bg-purple-50 hover:bg-purple-100"
                />
              </CardContent>
            </Card>

            {/* QUICK HELP */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6">
              <h3 className="font-bold text-slate-900 mb-3">Need Quick Assistance?</h3>
              <p className="text-sm text-slate-600 mb-4">
                Our AI-powered DoJ Assistant is available 24/7 to answer
                your questions and guide you through services.
              </p>
              <p className="text-sm text-amber-800 font-medium">
                Click the chat icon at the bottom-right corner to start.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AdvancedChatbot />
    </div>
  );
}

/* ---------------------------
   REUSABLE COMPONENTS
----------------------------- */

function FormField({ id, label, value, onChange, type = "text", placeholder, required }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="mt-1"
      />
    </div>
  );
}

function FormTextarea({ id, label, value, onChange, required, placeholder }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        rows={6}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="mt-1"
      />
    </div>
  );
}

function ResourceLink({ href, title, subtitle, color }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`block p-3 rounded-lg transition-colors ${color}`}
    >
      <h4 className="font-semibold text-slate-900">{title}</h4>
      <p className="text-sm text-slate-600">{subtitle}</p>
    </a>
  );
}
