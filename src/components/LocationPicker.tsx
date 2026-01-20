import React, { useState, useEffect } from 'react';
import { Search, MapPin, Loader } from 'lucide-react';

interface LocationPickerProps {
  initialLocation?: string;
  initialLatitude?: number;
  initialLongitude?: number;
  onLocationSelect: (location: string, latitude: number, longitude: number) => void;
}

interface SearchResult {
  display_name: string;
  lat: string;
  lon: string;
}

export function LocationPicker({ 
  initialLocation = '', 
  initialLatitude, 
  initialLongitude, 
  onLocationSelect 
}: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState(initialLocation);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedLat, setSelectedLat] = useState<number | undefined>(initialLatitude);
  const [selectedLon, setSelectedLon] = useState<number | undefined>(initialLongitude);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.length > 2) {
        searchLocation();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const searchLocation = async () => {
    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`
      );
      const data = await response.json();
      setSearchResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Error searching location:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectLocation = (result: SearchResult) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    
    setSearchQuery(result.display_name);
    setSelectedLat(lat);
    setSelectedLon(lon);
    setShowResults(false);
    
    onLocationSelect(result.display_name, lat, lon);
  };

  const mapUrl = selectedLat && selectedLon
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${selectedLon - 0.01},${selectedLat - 0.01},${selectedLon + 0.01},${selectedLat + 0.01}&layer=mapnik&marker=${selectedLat},${selectedLon}`
    : null;

  return (
    <div>
      <label className="block text-gray-700 mb-2">Location *</label>
      
      {/* Search Input */}
      <div className="relative mb-4">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchResults.length > 0 && setShowResults(true)}
            className="w-full px-4 py-3 pl-11 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="Search for a location..."
            required
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          {searching && (
            <Loader className="w-5 h-5 text-blue-600 absolute right-3 top-1/2 -translate-y-1/2 animate-spin" />
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map((result, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSelectLocation(result)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-start gap-2 border-b border-gray-100 last:border-b-0"
              >
                <MapPin className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                <span className="text-sm text-gray-700">{result.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Map Preview */}
      {mapUrl ? (
        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-300">
          <iframe
            src={mapUrl}
            className="w-full h-full"
            style={{ border: 0 }}
            loading="lazy"
            title="Location map"
          />
        </div>
      ) : (
        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-300 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p>Search for a location to see it on the map</p>
          </div>
        </div>
      )}

      {selectedLat && selectedLon && (
        <div className="mt-2 text-sm text-gray-600">
          Coordinates: {selectedLat.toFixed(6)}, {selectedLon.toFixed(6)}
        </div>
      )}
    </div>
  );
}
