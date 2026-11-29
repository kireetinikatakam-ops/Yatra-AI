/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { DESTINATIONS } from './data/destinations';
import { DEFAULT_ITINERARIES } from './data/defaultItineraries';
import {
  Destination,
  TripPreferences,
  LiveEnvironmentalContext,
  Itinerary,
  ItineraryStop,
  Attraction
} from './types';
import { Navbar, NavTabType } from './components/Navbar';
import { LiveContextBar } from './components/LiveContextBar';
import { DiscoverView } from './components/DiscoverView';
import { PlanView } from './components/PlanView';
import { KnowBeforeYouGoView } from './components/KnowBeforeYouGoView';
import { NavigateView } from './components/NavigateView';
import { AdaptView } from './components/AdaptView';
import { LocalLanguageAssistantView } from './components/LocalLanguageAssistantView';
import { ResponsibleTourismView } from './components/ResponsibleTourismView';
import { TravelAssistantDrawer } from './components/TravelAssistantDrawer';
import {
  Radio,
  MapPin,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Languages,
  Leaf,
  Sparkles
} from 'lucide-react';

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function createDefaultItineraryForDestination(dest: Destination): Itinerary {
  if (DEFAULT_ITINERARIES[dest.id]) {
    return DEFAULT_ITINERARIES[dest.id];
  }

  const attrs = dest.attractions && dest.attractions.length > 0 ? dest.attractions : [];
  const day1Attrs = attrs.slice(0, 3);
  const day2Attrs = attrs.length > 3 ? attrs.slice(3, 6) : attrs.slice(0, 2);

  const times = ['09:00 AM', '11:45 AM', '03:15 PM'];
  const depTimes = ['11:15 AM', '01:30 PM', '05:30 PM'];

  const day1Stops: ItineraryStop[] = day1Attrs.map((attr, i) => ({
    id: `stop-${dest.id}-d1-${i}`,
    attractionId: attr.id,
    name: attr.name,
    category: attr.category,
    arrivalTime: times[i] || '10:00 AM',
    departureTime: depTimes[i] || '12:00 PM',
    durationMinutes: attr.estDurationMinutes || 90,
    indoorOutdoor: attr.indoorOutdoor,
    coordinates: attr.coordinates,
    queueEstimateMinutes: attr.currentQueueMinutes || 10,
    costEstimate: attr.entryFee?.amount || 0,
    image: attr.image,
    whyRecommended: `Curated key sight in ${dest.name} featuring rich cultural heritage.`,
    localProTip: attr.skipQueueTip || attr.dressCodeOrTips || 'Visit during daylight for best experience.',
    audioGuideScript: `Welcome to ${attr.name}. ${attr.description}`,
    status: 'upcoming' as const,
    transitFromPrevious: i > 0 ? {
      mode: 'Auto-Rickshaw / Taxi' as const,
      durationMinutes: 15,
      distanceKm: 2.5,
      notes: `Transit through ${dest.name} center`,
      trafficStatus: 'Moderate' as const,
    } : undefined,
  }));

  const day2Stops: ItineraryStop[] = day2Attrs.map((attr, i) => ({
    id: `stop-${dest.id}-d2-${i}`,
    attractionId: attr.id,
    name: attr.name,
    category: attr.category,
    arrivalTime: times[i] || '10:00 AM',
    departureTime: depTimes[i] || '12:00 PM',
    durationMinutes: attr.estDurationMinutes || 90,
    indoorOutdoor: attr.indoorOutdoor,
    coordinates: attr.coordinates,
    queueEstimateMinutes: attr.currentQueueMinutes || 10,
    costEstimate: attr.entryFee?.amount || 0,
    image: attr.image,
    whyRecommended: `Secondary discovery sight in ${dest.name} balancing heritage and local vibes.`,
    localProTip: attr.skipQueueTip || 'Take your time to explore surrounding artisan stalls.',
    audioGuideScript: `Exploring ${attr.name}, an integral part of ${dest.name}'s character.`,
    status: 'upcoming' as const,
    transitFromPrevious: i > 0 ? {
      mode: 'Auto-Rickshaw / Taxi' as const,
      durationMinutes: 15,
      distanceKm: 2.0,
      notes: `Transit across ${dest.name}`,
      trafficStatus: 'Moderate' as const,
    } : undefined,
  }));

  return {
    id: `itinerary-${dest.id}`,
    destinationId: dest.id,
    title: `${dest.name} Context-Aware Discovery`,
    summary: `Curated context-aware explorer for ${dest.name}, designed with live environmental timing, manageable queues, and local cultural immersion.`,
    generatedAt: new Date().toISOString(),
    totalDays: 2,
    totalEstCost: (dest.avgDailyCost || 60) * 2,
    currency: dest.currency || 'USD',
    isAdapted: false,
    days: [
      {
        dayNumber: 1,
        dateLabel: 'Day 1: Historic Landmarks & Cultural Highlights',
        theme: 'Core City Heritage',
        dailyEstCost: dest.avgDailyCost || 60,
        walkingDistanceKm: 4.8,
        stops: day1Stops,
      },
      {
        dayNumber: 2,
        dateLabel: 'Day 2: Local Art, Bazaars & Scenic Vistas',
        theme: 'Culture & Scenic Exploration',
        dailyEstCost: dest.avgDailyCost || 60,
        walkingDistanceKm: 3.9,
        stops: day2Stops,
      },
    ],
  };
}

