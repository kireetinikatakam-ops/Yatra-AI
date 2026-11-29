import React, { useState } from 'react';
import {
  Search,
  Clock,
  MapPin,
  Star,
  Sparkles,
  Info,
  Calendar,
  Volume2,
  Check,
  ChevronRight,
  ArrowRight,
  Camera,
  Radio,
  Loader2,
  Languages,
  Map as MapIcon,
  Sun,
  Car,
  Globe,
  PlusCircle,
  CheckCircle2,
  Navigation
} from 'lucide-react';
import { Destination, Attraction, Itinerary } from '../types';
import { PlaceImage } from './PlaceImage';

interface DiscoverViewProps {
  destination: Destination;
  activeItinerary?: Itinerary | null;
  onSelectAttraction: (attraction: Attraction) => void;
  onAddAttractionToPlan?: (attraction: Attraction) => void;
  onViewAttractionOnMap?: (attraction: Attraction) => void;
  onStartPlanning: () => void;
  onPlayAudio: (text: string, langCode?: string) => void;
  isPlayingAudio: boolean;
  onDetectDeviceLocation?: () => void;
  isLocatingDevice?: boolean;
  locationStatus?: 'idle' | 'locating' | 'resolved' | 'denied' | 'error' | 'unsupported';
  deviceCoordinates?: [number, number] | null;
  onSelectCustomCoordinates?: (lat: number, lng: number, label?: string) => void;
  onSearchDestination?: (query: string) => Promise<void>;
  isSearchingDestination?: boolean;
  searchError?: string | null;
  onNavigateToTab?: (tab: 'plan' | 'navigate' | 'adapt' | 'language' | 'know' | 'responsible') => void;
}

