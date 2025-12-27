
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, Video, Users, MapPin, CreditCard, Scale, ArrowLeft, Home, ChevronRight, Search } from "lucide-react";

const MAIN_MENU = [
  { id: "case_status", label: "📋 Check Case Status", icon: FileText, description: "Search case by CNR/Case Number" },
  { id: "tele_law", label: "📹 Book Tele-Law", icon: Video, description: "Video consultation with lawyer" },
  { id: "vacancies", label: "⚖️ Judicial Vacancies", icon: Users, description: "View judge positions" },
  { id: "find_court", label: "📍 Find Nearest Court", icon: MapPin, description: "Locate courts near you" },
  { id: "pay_fine", label: "💳 Pay Challan/Fine", icon: CreditCard, description: "Traffic fine payment" },
  { id: "legal_aid", label: "🆘 Legal Aid Info", icon: Scale, description: "Free legal assistance" },
  { id: "general_help", label: "❓ General Help", icon: FileText, description: "Ask anything" }
];

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry", "Chandigarh"
];

export default function ChatbotMenuSystem({ onMenuSelect, currentMenu, navigationPath, onBack, onHome }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredStates, setFilteredStates] = useState(INDIAN_STATES);
  const [districts, setDistricts] = useState([]); // This state is not yet used, but was part of the outline

  useEffect(() => {
    // Reset filtered states and search term when entering "select_state" menu
    if (currentMenu === "select_state") {
      setFilteredStates(INDIAN_STATES);
      setSearchTerm("");
    }
  }, [currentMenu]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    if (currentMenu === "select_state") {
      const filtered = INDIAN_STATES.filter(state =>
        state.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredStates(filtered);
    }
  };

  if (currentMenu === "main") {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium text-slate-700 mb-3">
          👋 How can I assist you today? Choose an option:
        </p>
        <div className="grid grid-cols-1 gap-2">
          {MAIN_MENU.map((item) => (
            <button
              key={item.id}
              onClick={() => onMenuSelect(item.id)}
              className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all text-left group"
            >
              <item.icon className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium text-sm text-slate-900">{item.label}</p>
                <p className="text-xs text-slate-500">{item.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (currentMenu === "case_status") {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <p className="text-sm font-medium text-slate-700">Case Status Options:</p>
        </div>
        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={() => onMenuSelect("search_by_cnr")}
            className="p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 text-left"
          >
            <p className="font-medium text-sm">🔢 Search by CNR Number</p>
            <p className="text-xs text-slate-600">16-digit case number</p>
          </button>
          <button
            onClick={() => onMenuSelect("search_by_case_number")}
            className="p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 text-left"
          >
            <p className="font-medium text-sm">📄 Search by Case Number</p>
            <p className="text-xs text-slate-600">e.g., CS 123/2024</p>
          </button>
          <button
            onClick={() => onMenuSelect("search_by_party")}
            className="p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 text-left"
          >
            <p className="font-medium text-sm">👤 Search by Party Name</p>
            <p className="text-xs text-slate-600">Petitioner/Respondent name</p>
          </button>
        </div>
      </div>
    );
  }

  if (currentMenu === "find_court") {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <p className="text-sm font-medium text-slate-700">Find Court Options:</p>
        </div>
        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={() => onMenuSelect("find_by_location")}
            className="p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 text-left"
          >
            <p className="font-medium text-sm">📍 Use My Location</p>
            <p className="text-xs text-slate-600">Find nearest court automatically</p>
          </button>
          <button
            onClick={() => onMenuSelect("select_state")} // Changed to trigger state selection
            className="p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 text-left"
          >
            <p className="font-medium text-sm">🗺️ Select State & District</p>
            <p className="text-xs text-slate-600">Browse by location</p>
          </button>
          <button
            onClick={() => onMenuSelect("select_court_type")} // Changed to trigger court type selection
            className="p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 text-left"
          >
            <p className="font-medium text-sm">⚖️ Select Court Type</p>
            <p className="text-xs text-slate-600">Supreme Court, High Court, District Court</p>
          </button>
        </div>
      </div>
    );
  }

  if (currentMenu === "select_state") {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <p className="text-sm font-medium text-slate-700">Select Your State:</p>
        </div>
        
        {/* Search box for states */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search state..."
            className="pl-9 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto">
          {filteredStates.map((state) => (
            <button
              key={state}
              onClick={() => onMenuSelect(state)} // This will now select the state and likely trigger next step in parent
              className="p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left text-sm transition-all"
            >
              {state}
            </button>
          ))}
        </div>
        
        {filteredStates.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-4">No states found</p>
        )}
      </div>
    );
  }

  if (currentMenu === "select_district") {
    // District list will be loaded dynamically from court database
    // For now, it's a placeholder. The parent component would likely fetch districts
    // based on the selected state from navigationPath.
    const selectedState = navigationPath[navigationPath.length - 1]; // Assuming state is the last item
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <p className="text-sm font-medium text-slate-700">
            {selectedState ? `Loading districts for ${selectedState}...` : "Loading districts..."}
          </p>
        </div>
        <p className="text-sm text-slate-500">Please wait while we load districts for your selected state.</p>
        {/* Placeholder for dynamic district loading */}
        {/* <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto">
          {districts.map((district) => (
            <button
              key={district.id}
              onClick={() => onMenuSelect(district.id)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left text-sm transition-all"
            >
              {district.name}
            </button>
          ))}
        </div> */}
      </div>
    );
  }

  if (currentMenu === "select_court_type") {
    const courtTypes = [
      { id: "high_court", label: "High Courts", icon: "⚖️" },
      { id: "district_court", label: "District Courts", icon: "🏛️" },
      { id: "family_court", label: "Family Courts", icon: "👨‍👩‍👧" },
      { id: "fast_track_court", label: "Fast Track Courts", icon: "⚡" },
      { id: "pocso_court", label: "POCSO Courts", icon: "🛡️" },
      { id: "special_court", label: "Special Courts", icon: "⭐" }
    ];

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <p className="text-sm font-medium text-slate-700">Select Court Type:</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {courtTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => onMenuSelect(type.id)}
              className="p-3 bg-slate-50 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left transition-all"
            >
              <span className="text-xl mb-1 block">{type.icon}</span>
              <span className="text-sm font-medium">{type.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Default action for other menus
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onHome}>
          <Home className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </div>
      <p className="text-sm text-slate-600">Processing your request...</p>
    </div>
  );
}

export { MAIN_MENU, INDIAN_STATES };