export default function App() {
  // Destinations catalog state
  const [destinationsList, setDestinationsList] = useState<Destination[]>(DESTINATIONS);

  // Active destination
  const [selectedDestination, setSelectedDestination] = useState<Destination>(DESTINATIONS[0]);

  // Main active tab
  const [activeTab, setActiveTab] = useState<NavTabType>('discover');

  // Device Geolocation state
  const [isLocatingDevice, setIsLocatingDevice] = useState(false);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'locating' | 'resolved' | 'denied' | 'error' | 'unsupported'
  >('idle');
  const [deviceCoordinates, setDeviceCoordinates] = useState<[number, number] | null>(null);

  // Trip Preferences (user settings for planner)
  const [preferences, setPreferences] = useState<TripPreferences>({
    destinationId: DESTINATIONS[0].id,
    daysCount: 2,
    budgetTier: 'moderate',
    budgetAmount: DESTINATIONS[0].avgDailyCost * 2,
    currency: DESTINATIONS[0].currency,
    pace: 'moderate',
    interests: ['Heritage', 'Culinary', 'Culture'],
    accessibilityNeeds: [],
    dietaryRestrictions: ['Vegetarian Friendly'],
    avoidPeakSun: true,
  });

  // Environmental context (weather, traffic, crowds)
  const [liveContext, setLiveContext] = useState<LiveEnvironmentalContext>({
    weather: {
      temp: 28,
      condition: 'Sunny',
      rainProb: 10,
    },
    traffic: {
      level: 'Moderate',
      delayMinutes: 12,
    },
    crowdMultiplier: 1.0,
    activeAlerts: ['Tourist crowd level normal. Clear skies for outdoor sightseeing.'],
  });

  // Current active itinerary
  const [activeItinerary, setActiveItinerary] = useState<Itinerary>(
    DEFAULT_ITINERARIES[DESTINATIONS[0].id] || createDefaultItineraryForDestination(DESTINATIONS[0])
  );
  const [originalItinerary, setOriginalItinerary] = useState<Itinerary | null>(
    DEFAULT_ITINERARIES[DESTINATIONS[0].id] || createDefaultItineraryForDestination(DESTINATIONS[0])
  );

  // UI state for loading actions
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAdapting, setIsAdapting] = useState(false);

  // Chat assistant drawer state
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Speech synthesis audio playback
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Handle destination switch
  const handleSelectDestination = useCallback((dest: Destination) => {
    setSelectedDestination(dest);
    setPreferences((prev) => ({
      ...prev,
      destinationId: dest.id,
      currency: dest.currency,
      budgetAmount: dest.avgDailyCost * prev.daysCount,
    }));

    setLiveContext({
      weather: {
        temp: dest.liveConditions?.weather?.temp || 24,
        condition: dest.liveConditions?.weather?.condition === 'Rainy' ? 'Rainy / Storm' : 'Sunny',
        rainProb: dest.liveConditions?.weather?.rainProb || 10,
      },
      traffic: {
        level:
          dest.liveConditions?.trafficIndex === 'Heavy' || dest.liveConditions?.trafficIndex === 'Gridlock'
            ? 'Heavy Gridlock'
            : dest.liveConditions?.trafficIndex === 'Light'
            ? 'Light'
            : 'Moderate',
        delayMinutes:
          dest.liveConditions?.trafficIndex === 'Heavy' || dest.liveConditions?.trafficIndex === 'Gridlock'
            ? 40
            : 12,
      },
      crowdMultiplier: (dest.liveConditions?.crowdPercentage || 50) > 60 ? 1.3 : 1.0,
      activeAlerts: [dest.liveConditions?.queueAlert || 'Live conditions normal.'],
    });

    const itin = createDefaultItineraryForDestination(dest);
    setActiveItinerary(itin);
    setOriginalItinerary(itin);

    // Stop audio if playing
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
  }, []);

  // Adapt to specific GPS coordinates (real device or simulated preset)
  const adaptToCoordinates = useCallback(
    async (latitude: number, longitude: number, label?: string) => {
      setDeviceCoordinates([latitude, longitude]);
      setIsLocatingDevice(true);
      setLocationStatus('locating');

      // 1. Check if device is close to one of the curated destinations (within 100km)
      let closestCurated: Destination | null = null;
      let minDistanceKm = Infinity;

      for (const dest of DESTINATIONS) {
        const dist = getDistanceKm(latitude, longitude, dest.coordinates[0], dest.coordinates[1]);
        if (dist < minDistanceKm) {
          minDistanceKm = dist;
          closestCurated = dest;
        }
      }

      if (closestCurated && minDistanceKm < 100) {
        const enhancedDest: Destination = {
          ...closestCurated,
          isDeviceLocation: true,
          coordinates: [latitude, longitude],
        };
        setDestinationsList((prev) => [
          enhancedDest,
          ...prev.filter((d) => d.id !== enhancedDest.id),
        ]);
        handleSelectDestination(enhancedDest);
        setIsLocatingDevice(false);
        setLocationStatus('resolved');
        return;
      }

      // 2. Resolve via the server Gemini geocoder
      try {
        const res = await fetch('/api/resolve-device-location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: latitude, lng: longitude }),
        });

        const data = await res.json();
        const cityName = data.cityName || label || 'Current City';
        const countryName = data.countryName || 'Local Region';

        const dynamicDeviceDest: Destination = {
          id: `device-gps-${latitude.toFixed(2)}-${longitude.toFixed(2)}`,
          name: cityName,
          country: countryName,
          region: data.regionName || 'Device Vicinity',
          tagline: data.tagline || 'Your live GPS location with context-aware guidance',
          description: `Live destination discovered directly from your device GPS coordinates (${latitude.toFixed(
            4
          )}°, ${longitude.toFixed(
            4
          )}°). Personalized itineraries, local language assistance, and live context are tailored to ${cityName}.`,
          coverImage:
            data.coverImage ||
            'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
          tags: ['Device GPS', 'Live Location', 'Cultural Context', 'Adaptive Itinerary'],
          coordinates: [latitude, longitude],
          rating: 4.9,
          reviewsCount: 1420,
          bestSeason: 'Year-round adaptive exploration',
          avgDailyCost: 80,
          currency: data.currency || 'USD',
          isDeviceLocation: true,
          liveConditions: {
            weather: {
              temp: 24,
              condition: 'Sunny',
              icon: 'Sun',
              humidity: 52,
              rainProb: 10,
              airQuality: 'Good (AQI 42)',
            },
            trafficIndex: 'Moderate',
            crowdLevel: 'Moderate',
            crowdPercentage: 45,
            queueAlert: `Live device GPS active in ${cityName}. Local cultural and environmental monitoring is running.`,
          },
          localLanguage: data.localLanguage || {
            name: 'English',
            code: 'en-US',
            script: 'Latin',
            nativeName: 'English',
            commonGreeting: 'Hello',
          },
          attractions:
            data.landmarks && data.landmarks.length > 0
              ? data.landmarks.map((l: any, i: number) => ({
                  id: `device-attr-${i}`,
                  name: l.name,
                  category: l.category || 'Heritage',
                  description: l.description,
                  image:
                    l.image ||
                    'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?auto=format&fit=crop&w=800&q=80',
                  coordinates: [
                    latitude + (i === 0 ? 0.005 : i === 1 ? -0.006 : 0.003),
                    longitude + (i === 0 ? 0.004 : i === 1 ? 0.005 : -0.006),
                  ],
                  rating: 4.8,
                  reviewsCount: 950,
                  estDurationMinutes: 90,
                  currentQueueMinutes: 5,
                  crowdStatus: 'Moderate',
                  crowdPercentage: 45,
                  entryFee: {
                    amount: 0,
                    currency: data.currency || 'USD',
                    isFree: true,
                    ticketType: 'General Area',
                  },
                  openingHours: { open: '09:00 AM', close: '07:00 PM', status: 'Open' },
                  indoorOutdoor: 'Outdoor',
                  highlights: ['Local cultural point of interest', 'Accessible pedestrian route'],
                  bestTimeWindow: 'Morning or golden hour',
                  dressCodeOrTips: 'Comfortable footwear recommended.',
                  skipQueueTip: 'Visit early for relaxed pace.',
                }))
              : [
                  {
                    id: 'device-center',
                    name: `${cityName} Historic Promenade & Central Square`,
                    category: 'Heritage',
                    description: `The central cultural and heritage quarter of ${cityName}.`,
                    image:
                      'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=800&q=80',
                    coordinates: [latitude, longitude],
                    rating: 4.9,
                    reviewsCount: 2200,
                    estDurationMinutes: 120,
                    currentQueueMinutes: 0,
                    crowdStatus: 'Moderate',
                    crowdPercentage: 40,
                    entryFee: {
                      amount: 0,
                      currency: data.currency || 'USD',
                      isFree: true,
                      ticketType: 'Public District',
                    },
                    openingHours: { open: 'Open 24 Hours', close: '', status: 'Open' },
                    indoorOutdoor: 'Outdoor',
                    highlights: ['Central walking quarter', 'Local cafes & artisans'],
                    bestTimeWindow: 'Anytime during daylight',
                    dressCodeOrTips: 'Comfortable walking attire.',
                    skipQueueTip: 'Explore pedestrian avenues on foot.',
                  },
                ],
        };

        setDestinationsList((prev) => [
          dynamicDeviceDest,
          ...prev.filter((d) => d.id !== dynamicDeviceDest.id),
        ]);
        handleSelectDestination(dynamicDeviceDest);
        setLocationStatus('resolved');
      } catch (err) {
        console.error('Failed to resolve device location:', err);
        setLocationStatus('error');
      } finally {
        setIsLocatingDevice(false);
      }
    },
    [handleSelectDestination]
  );

  // Device Geolocation Handler: acquire device current location from browser
  const detectDeviceLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported');
      return;
    }

    setIsLocatingDevice(true);
    setLocationStatus('locating');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        adaptToCoordinates(position.coords.latitude, position.coords.longitude);
      },
      (err) => {
        console.warn('Device geolocation permission denied or unavailable:', err.message);
        setIsLocatingDevice(false);
        setLocationStatus(err.code === 1 ? 'denied' : 'error');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }, [adaptToCoordinates]);

  // Request device location on mount if user hasn't selected anything yet
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          adaptToCoordinates(position.coords.latitude, position.coords.longitude);
        },
        () => {
          // If denied, stay on curated default
          console.info('Initial device location check: permission pending or default retained.');
        },
        { timeout: 5000, maximumAge: 120000 }
      );
    }
  }, [adaptToCoordinates]);

  // Text-to-Speech audio guide helper with language code support
  const playAudio = useCallback((text: string, langCode?: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    if (langCode) {
      utterance.lang = langCode;
    }

    utterance.onstart = () => setIsPlayingAudio(true);
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  }, []);

  const stopAudio = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
  }, []);

  // Generate Personalized Itinerary via Backend (Gemini API)
  const handleGenerateItinerary = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: selectedDestination,
          preferences,
          environmentalContext: liveContext,
        }),
      });

      const data = await response.json();
      if (data.success && data.itinerary) {
        setActiveItinerary(data.itinerary);
        setOriginalItinerary(data.itinerary);
      }
    } catch (err) {
      console.error('Itinerary generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger real-time adaptation via Backend (Gemini API)
  const handleAdaptItinerary = async (disruption: {
    id: string;
    type: 'weather_rain' | 'traffic_jam' | 'attraction_closed' | 'crowd_surge' | 'running_late';
    title: string;
    description: string;
    severity?: 'critical' | 'warning' | 'advisory';
    suggestedAdjustment?: string;
    detectedAt?: string;
  }) => {
    setIsAdapting(true);
    const enrichedDisruption = {
      ...disruption,
      severity: disruption.severity || 'warning',
      detectedAt: disruption.detectedAt || new Date().toISOString(),
    };
    try {
      const response = await fetch('/api/adapt-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentItinerary: activeItinerary,
          disruption: enrichedDisruption,
          liveConditions: {
            ...liveContext,
            crowdPercentage: selectedDestination.liveConditions?.crowdPercentage || 50,
          },
          preferences,
        }),
      });

      const data = await response.json();
      if (data.success && data.adaptedItinerary) {
        setActiveItinerary(data.adaptedItinerary);
      }
    } catch (err) {
      console.error('Adaptation error:', err);
    } finally {
      setIsAdapting(false);
    }
  };

  // Reset to original itinerary
  const handleResetOriginalItinerary = () => {
    if (originalItinerary) {
      setActiveItinerary(originalItinerary);
    }
    setLiveContext((prev) => ({
      ...prev,
      simulatedDisruption: undefined,
      weather: { ...prev.weather, condition: 'Sunny', rainProb: 10 },
      traffic: { ...prev.traffic, level: 'Moderate', delayMinutes: 12 },
      crowdMultiplier: 1.0,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        destinations={destinationsList}
        selectedDestination={selectedDestination}
        onSelectDestination={handleSelectDestination}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onTabChange={setActiveTab}
        liveContext={liveContext}
        onOpenChat={() => setIsChatOpen(true)}
        isLocatingDevice={isLocatingDevice}
        onDetectDeviceLocation={detectDeviceLocation}
        onRequestDeviceLocation={detectDeviceLocation}
        locationStatus={locationStatus}
      />

      {/* Device Location Status Bar */}
      <div className="bg-white border-b border-slate-200 py-1.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            {isLocatingDevice ? (
              <div className="flex items-center gap-2 text-blue-600">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span className="font-medium">Connecting to GPS and adapting local intelligence...</span>
              </div>
            ) : selectedDestination.isDeviceLocation ? (
              <div className="flex items-center gap-2 text-emerald-800 font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>
                  Adapted to your device GPS location:{' '}
                  <strong className="text-emerald-950 font-bold">
                    {selectedDestination.name}, {selectedDestination.country}
                  </strong>
                </span>
                {deviceCoordinates && (
                  <span className="font-mono text-[11px] text-slate-500 hidden md:inline">
                    ({deviceCoordinates[0].toFixed(3)}°, {deviceCoordinates[1].toFixed(3)}°)
                  </span>
                )}
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200">
                  Live GPS Active
                </span>
              </div>
            ) : locationStatus === 'denied' ? (
              <div className="flex items-center gap-2 text-amber-700">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                <span>Browser device location access was not granted.</span>
                <button
                  type="button"
                  onClick={detectDeviceLocation}
                  className="text-emerald-700 underline font-semibold hover:text-emerald-800 cursor-pointer"
                >
                  Retry Device GPS
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  Viewing destination: <strong>{selectedDestination.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={detectDeviceLocation}
                  className="text-emerald-700 underline font-semibold hover:text-emerald-800 ml-1 cursor-pointer flex items-center gap-1"
                >
                  <Radio className="w-3 h-3 text-emerald-600" />
                  <span>Switch to my device location</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto text-[11px] text-slate-500">
            <button
              type="button"
              onClick={() => setActiveTab('language')}
              className={`flex items-center gap-1 hover:text-emerald-700 font-medium cursor-pointer ${
                activeTab === 'language' ? 'text-emerald-700 font-bold' : ''
              }`}
            >
              <Languages className="w-3.5 h-3.5 text-emerald-600" />
              <span>{selectedDestination.localLanguage?.name || 'Local Language'} Assistant</span>
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setActiveTab('responsible')}
              className={`flex items-center gap-1 hover:text-teal-700 font-medium cursor-pointer ${
                activeTab === 'responsible' ? 'text-teal-700 font-bold' : ''
              }`}
            >
              <Leaf className="w-3.5 h-3.5 text-teal-600" />
              <span>Responsible Tourism</span>
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={detectDeviceLocation}
              disabled={isLocatingDevice}
              title="Refresh GPS location"
              className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isLocatingDevice ? 'animate-spin text-blue-500' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Environmental Context & Live Alert Ribbon */}
      <LiveContextBar
        destination={selectedDestination}
        liveContext={liveContext}
        onUpdateContext={setLiveContext}
        onTriggerDisruption={(type) => {
          setActiveTab('adapt');
          const disruptionMap = {
            weather_rain: {
              id: `alert-rain-${Date.now()}`,
              type: 'weather_rain' as const,
              title: 'Sudden Heavy Rainstorm (85% Precipitation)',
              description: 'Heavy precipitation incoming. Outdoor attractions and walkways are slippery.',
              suggestedAdjustment: 'Reroute to covered museums and royal indoor galleries.',
            },
            traffic_jam: {
              id: `alert-traffic-${Date.now()}`,
              type: 'traffic_jam' as const,
              title: 'Severe Arterial Traffic (+45 mins delay)',
              description: 'Major transit corridor congested.',
              suggestedAdjustment: 'Reroute via rapid underground rail and nearby pedestrian avenues.',
            },
            attraction_closed: {
              id: `alert-closed-${Date.now()}`,
              type: 'attraction_closed' as const,
              title: 'Monument Closed for State VIP Reception',
              description: 'Temporarily closed for diplomatic visit.',
              suggestedAdjustment: 'Substitute with adjacent historical observatory.',
            },
            crowd_surge: {
              id: `alert-crowd-${Date.now()}`,
              type: 'crowd_surge' as const,
              title: '90-Minute Unplanned Queue Surge at Ticket Turnstile',
              description: 'Tour groups arrived simultaneously.',
              suggestedAdjustment: 'Issue fast-track QR bypass passes or shift visit to golden hour.',
            },
          };
          handleAdaptItinerary(disruptionMap[type]);
        }}
        onClearDisruption={handleResetOriginalItinerary}
      />

      {/* Main Screen Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'discover' && (
          <DiscoverView
            destination={selectedDestination}
            onSelectAttraction={(attr: Attraction) => {
              setActiveTab('plan');
            }}
            onStartPlanning={() => setActiveTab('plan')}
            onPlayAudio={playAudio}
            isPlayingAudio={isPlayingAudio}
            onDetectDeviceLocation={detectDeviceLocation}
            isLocatingDevice={isLocatingDevice}
            locationStatus={locationStatus}
            deviceCoordinates={deviceCoordinates}
            onSelectCustomCoordinates={(lat, lng, label) => adaptToCoordinates(lat, lng, label)}
            onNavigateToTab={(tab) => setActiveTab(tab as any)}
          />
        )}

        {activeTab === 'plan' && (
          <PlanView
            destination={selectedDestination}
            preferences={preferences}
            onUpdatePreferences={(p) => setPreferences((prev) => ({ ...prev, ...p }))}
            liveContext={liveContext}
            onUpdateLiveContext={setLiveContext}
            onGenerateItinerary={handleGenerateItinerary}
            isGenerating={isGenerating}
            activeItinerary={activeItinerary}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onPlayAudio={playAudio}
          />
        )}

        {activeTab === 'know' && (
          <KnowBeforeYouGoView
            destination={selectedDestination}
            onPlayAudio={playAudio}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'navigate' && (
          <NavigateView
            destination={selectedDestination}
            itinerary={activeItinerary}
            onPlayAudio={playAudio}
            isPlayingAudio={isPlayingAudio}
            onStopAudio={stopAudio}
            onNavigateToAdapt={() => setActiveTab('adapt')}
          />
        )}

        {activeTab === 'adapt' && (
          <AdaptView
            destination={selectedDestination}
            itinerary={activeItinerary}
            originalItinerary={originalItinerary}
            liveContext={liveContext}
            onAdaptItinerary={handleAdaptItinerary}
            isAdapting={isAdapting}
            onApplyAdaptedItinerary={() => {
              setActiveTab('navigate');
            }}
            onResetOriginalItinerary={handleResetOriginalItinerary}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {/* Feature: Local Language Assistant */}
        {activeTab === 'language' && (
          <LocalLanguageAssistantView
            destination={selectedDestination}
            onPlayAudio={playAudio}
            isPlayingAudio={isPlayingAudio}
            onStopAudio={stopAudio}
          />
        )}

        {/* Feature: Responsible Tourism */}
        {activeTab === 'responsible' && (
          <ResponsibleTourismView
            destination={selectedDestination}
          />
        )}
      </main>

      {/* Travel Assistant Chat Drawer */}
      <TravelAssistantDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        destination={selectedDestination}
        itinerary={activeItinerary}
        liveContext={liveContext}
        onPlayAudio={playAudio}
        onNavigateToTab={(tab) => setActiveTab(tab as any)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-2">
          <div className="w-5 h-5 rounded-md bg-emerald-600 flex items-center justify-center text-white font-bold text-[10px]">
            Y
          </div>
          <span className="font-bold text-slate-900 font-heading">Yatra AI</span>
          <span>• Smart Travel Guide for Context-Aware Tourism</span>
        </div>
        <p className="text-slate-400">
          DISCOVER → PLAN → KNOW BEFORE YOU GO → NAVIGATE → ADAPT • LOCAL LANGUAGE • RESPONSIBLE TOURISM
        </p>
      </footer>
    </div>
  );
}
