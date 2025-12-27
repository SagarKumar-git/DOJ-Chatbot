
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Scale, Home, Building2, BarChart3, Users, Mail, Menu, X, Phone, MapPin, User as UserIcon } from "lucide-react";

const navigationItems = [
  { title: "Home", url: createPageUrl("Home"), icon: Home },
  { title: "Divisions", url: createPageUrl("Divisions"), icon: Building2 },
  { title: "Statistics", url: createPageUrl("Statistics"), icon: BarChart3 },
  { title: "Citizen Services", url: createPageUrl("CitizenServices"), icon: Users },
  { title: "Contact", url: createPageUrl("Contact"), icon: Mail },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = React.useState(null);

  React.useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const { base44 } = await import("@/api/base44Client");
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      // User not logged in
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <style>{`
        :root {
          --primary-blue: #1e3a8a;
          --primary-saffron: #ff9933;
          --primary-green: #138808;
          --primary-white: #ffffff;
          --accent-gold: #d4af37;
          --text-dark: #1e293b;
          --text-light: #64748b;
        }
      `}</style>

      {/* Top Header Bar - Government of India */}
      <div className="bg-gradient-to-r from-[#ff9933] via-white to-[#138808] h-1" />
      
      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo and Title */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-4 group">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-900 rounded-full blur-xl opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative w-16 h-16 bg-gradient-to-br from-blue-900 to-blue-700 rounded-full flex items-center justify-center shadow-lg">
                  <Scale className="w-9 h-9 text-amber-400" />
                </div>
              </div>
              <div>
                <div className="text-xs text-amber-600 font-medium tracking-wider uppercase">Government of India</div>
                <h1 className="text-2xl font-bold text-blue-900 tracking-tight">Department of Justice</h1>
                <div className="text-xs text-slate-600 mt-0.5">न्याय विभाग</div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.url}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === item.url
                      ? "bg-blue-900 text-white shadow-md"
                      : "text-slate-700 hover:bg-blue-50 hover:text-blue-900"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.title}
                </Link>
              ))}
              
              {/* User Dashboard/Admin Panel Link */}
              {currentUser ? (
                <>
                  {currentUser.role === 'admin' ? (
                    <Link
                      to={createPageUrl("AdminPanel")}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-900 hover:bg-red-200 transition-all ml-2"
                    >
                      <UserIcon className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  ) : (
                    <Link
                      to={createPageUrl("UserDashboard")}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-amber-100 text-amber-900 hover:bg-amber-200 transition-all ml-2"
                    >
                      <UserIcon className="w-4 h-4" />
                      Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <button
                  onClick={async () => {
                    const { base44 } = await import("@/api/base44Client");
                    base44.auth.redirectToLogin(window.location.pathname);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-100 text-blue-900 hover:bg-blue-200 transition-all ml-2"
                >
                  <UserIcon className="w-4 h-4" />
                  Login
                </button>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="lg:hidden mt-4 pb-4 border-t pt-4 space-y-2">
              {navigationItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.url}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === item.url
                      ? "bg-blue-900 text-white"
                      : "text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.title}
                </Link>
              ))}
              
              {currentUser ? (
                <>
                  {currentUser.role === 'admin' ? (
                    <Link
                      to={createPageUrl("AdminPanel")}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium bg-red-100 text-red-900"
                    >
                      <UserIcon className="w-5 h-5" />
                      Admin Panel
                    </Link>
                  ) : (
                    <Link
                      to={createPageUrl("UserDashboard")}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium bg-amber-100 text-amber-900"
                    >
                      <UserIcon className="w-5 h-5" />
                      Dashboard
                    </Link>
                  )}
                </>
              ) : (
                <button
                  onClick={async () => {
                    const { base44 } = await import("@/api/base44Client");
                    base44.auth.redirectToLogin(window.location.pathname);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium bg-blue-100 text-blue-900 w-full"
                >
                  <UserIcon className="w-5 h-5" />
                  Login
                </button>
              )}
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-280px)]">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white mt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            {/* About */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Scale className="w-6 h-6 text-amber-400" />
                <h3 className="text-lg font-bold">DoJ India</h3>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">
                Department of Justice, Ministry of Law and Justice, working towards accessible, transparent, and efficient judicial services for all citizens.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="https://ecourts.gov.in" target="_blank" className="text-slate-300 hover:text-amber-400 transition-colors">eCourts Services</a></li>
                <li><a href="https://njdg.ecourts.gov.in" target="_blank" className="text-slate-300 hover:text-amber-400 transition-colors">NJDG Portal</a></li>
                <li><a href="https://doj.gov.in/tele-law" target="_blank" className="text-slate-300 hover:text-amber-400 transition-colors">Tele-Law</a></li>
                <li><a href="https://efiling.ecourts.gov.in" target="_blank" className="text-slate-300 hover:text-amber-400 transition-colors">e-Filing</a></li>
              </ul>
            </div>

            {/* Services */}
            <div>
              <h3 className="text-lg font-bold mb-4">Citizen Services</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-slate-300 hover:text-amber-400 transition-colors">Case Status</a></li>
                <li><a href="#" className="text-slate-300 hover:text-amber-400 transition-colors">Legal Aid</a></li>
                <li><a href="#" className="text-slate-300 hover:text-amber-400 transition-colors">Court Fees Payment</a></li>
                <li><a href="#" className="text-slate-300 hover:text-amber-400 transition-colors">Fast Track Courts</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-lg font-bold mb-4">Contact Us</h3>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-400" />
                  <span>Department of Justice, 4th Floor, Jaisalmer House, New Delhi - 110001</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-amber-400" />
                  <span>+91-11-23387336</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-amber-400" />
                  <span>doj@nic.in</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-400">
              © 2025 Department of Justice, Government of India. All rights reserved.
            </p>
            <div className="flex gap-4 text-sm text-slate-400">
              <a href="#" className="hover:text-amber-400 transition-colors">Privacy Policy</a>
              <span>|</span>
              <a href="#" className="hover:text-amber-400 transition-colors">Terms of Service</a>
              <span>|</span>
              <a href="#" className="hover:text-amber-400 transition-colors">Accessibility</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