const PRESET_LOCATIONS = [
  { name: 'New Delhi', country: 'India', lat: 28.6139, lng: 77.2090 },
  { name: 'London', country: 'UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018 },
  { name: 'Barcelona', country: 'Spain', lat: 41.3874, lng: 2.1686 },
];

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  destination,
  activeItinerary,
  onSelectAttraction,
  onAddAttractionToPlan,
  onViewAttractionOnMap,
  onStartPlanning,
  onPlayAudio,
  isPlayingAudio,
  onDetectDeviceLocation,
  isLocatingDevice = false,
  deviceCoordinates,
  onSelectCustomCoordinates,
  onSearchDestination,
  isSearchingDestination = false,
  searchError = null,
  onNavigateToTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [globalCityInput, setGlobalCityInput] = useState<string>('');
  const [sortBy, setSortBy] = useState<'default' | 'queue' | 'rating' | 'free'>('default');
  const [activeModalAttraction, setActiveModalAttraction] = useState<Attraction | null>(null);

  const categories = ['All', 'Heritage', 'Culinary', 'Culture', 'Nature', 'Spiritual', 'Adventure'];

  const isInItinerary = (attr: Attraction) => {
    if (!activeItinerary?.days) return false;
    return activeItinerary.days.some((d) =>
      d.stops.some(
        (s) =>
          s.attractionId === attr.id ||
          s.name.toLowerCase() === attr.name.toLowerCase()
      )
    );
  };

  let filteredAttractions = destination.attractions.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.highlights.some((h) => h.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (sortBy === 'queue') {
    filteredAttractions = [...filteredAttractions].sort(
      (a, b) => a.currentQueueMinutes - b.currentQueueMinutes
    );
  } else if (sortBy === 'rating') {
    filteredAttractions = [...filteredAttractions].sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'free') {
    filteredAttractions = [...filteredAttractions].sort((a, b) => {
      if (a.entryFee.isFree && !b.entryFee.isFree) return -1;
      if (!a.entryFee.isFree && b.entryFee.isFree) return 1;
      return a.entryFee.amount - b.entryFee.amount;
    });
  }

  const handleGlobalSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalCityInput.trim() || !onSearchDestination) return;
    await onSearchDestination(globalCityInput.trim());
    setGlobalCityInput('');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Global Destination Search & Device Location Adaptation Ribbon */}
      <section
        aria-label="Global Search and Location Adaptation Controls"
        className={`rounded-2xl border p-4 sm:p-5 transition-all ${
          destination.isDeviceLocation
            ? 'bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-emerald-500/40 text-white shadow-md'
            : 'bg-white border-slate-200 text-slate-900 shadow-xs'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    destination.isDeviceLocation ? 'bg-emerald-400' : 'bg-blue-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    destination.isDeviceLocation ? 'bg-emerald-500' : 'bg-blue-500'
                  }`}
                />
              </span>
              <h2
                className={`text-xs font-bold uppercase tracking-wider ${
                  destination.isDeviceLocation ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                {destination.isDeviceLocation
                  ? 'Active Device Location Mode'
                  : 'Explore Anywhere on Earth • Real Place Photography'}
              </h2>
              {destination.isDeviceLocation && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  GPS Active
                </span>
              )}
            </div>

            <p
              className={`text-sm sm:text-base font-semibold ${
                destination.isDeviceLocation ? 'text-white' : 'text-slate-800'
              }`}
            >
              {destination.isDeviceLocation ? (
                <>
                  App is currently adapted to your location:{' '}
                  <span className="text-emerald-400 font-extrabold">
                    {destination.name}, {destination.country}
                  </span>
                  {deviceCoordinates && (
                    <span className="font-mono text-xs font-normal text-slate-300 ml-1.5">
                      ({deviceCoordinates[0].toFixed(3)}°, {deviceCoordinates[1].toFixed(3)}°)
                    </span>
                  )}
                </>
              ) : (
                <>
                  Exploring{' '}
                  <span className="font-bold text-slate-900">{destination.name}, {destination.country}</span>.
                  Search any city worldwide or switch to your live GPS location.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onSearchDestination && (
              <form onSubmit={handleGlobalSearchSubmit} className="flex items-center gap-1.5">
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={globalCityInput}
                    onChange={(e) => setGlobalCityInput(e.target.value)}
                    placeholder="Search any city (e.g. Cairo, Bali, Seoul)..."
                    className={`pl-8 pr-3 py-2 rounded-xl text-xs border w-56 sm:w-64 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 ${
                      destination.isDeviceLocation
                        ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearchingDestination || !globalCityInput.trim()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {isSearchingDestination ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                  <span>Explore</span>
                </button>
              </form>
            )}

            {onDetectDeviceLocation && (
              <button
                type="button"
                id="dashboard-adapt-gps-btn"
                onClick={onDetectDeviceLocation}
                disabled={isLocatingDevice}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                {isLocatingDevice ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Detecting GPS...</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-3.5 h-3.5" />
                    <span>{destination.isDeviceLocation ? 'Re-Sync GPS' : 'My Location'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {searchError && (
          <div className="mt-2.5 text-xs text-rose-500 font-medium">{searchError}</div>
        )}

        {/* Quick Global Destinations Strip */}
        {onSelectCustomCoordinates && (
          <div className="mt-3 pt-3 border-t border-slate-200/30 flex flex-wrap items-center gap-1.5 text-xs">
            <span
              className={`font-semibold text-[11px] ${
                destination.isDeviceLocation ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Quick Explore Anywhere:
            </span>
            {PRESET_LOCATIONS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                disabled={isLocatingDevice || isSearchingDestination}
                onClick={() => onSelectCustomCoordinates(preset.lat, preset.lng, preset.name)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  destination.name.toLowerCase().includes(preset.name.toLowerCase())
                    ? 'bg-emerald-600 text-white font-bold'
                    : destination.isDeviceLocation
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                }`}
              >
                📍 {preset.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Destination Hero Card with Real City Photograph */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-900 text-white">
        <div className="absolute inset-0 z-0">
          <PlaceImage
            placeName={destination.name}
            cityName={destination.country}
            preferredUrl={destination.coverImage}
            coordinates={destination.coordinates}
            alt={`${destination.name}, ${destination.country}`}
            loading="eager"
            className="w-full h-full object-cover opacity-45 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-slate-900/30" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-5xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Context-Aware Intelligence</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-medium backdrop-blur-xs">
              <Camera className="w-3.5 h-3.5 text-emerald-400" />
              <span>Verified Place Photography</span>
            </div>
            {destination.isDeviceLocation && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
                <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                <span>Device GPS Active</span>
              </div>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
            {destination.name},{' '}
            <span className="text-slate-300 font-normal">{destination.country}</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-200 font-medium max-w-3xl leading-relaxed">
            {destination.tagline}
          </p>

          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            {destination.description}
          </p>

          {/* Quick Metrics Bento Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
            <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700">
              <div className="text-[11px] text-slate-400 font-medium">Best Season</div>
              <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                {destination.bestSeason}
              </div>
            </div>

            <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700">
              <div className="text-[11px] text-slate-400 font-medium">Daily Budget</div>
              <div className="text-xs sm:text-sm font-bold text-emerald-400 mt-0.5 truncate">
                ${destination.avgDailyCost} / day ({destination.currency})
              </div>
            </div>

            <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700">
              <div className="text-[11px] text-slate-400 font-medium">Live Queue Level</div>
              <div className="text-xs sm:text-sm font-bold text-amber-300 mt-0.5 truncate">
                {destination.liveConditions?.crowdLevel || 'Moderate'} (~{destination.liveConditions?.crowdPercentage ?? 45}%)
              </div>
            </div>

            <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700">
              <div className="text-[11px] text-slate-400 font-medium">Verified Sights</div>
              <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                {destination.attractions.length} Cultural Sites
              </div>
            </div>

            <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700 flex flex-col justify-between">
              <div className="text-[11px] text-slate-400 font-medium">Native Language</div>
              <div className="flex items-center justify-between gap-1 mt-0.5">
                <div className="text-xs sm:text-sm font-bold text-cyan-300 truncate">
                  {destination.localLanguage?.name || 'Local Language'}
                </div>
                {destination.localLanguage?.commonGreeting && (
                  <button
                    type="button"
                    onClick={() =>
                      onPlayAudio(
                        destination.localLanguage.commonGreeting,
                        destination.localLanguage.code
                      )
                    }
                    className="p-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
                    title={`Hear greeting in ${destination.localLanguage.name}: "${destination.localLanguage.commonGreeting}"`}
                  >
                    <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="pt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartPlanning}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Build Personalized Itinerary</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                onPlayAudio(
                  `Welcome to ${destination.name}, ${destination.country}. ${destination.tagline}. ${destination.description}`
                )
              }
              className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 border border-slate-600 transition-colors cursor-pointer"
            >
              <Volume2
                className={`w-4 h-4 ${
                  isPlayingAudio ? 'text-emerald-400 animate-pulse' : 'text-slate-300'
                }`}
              />
              <span>{isPlayingAudio ? 'Playing Audio Overview...' : 'Audio Guide Overview'}</span>
            </button>

            {onNavigateToTab && (
              <button
                type="button"
                onClick={() => onNavigateToTab('navigate')}
                className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 border border-slate-600 transition-colors cursor-pointer"
              >
                <MapIcon className="w-4 h-4 text-emerald-400" />
                <span>Explore on Live Map</span>
              </button>
            )}

            {onNavigateToTab && (
              <button
                type="button"
                onClick={() => onNavigateToTab('language')}
                className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 border border-slate-600 transition-colors cursor-pointer"
              >
                <Languages className="w-4 h-4 text-cyan-400" />
                <span>Local Language Guide</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Real Place Photo Strip Showcase */}
      {destination.attractions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Real Photography Gallery • {destination.name}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">Click any photo to inspect sight details</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {destination.attractions.slice(0, 6).map((attr) => (
              <button
                key={`strip-${attr.id}`}
                type="button"
                onClick={() => setActiveModalAttraction(attr)}
                className="group relative h-20 rounded-xl overflow-hidden border border-slate-200 cursor-pointer text-left"
              >
                <PlaceImage
                  placeName={attr.name}
                  cityName={destination.name}
                  preferredUrl={attr.image}
                  coordinates={attr.coordinates}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <span className="absolute bottom-1.5 left-1.5 right-1.5 text-[10px] font-bold text-white truncate">
                  {attr.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Conditions & Cultural Etiquette Quick Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <Sun className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Live Weather & Atmosphere
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {destination.liveConditions?.weather?.condition || 'Clear & Sunny'}, {destination.liveConditions?.weather?.temp ?? 26}°C
            </div>
            <div className="text-xs text-slate-500">
              {destination.liveConditions?.weather?.airQuality || 'Good (AQI 42)'} • {destination.liveConditions?.weather?.rainProb ?? 10}% rain chance
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
            <Car className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Transit & Road Condition
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              Traffic: {destination.liveConditions?.trafficIndex || 'Moderate'}
            </div>
            <div className="text-xs text-slate-500 truncate max-w-[220px]">
              {destination.liveConditions?.queueAlert || 'Normal transit corridors.'}
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Local Language & Greeting
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {destination.localLanguage?.name || 'Local'} (
              <span className="text-emerald-700">{destination.localLanguage?.commonGreeting || 'Hello'}</span>)
            </div>
            <div className="text-xs text-slate-500">
              Script: {destination.localLanguage?.script || 'Standard'} • Code: {destination.localLanguage?.code || 'en'}
            </div>
          </div>
        </div>
      </div>

      {/* Discovery Header & Filter Controls */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight font-heading">
              Curated & Real-Time Sights in {destination.name}
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredAttractions.length} verified cultural, historic, and culinary sights
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs text-slate-500 font-medium">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
            >
              <option value="default">Curated Order</option>
              <option value="queue">Shortest Queue Wait</option>
              <option value="rating">Highest Traveler Rating</option>
              <option value="free">Free Admission First</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Filter ${destination.name} sights...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-xs pl-9 pr-7 py-2 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-800 placeholder-slate-400 shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Attractions Grid */}
      {filteredAttractions.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No matching sights found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try resetting your filter query or selecting "All" categories to see all points of interest.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAttractions.map((attraction) => {
            const added = isInItinerary(attraction);
            const queueColor =
              attraction.currentQueueMinutes > 30
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : attraction.currentQueueMinutes > 15
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200';

            return (
              <div
                key={attraction.id}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => setActiveModalAttraction(attraction)}
                    className="relative h-48 w-full overflow-hidden bg-slate-100 cursor-pointer"
                  >
                    <PlaceImage
                      placeName={attraction.name}
                      cityName={destination.name}
                      preferredUrl={attraction.image}
                      coordinates={attraction.coordinates}
                      alt={attraction.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                        {attraction.category}
                      </span>
                      <span className="px-2 py-1 rounded-md text-[10px] font-semibold bg-white/90 text-slate-700 backdrop-blur-xs">
                        {attraction.indoorOutdoor}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <div
                        className={`px-2 py-1 rounded-md text-[11px] font-bold border backdrop-blur-xs flex items-center gap-1 shadow-xs ${queueColor}`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>
                          {attraction.currentQueueMinutes === 0
                            ? 'No Wait'
                            : `~${attraction.currentQueueMinutes}m wait`}
                        </span>
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-3 bg-slate-950/75 text-white px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 backdrop-blur-xs">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span>{attraction.rating}</span>
                      <span className="text-slate-300 text-[10px]">
                        ({attraction.reviewsCount.toLocaleString()})
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3 bg-slate-950/75 backdrop-blur-xs text-emerald-300 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 shadow-xs">
                      <Camera className="w-2.5 h-2.5 text-emerald-400" />
                      <span>Real Photo</span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base font-heading group-hover:text-emerald-700 transition-colors line-clamp-1">
                        {attraction.name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {attraction.description}
                      </p>
                    </div>

                    {attraction.highlights && attraction.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {attraction.highlights.slice(0, 2).map((hl, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-700 line-clamp-1 max-w-[220px]"
                          >
                            • {hl}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Duration: {attraction.estDurationMinutes}m</span>
                      </div>
                      <div className="flex items-center gap-1 font-semibold text-slate-900 justify-end">
                        <span>
                          {attraction.entryFee.isFree
                            ? 'Free Admission'
                            : `$${attraction.entryFee.amount} entry`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModalAttraction(attraction)}
                    className="flex-1 py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold text-center transition-colors cursor-pointer"
                  >
                    Details
                  </button>

                  {onAddAttractionToPlan && (
                    <button
                      type="button"
                      onClick={() => onAddAttractionToPlan(attraction)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                        added
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {added ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>In Plan</span>
                        </>
                      ) : (
                        <>
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Add Stop</span>
                        </>
                      )}
                    </button>
                  )}

                  {onViewAttractionOnMap && (
                    <button
                      type="button"
                      onClick={() => onViewAttractionOnMap(attraction)}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-emerald-600 transition-colors cursor-pointer"
                      title="Locate on Interactive Map"
                    >
                      <Navigation className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onPlayAudio(
                        `${attraction.name}. ${attraction.description}. Insider Pro Tip: ${attraction.skipQueueTip}`
                      )
                    }
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-emerald-600 transition-colors cursor-pointer"
                    title="Play Audio Guide"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Attraction Deep-Dive Modal */}
      {activeModalAttraction && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="relative h-64 w-full bg-slate-100">
              <PlaceImage
                placeName={activeModalAttraction.name}
                cityName={destination.name}
                preferredUrl={activeModalAttraction.image}
                coordinates={activeModalAttraction.coordinates}
                alt={activeModalAttraction.name}
                loading="eager"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveModalAttraction(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 flex items-center justify-center font-bold text-sm cursor-pointer shadow-md"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 bg-slate-950/80 text-white px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-xs">
                {activeModalAttraction.category} • {activeModalAttraction.indoorOutdoor}
              </div>
              <div className="absolute bottom-4 right-4 bg-slate-950/80 text-emerald-300 px-3 py-1 rounded-lg text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 shadow-sm">
                <Camera className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified Place Photo</span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 font-heading">
                  {activeModalAttraction.name}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span>{activeModalAttraction.rating}</span>
                  </div>
                  <span>•</span>
                  <span>{activeModalAttraction.reviewsCount.toLocaleString()} reviews</span>
                  <span>•</span>
                  <span>
                    Hours: {activeModalAttraction.openingHours.open}
                    {activeModalAttraction.openingHours.close ? ` - ${activeModalAttraction.openingHours.close}` : ''}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {activeModalAttraction.description}
              </p>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Yatra AI Insider Recommendation</span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed font-medium">
                  {activeModalAttraction.skipQueueTip}
                </p>
                <div className="text-xs text-emerald-700 font-normal pt-1">
                  <b>Best Visiting Window:</b> {activeModalAttraction.bestTimeWindow}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-slate-500" />
                  <span>Cultural Etiquette & Dress Notes</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeModalAttraction.dressCodeOrTips}
                </p>
              </div>

              {activeModalAttraction.highlights && activeModalAttraction.highlights.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Key Highlights
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeModalAttraction.highlights.map((h, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-200"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onPlayAudio(
                        `${activeModalAttraction.name}. ${activeModalAttraction.description}. Best time to visit is ${activeModalAttraction.bestTimeWindow}. Insider tip: ${activeModalAttraction.skipQueueTip}`
                      )
                    }
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-slate-600" />
                    <span>Audio Guide</span>
                  </button>

                  {onViewAttractionOnMap && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = activeModalAttraction;
                        setActiveModalAttraction(null);
                        onViewAttractionOnMap(target);
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      <span>Show on Map</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectAttraction(activeModalAttraction);
                    setActiveModalAttraction(null);
                  }}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>Include in Trip Plan</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
