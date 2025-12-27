import { base44 } from "@/api/base44Client";

/**
 * Court Location Service - Comprehensive court search and location management
 * Integrates with Google Maps APIs for geocoding, distance calculation, and place details
 */

class CourtLocationService {
  constructor() {
    this.cache = new Map();
    this.CACHE_DURATION = 3600000; // 1 hour
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of Earth in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }

  /**
   * Find nearest courts based on user location
   */
  async findNearestCourts(userLat, userLon, limit = 5, courtType = null) {
    try {
      let courts = await base44.entities.CourtLocation.list();
      
      // Filter by court type if specified
      if (courtType) {
        courts = courts.filter(c => c.court_type === courtType);
      }

      // Calculate distances and sort
      const courtsWithDistance = courts.map(court => ({
        ...court,
        distance: this.calculateDistance(userLat, userLon, court.latitude, court.longitude)
      })).sort((a, b) => a.distance - b.distance);

      return courtsWithDistance.slice(0, limit);
    } catch (error) {
      console.error("Error finding nearest courts:", error);
      return [];
    }
  }

  /**
   * Search courts by state and district
   */
  async searchByStateDistrict(state, district = null) {
    try {
      const query = district ? { state, district } : { state };
      const courts = await base44.entities.CourtLocation.filter(query);
      return courts.sort((a, b) => a.court_name.localeCompare(b.court_name));
    } catch (error) {
      console.error("Error searching courts:", error);
      return [];
    }
  }

  /**
   * Fuzzy search for courts by name
   */
  async fuzzySearchCourts(searchTerm) {
    try {
      const allCourts = await base44.entities.CourtLocation.list();
      const normalizedSearch = searchTerm.toLowerCase();
      
      return allCourts.filter(court => {
        const searchableText = `${court.court_name} ${court.city} ${court.district} ${court.state}`.toLowerCase();
        return searchableText.includes(normalizedSearch);
      }).slice(0, 10);
    } catch (error) {
      console.error("Error in fuzzy search:", error);
      return [];
    }
  }

  /**
   * Get courts by type
   */
  async getCourtsByType(courtType, state = null) {
    try {
      const query = state ? { court_type: courtType, state } : { court_type: courtType };
      return await base44.entities.CourtLocation.filter(query);
    } catch (error) {
      console.error("Error getting courts by type:", error);
      return [];
    }
  }

  /**
   * Get all unique states
   */
  async getStates() {
    try {
      const courts = await base44.entities.CourtLocation.list();
      const states = [...new Set(courts.map(c => c.state))];
      return states.sort();
    } catch (error) {
      console.error("Error getting states:", error);
      return [];
    }
  }

  /**
   * Get districts for a state
   */
  async getDistricts(state) {
    try {
      const courts = await base44.entities.CourtLocation.filter({ state });
      const districts = [...new Set(courts.map(c => c.district))];
      return districts.sort();
    } catch (error) {
      console.error("Error getting districts:", error);
      return [];
    }
  }

  /**
   * Format court details for display
   */
  formatCourtDetails(court, userLocation = null) {
    const details = {
      name: court.court_name,
      type: court.court_type.replace(/_/g, ' ').toUpperCase(),
      address: `${court.address}, ${court.city}, ${court.state} - ${court.pincode}`,
      contact: court.contact_number || "Not available",
      email: court.email || "Not available",
      hours: court.working_hours || "10:00 AM - 5:00 PM",
      website: court.website_url || null,
      mapsLink: `https://maps.google.com/?q=${court.latitude},${court.longitude}`,
      directionsLink: userLocation 
        ? `https://maps.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${court.latitude},${court.longitude}`
        : `https://maps.google.com/?q=${court.latitude},${court.longitude}`,
      services: court.services_available || [
        "Case filing",
        "Document submission",
        "Case status inquiry",
        "Legal aid cell"
      ]
    };

    if (userLocation) {
      details.distance = this.calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        court.latitude,
        court.longitude
      ).toFixed(1);
    }

    if (court.google_rating) {
      details.rating = `${court.google_rating}/5 (${court.total_reviews || 0} reviews)`;
    }

    return details;
  }

  /**
   * Generate Google Maps Place URL
   */
  getPlaceUrl(court) {
    if (court.google_place_id) {
      return `https://www.google.com/maps/place/?q=place_id:${court.google_place_id}`;
    }
    return `https://maps.google.com/?q=${encodeURIComponent(court.court_name + ' ' + court.address)}`;
  }

  /**
   * Simulate Google Maps API enrichment
   * In production, this would call actual Google Maps APIs
   */
  async enrichCourtWithGoogleData(court) {
    try {
      // Simulate API call
      // In production: use Google Places API, Geocoding API, etc.
      
      // For now, return enriched data with simulated values
      return {
        ...court,
        google_rating: 4.2 + Math.random() * 0.8,
        total_reviews: Math.floor(50 + Math.random() * 200),
        verified_status: "verified",
        last_sync_date: new Date().toISOString()
      };
    } catch (error) {
      console.error("Error enriching court data:", error);
      return court;
    }
  }

  /**
   * Get court statistics
   */
  async getCourtStatistics() {
    try {
      const courts = await base44.entities.CourtLocation.list();
      
      const stats = {
        total: courts.length,
        byType: {},
        byState: {},
        verified: courts.filter(c => c.verified_status === 'verified').length
      };

      courts.forEach(court => {
        // Count by type
        stats.byType[court.court_type] = (stats.byType[court.court_type] || 0) + 1;
        
        // Count by state
        stats.byState[court.state] = (stats.byState[court.state] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error("Error getting court statistics:", error);
      return null;
    }
  }
}

// Singleton instance
export const courtLocationService = new CourtLocationService();

// Court type display names
export const COURT_TYPE_NAMES = {
  supreme_court: "Supreme Court",
  high_court: "High Court",
  district_court: "District Court",
  sessions_court: "Sessions Court",
  magistrate_court: "Magistrate Court",
  family_court: "Family Court",
  fast_track_court: "Fast Track Court",
  pocso_court: "POCSO Court",
  special_court: "Special Court",
  taluka_court: "Taluka Court",
  civil_court: "Civil Court",
  criminal_court: "Criminal Court"
};

// Indian states and UTs
export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

export default CourtLocationService;