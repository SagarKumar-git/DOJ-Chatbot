import React from "react";
import { Button } from "@/components/ui/button";
import { Home, FileText, Video, Users, MapPin, CreditCard, Scale, Headphones, Shield } from "lucide-react";

const MENU_ITEMS = [
  { id: "home", icon: Home, label: "Home", color: "hover:bg-blue-50" },
  { id: "case_status", icon: FileText, label: "Case Status", color: "hover:bg-blue-50" },
  { id: "tele_law", icon: Video, label: "Tele-Law", color: "hover:bg-green-50" },
  { id: "vacancies", icon: Users, label: "Vacancies", color: "hover:bg-purple-50" },
  { id: "find_court", icon: MapPin, label: "Find Court", color: "hover:bg-amber-50" },
  { id: "pay_fees", icon: CreditCard, label: "Pay Fees", color: "hover:bg-red-50" },
  { id: "legal_aid", icon: Scale, label: "Legal Aid", color: "hover:bg-indigo-50" },
  { id: "live_support", icon: Headphones, label: "Live Support", color: "hover:bg-pink-50" },
  { id: "admin_help", icon: Shield, label: "Admin", color: "hover:bg-slate-50" }
];

export default function PersistentMenuBar({ onMenuSelect, activeMenu }) {
  return (
    <div className="bg-white border-t border-slate-200 p-2">
      <div className="grid grid-cols-5 gap-1">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onMenuSelect(item.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
              activeMenu === item.id 
                ? 'bg-blue-100 text-blue-900' 
                : 'text-slate-600 ' + item.color
            }`}
          >
            <item.icon className={`w-5 h-5 mb-1 ${activeMenu === item.id ? 'text-blue-600' : ''}`} />
            <span className="text-[10px] font-medium text-center leading-tight">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export { MENU_ITEMS };