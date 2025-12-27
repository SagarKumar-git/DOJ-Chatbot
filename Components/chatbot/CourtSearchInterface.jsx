import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, Phone, Mail, Clock, ExternalLink, Navigation, 
  Star, ChevronRight, Search, Loader2 
} from "lucide-react";
import { courtLocationService, COURT_TYPE_NAMES } from "../services/CourtLocationService";

/**
 * Court Search Interface Component
 * Provides dynamic search and display of court information
 */
export default function CourtSearchInterface({ 
  userLocation, 
  searchMode, 
  initialState = null,
  initialDistrict = null,
  onCourtSelect 
}) {
  const [loading, setLoading] = useState(false);
  const [courts, setCourts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState(initialState);
  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [courtTypes, setCourtTypes] = useState([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (searchMode === "location" && userLocation) {
      searchNearby();
    } else if (searchMode === "state" && selectedState) {
      if (selectedDistrict) {
        searchByStateDistrict();
      }
    }
  }, [searchMode, userLocation, selectedState, selectedDistrict]);

  const loadInitialData = async () => {
    const statesList = await courtLocationService.getStates();
    setStates(statesList);
  };

  const searchNearby = async () => {
    setLoading(true);
    try {
      const nearestCourts = await courtLocationService.findNearestCourts(
        userLocation.latitude,
        userLocation.longitude,
        10
      );
      setCourts(nearestCourts);
    } catch (error) {
      console.error("Error searching nearby courts:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchByStateDistrict = async () => {
    setLoading(true);
    try {
      const results = await courtLocationService.searchByStateDistrict(
        selectedState,
        selectedDistrict
      );
      setCourts(results);
    } catch (error) {
      console.error("Error searching courts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStateSelect = async (state) => {
    setSelectedState(state);
    setSelectedDistrict(null);
    setCourts([]);
    
    const districtsList = await courtLocationService.getDistricts(state);
    setDistricts(districtsList);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      const results = await courtLocationService.fuzzySearchCourts(searchTerm);
      setCourts(results);
    } catch (error) {
      console.error("Error searching:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderCourtCard = (court) => {
    const details = courtLocationService.formatCourtDetails(court, userLocation);
    
    return (
      <div key={court.id} className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-lg transition-all">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-1">{details.name}</h3>
            <Badge className="bg-blue-100 text-blue-900 text-xs">
              {details.type}
            </Badge>
          </div>
          {details.distance && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Navigation className="w-3 h-3" />
              {details.distance} km
            </Badge>
          )}
        </div>

        <div className="space-y-2 text-sm text-slate-600 mb-4">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
            <span>{details.address}</span>
          </div>
          
          {details.contact !== "Not available" && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-green-600" />
              <a href={`tel:${details.contact}`} className="hover:text-blue-600">
                {details.contact}
              </a>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{details.hours}</span>
          </div>

          {details.rating && (
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span>{details.rating}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => window.open(details.directionsLink, '_blank')}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Navigation className="w-3 h-3 mr-1" />
            Directions
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(details.mapsLink, '_blank')}
          >
            <MapPin className="w-3 h-3 mr-1" />
            View on Maps
          </Button>
          
          {details.website && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open(details.website, '_blank')}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              Website
            </Button>
          )}
        </div>

        {details.services && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs font-medium text-slate-700 mb-2">Available Services:</p>
            <div className="flex flex-wrap gap-1">
              {details.services.slice(0, 3).map((service, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {service}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Search Box */}
      {searchMode === "search" && (
        <div className="flex gap-2">
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search court by name, city, or district..."
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>
      )}

      {/* State Selection */}
      {searchMode === "state" && !selectedState && (
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">Select State:</p>
          <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto">
            {states.map((state) => (
              <button
                key={state}
                onClick={() => handleStateSelect(state)}
                className="p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left text-sm transition-all"
              >
                {state}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* District Selection */}
      {searchMode === "state" && selectedState && !selectedDistrict && (
        <div>
          <Button variant="ghost" size="sm" onClick={() => setSelectedState(null)} className="mb-2">
            ← Back to States
          </Button>
          <p className="text-sm font-medium text-slate-700 mb-2">
            Select District in {selectedState}:
          </p>
          <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto">
            {districts.map((district) => (
              <button
                key={district}
                onClick={() => setSelectedDistrict(district)}
                className="p-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 text-left text-sm transition-all"
              >
                {district}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="ml-2 text-slate-600">Searching courts...</span>
        </div>
      )}

      {/* Results */}
      {!loading && courts.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">
            Found {courts.length} court{courts.length > 1 ? 's' : ''}:
          </p>
          {courts.map(renderCourtCard)}
        </div>
      )}

      {/* No Results */}
      {!loading && courts.length === 0 && (selectedDistrict || searchTerm) && (
        <div className="text-center py-8 text-slate-500">
          <MapPin className="w-12 h-12 mx-auto mb-2 text-slate-300" />
          <p>No courts found. Try a different search.</p>
        </div>
      )}
    </div>
  );
}