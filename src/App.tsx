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
  X
} from 'lucide-react';

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function loadCompletedStopIds(destId: string): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(`yatra-completed-stops-${destId}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCompletedStopIds(destId: string, itinerary: Itinerary) {
  try {
    const map: Record<string, boolean> = {};
    itinerary.days.forEach((d) => {
      d.stops.forEach((s) => {
        if (s.status === 'completed') {
          map[s.attractionId || s.id] = true;
        }
      });
    });
    localStorage.setItem(`yatra-completed-stops-${destId}`, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

function applyPersistedCompletions(destId: string, itinerary: Itinerary): Itinerary {
  const completedMap = loadCompletedStopIds(destId);
  return {
    ...itinerary,
    days: itinerary.days.map((day) => ({
      ...day,
      stops: day.stops.map((stop) => ({
        ...stop,
        status: completedMap[stop.attractionId || stop.id] ? 'completed' : stop.status,
      })),
    })),
  };
}

function createDefaultItineraryForDestination(dest: Destination): Itinerary {
  if (DEFAULT_ITINERARIES[dest.id]) {
    return applyPersistedCompletions(dest.id, DEFAULT_ITINERARIES[dest.id]);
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
    whyRecommended: `Curated key sight in ${dest.name} featuring rich local heritage.`,
    localProTip: attr.skipQueueTip || attr.dressCodeOrTips || 'Visit during daylight for best views.',
    audioGuideScript: `Welcome to ${attr.name}. ${attr.description}`,
    status: 'upcoming' as const,
    transitFromPrevious:
      i > 0
        ? {
            mode: 'Auto-Rickshaw / Taxi' as const,
            durationMinutes: 15,
            distanceKm: 2.5,
            notes: `Transit through ${dest.name} center`,
            trafficStatus: 'Moderate' as const,
          }
        : undefined,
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
    whyRecommended: `Discovery stop in ${dest.name} balancing culture and neighborhood vibe.`,
    localProTip: attr.skipQueueTip || 'Take your time to explore surrounding streets.',
    audioGuideScript: `Exploring ${attr.name}, an iconic part of ${dest.name}.`,
    status: 'upcoming' as const,
    transitFromPrevious:
      i > 0
        ? {
            mode: 'Auto-Rickshaw / Taxi' as const,
            durationMinutes: 15,
            distanceKm: 2.0,
            notes: `Transit across ${dest.name}`,
            trafficStatus: 'Moderate' as const,
          }
        : undefined,
  }));

  const baseItinerary: Itinerary = {
    id: `itinerary-${dest.id}`,
    destinationId: dest.id,
    title: `${dest.name} Context-Aware Discovery`,
    summary: `Curated context-aware explorer for ${dest.name}, designed with live environmental timing, manageable queues, and local cultural immersion.`,
    generatedAt: new Date().toISOString(),
    totalDays: day2Stops.length > 0 ? 2 : 1,
    totalEstCost: (dest.avgDailyCost || 60) * (day2Stops.length > 0 ? 2 : 1),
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
      ...(day2Stops.length > 0
        ? [
            {
              dayNumber: 2,
              dateLabel: 'Day 2: Local Art, Neighborhoods & Vistas',
              theme: 'Culture & Scenic Exploration',
              dailyEstCost: dest.avgDailyCost || 60,
              walkingDistanceKm: 3.9,
              stops: day2Stops,
            },
          ]
        : []),
    ],
  };

  return applyPersistedCompletions(dest.id, baseItinerary);
}

export default function App() {
  const [destinationsList, setDestinationsList] = useState<Destination[]>(DESTINATIONS);
  const [selectedDestination, setSelectedDestination] = useState<Destination>(DESTINATIONS[0]);
  const [activeTab, setActiveTab] = useState<NavTabType>('discover');

  // Device Geolocation & Global Search State
  const [isLocatingDevice, setIsLocatingDevice] = useState(false);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'locating' | 'resolved' | 'denied' | 'error' | 'unsupported'
  >('idle');
  const [deviceCoordinates, setDeviceCoordinates] = useState<[number, number] | null>(null);
  const [isSearchingDestination, setIsSearchingDestination] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Trip Preferences aligned cleanly with TripPreferences interface
  const [preferences, setPreferences] = useState<TripPreferences>({
    destinationId: DESTINATIONS[0].id,
    travelStyle: 'Cultural & Heritage',
    partyType: 'Couple',
    budgetTier: 'Moderate ($$)',
    budgetAmount: DESTINATIONS[0].avgDailyCost * 2,
    currency: DESTINATIONS[0].currency,
    daysCount: 2,
    startTime: '08:30',
    endTime: '20:30',
    interests: ['Architecture', 'Royal Palaces', 'Street Photography'],
    dietaryNeeds: ['Vegetarian'],
    mobilityNeeds: '',
  });

  // Live Environmental Context
  const [liveContext, setLiveContext] = useState<LiveEnvironmentalContext>({
    weather: {
      temp: DESTINATIONS[0].liveConditions.weather.temp,
      condition: 'Sunny',
      rainProb: DESTINATIONS[0].liveConditions.weather.rainProb,
    },
    traffic: {
      level: 'Moderate',
      delayMinutes: 12,
    },
    crowdMultiplier: 1.0,
    activeAlerts: [DESTINATIONS[0].liveConditions.queueAlert],
  });

  // Active & Baseline Itineraries
  const [activeItinerary, setActiveItinerary] = useState<Itinerary>(() =>
    createDefaultItineraryForDestination(DESTINATIONS[0])
  );
  const [originalItinerary, setOriginalItinerary] = useState<Itinerary | null>(() =>
    createDefaultItineraryForDestination(DESTINATIONS[0])
  );

  // Generation / Adaptation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isAdapting, setIsAdapting] = useState(false);

  // Chat Assistant Drawer
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Text-to-Speech state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Hydrate real live weather from backend Open-Meteo proxy when switching destination
  const refreshLiveWeather = useCallback(async (dest: Destination) => {
    try {
      const [lat, lng] = dest.coordinates;
      const res = await fetch(`/api/live-weather?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      if (data.success && data.weather) {
        const w = data.weather;
        setLiveContext((prev) => ({
          ...prev,
          weather: {
            temp: w.temp,
            condition:
              w.condition === 'Rainy'
                ? 'Rainy / Storm'
                : w.condition === 'Extreme Heat'
                ? 'Extreme Heat'
                : w.condition === 'Pleasant'
                ? 'Pleasant / Cool'
                : 'Sunny',
            rainProb: w.rainProb,
          },
        }));
      }
    } catch {
      // Keep baseline weather if live fetch unavailable
    }
  }, []);

  // Destination switch handler
  const handleSelectDestination = useCallback(
    (dest: Destination) => {
      setSelectedDestination(dest);
      setPreferences((prev) => ({
        ...prev,
        destinationId: dest.id,
        currency: dest.currency,
        budgetAmount: (dest.avgDailyCost || 85) * prev.daysCount,
      }));

      setLiveContext({
        weather: {
          temp: dest.liveConditions?.weather?.temp ?? 24,
          condition:
            dest.liveConditions?.weather?.condition === 'Rainy'
              ? 'Rainy / Storm'
              : dest.liveConditions?.weather?.condition === 'Extreme Heat'
              ? 'Extreme Heat'
              : 'Sunny',
          rainProb: dest.liveConditions?.weather?.rainProb ?? 10,
        },
        traffic: {
          level:
            dest.liveConditions?.trafficIndex === 'Heavy' ||
            dest.liveConditions?.trafficIndex === 'Gridlock'
              ? 'Heavy Gridlock'
              : dest.liveConditions?.trafficIndex === 'Light'
              ? 'Light'
              : 'Moderate',
          delayMinutes:
            dest.liveConditions?.trafficIndex === 'Heavy' ||
            dest.liveConditions?.trafficIndex === 'Gridlock'
              ? 40
              : 12,
        },
        crowdMultiplier: (dest.liveConditions?.crowdPercentage || 50) > 60 ? 1.25 : 1.0,
        activeAlerts: [dest.liveConditions?.queueAlert || 'Live conditions normal.'],
      });

      const itin = createDefaultItineraryForDestination(dest);
      setActiveItinerary(itin);
      setOriginalItinerary(itin);
      setGenerationError(null);

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsPlayingAudio(false);
      }

      refreshLiveWeather(dest);
    },
    [refreshLiveWeather]
  );

  // Fetch live weather for initial destination on mount
  useEffect(() => {
    refreshLiveWeather(DESTINATIONS[0]);
  }, [refreshLiveWeather]);

  // Adapt to specific GPS coordinates via /api/resolve-device-location
  const adaptToCoordinates = useCallback(
    async (latitude: number, longitude: number, label?: string) => {
      setDeviceCoordinates([latitude, longitude]);
      setIsLocatingDevice(true);
      setLocationStatus('locating');

      let closestCurated: Destination | null = null;
      let minDistanceKm = Infinity;

      for (const dest of DESTINATIONS) {
        const dist = getDistanceKm(latitude, longitude, dest.coordinates[0], dest.coordinates[1]);
        if (dist < minDistanceKm) {
          minDistanceKm = dist;
          closestCurated = dest;
        }
      }

      if (closestCurated && minDistanceKm < 60) {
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
        showToast(`Adapted to ${enhancedDest.name}`);
        return;
      }

      try {
        const res = await fetch('/api/resolve-device-location', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: latitude, lng: longitude, label }),
        });

        const data = await res.json();
        if (data.success && data.destination) {
          const resolvedDest: Destination = {
            ...data.destination,
            isDeviceLocation: true,
          };
          setDestinationsList((prev) => [
            resolvedDest,
            ...prev.filter((d) => d.id !== resolvedDest.id),
          ]);
          handleSelectDestination(resolvedDest);
          setLocationStatus('resolved');
          showToast(`Loaded real places in ${resolvedDest.name}, ${resolvedDest.country}`);
        } else {
          setLocationStatus('error');
        }
      } catch (err) {
        console.error('Failed to resolve device location:', err);
        setLocationStatus('error');
      } finally {
        setIsLocatingDevice(false);
      }
    },
    [handleSelectDestination, showToast]
  );

  // Global Destination Search Handler (any city in the world)
  const handleSearchDestination = useCallback(
    async (query: string) => {
      const cleaned = query.trim();
      if (!cleaned) return;

      // Check local catalog first for instant switch
      const localMatch = destinationsList.find(
        (d) =>
          d.name.toLowerCase() === cleaned.toLowerCase() ||
          `${d.name}, ${d.country}`.toLowerCase() === cleaned.toLowerCase()
      );
      if (localMatch) {
        handleSelectDestination(localMatch);
        setSearchError(null);
        showToast(`Switched to ${localMatch.name}`);
        return;
      }

      setIsSearchingDestination(true);
      setSearchError(null);
      try {
        const res = await fetch('/api/search-destination', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: cleaned }),
        });
        const data = await res.json();
        if (!res.ok || !data.success || !data.destination) {
          setSearchError(data.error || `Could not find "${cleaned}". Try a city name like "Cairo" or "Seoul".`);
          return;
        }
        const searchedDest: Destination = data.destination;
        setDestinationsList((prev) => [
          searchedDest,
          ...prev.filter((d) => d.id !== searchedDest.id),
        ]);
        handleSelectDestination(searchedDest);
        showToast(`Explored ${searchedDest.name}, ${searchedDest.country} with real photos!`);
      } catch (err) {
        console.error('Global city search error:', err);
        setSearchError('Search service temporarily unavailable. Please try again.');
      } finally {
        setIsSearchingDestination(false);
      }
    },
    [destinationsList, handleSelectDestination, showToast]
  );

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

  // Text-to-Speech helper with best matching language voice
  const playAudio = useCallback((text: string, langCode?: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    if (langCode) {
      utterance.lang = langCode;
      const voices = window.speechSynthesis.getVoices();
      const baseLang = langCode.split('-')[0].toLowerCase();
      const exactVoice = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
      const baseVoice = voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
      if (exactVoice) utterance.voice = exactVoice;
      else if (baseVoice) utterance.voice = baseVoice;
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

  // Add Attraction directly into Itinerary (from Discover or Plan)
  const handleAddAttractionToPlan = useCallback(
    (attr: Attraction, targetDayNumber = 1) => {
      setActiveItinerary((prev) => {
        const alreadyExists = prev.days.some((d) =>
          d.stops.some(
            (s) =>
              s.attractionId === attr.id ||
              s.name.toLowerCase() === attr.name.toLowerCase()
          )
        );
        if (alreadyExists) {
          showToast(`${attr.name} is already in your itinerary.`);
          return prev;
        }

        const updatedDays = prev.days.map((day) => {
          if (day.dayNumber !== targetDayNumber) return day;
          const newStop: ItineraryStop = {
            id: `stop-custom-${attr.id}-${Date.now()}`,
            attractionId: attr.id,
            name: attr.name,
            category: attr.category,
            arrivalTime: day.stops.length === 0 ? '09:30 AM' : '04:30 PM',
            departureTime: day.stops.length === 0 ? '11:00 AM' : '06:00 PM',
            durationMinutes: attr.estDurationMinutes || 90,
            indoorOutdoor: attr.indoorOutdoor,
            coordinates: attr.coordinates,
            queueEstimateMinutes: attr.currentQueueMinutes || 10,
            image: attr.image,
            whyRecommended: attr.description,
            localProTip: attr.skipQueueTip || attr.dressCodeOrTips || 'Visit during golden hour.',
            costEstimate: attr.entryFee?.amount || 0,
            audioGuideScript: `Welcome to ${attr.name}. ${attr.description}`,
            status: 'upcoming',
          };
          const stops = [...day.stops, newStop];
          return {
            ...day,
            stops,
            dailyEstCost: day.dailyEstCost + (newStop.costEstimate || 0),
          };
        });

        const totalEstCost = updatedDays.reduce((sum, d) => sum + d.dailyEstCost, 0);
        showToast(`Added ${attr.name} to Day ${targetDayNumber}`);
        return { ...prev, days: updatedDays, totalEstCost };
      });
    },
    [showToast]
  );

  // View specific attraction on Live Navigation Map
  const handleViewAttractionOnMap = useCallback(
    (attr: Attraction) => {
      handleAddAttractionToPlan(attr, 1);
      setActiveTab('navigate');
    },
    [handleAddAttractionToPlan]
  );

  // Toggle Stop Completion Status (syncs persistently with Budget Tracker & Navigate progress)
  const handleToggleStopStatus = useCallback(
    (dayNumber: number, stopId: string) => {
      setActiveItinerary((prev) => {
        const updated: Itinerary = {
          ...prev,
          days: prev.days.map((d) =>
            d.dayNumber !== dayNumber
              ? d
              : {
                  ...d,
                  stops: d.stops.map((s) =>
                    s.id === stopId
                      ? {
                          ...s,
                          status: s.status === 'completed' ? 'upcoming' : 'completed',
                        }
                      : s
                  ),
                }
          ),
        };
        saveCompletedStopIds(selectedDestination.id, updated);
        return updated;
      });
    },
    [selectedDestination.id]
  );

  // Move Stop Up / Down in PlanView
  const handleMoveStop = useCallback(
    (dayNumber: number, index: number, direction: 'up' | 'down') => {
      setActiveItinerary((prev) => {
        const updatedDays = prev.days.map((day) => {
          if (day.dayNumber !== dayNumber) return day;
          const targetIdx = direction === 'up' ? index - 1 : index + 1;
          if (targetIdx < 0 || targetIdx >= day.stops.length) return day;
          const nextStops = [...day.stops];
          const [moved] = nextStops.splice(index, 1);
          nextStops.splice(targetIdx, 0, moved);
          return { ...day, stops: nextStops };
        });
        return { ...prev, days: updatedDays };
      });
    },
    []
  );

  // Remove Stop in PlanView
  const handleRemoveStop = useCallback((dayNumber: number, stopId: string) => {
    setActiveItinerary((prev) => {
      const updatedDays = prev.days.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        const removed = day.stops.find((s) => s.id === stopId);
        const stops = day.stops.filter((s) => s.id !== stopId);
        return {
          ...day,
          stops,
          dailyEstCost: Math.max(0, day.dailyEstCost - (removed?.costEstimate || 0)),
        };
      });
      const totalEstCost = updatedDays.reduce((sum, d) => sum + d.dailyEstCost, 0);
      return { ...prev, days: updatedDays, totalEstCost };
    });
  }, []);

  // Generate Personalized Itinerary via Backend
  const handleGenerateItinerary = async () => {
    setIsGenerating(true);
    setGenerationError(null);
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
        const synced = applyPersistedCompletions(selectedDestination.id, data.itinerary);
        setActiveItinerary(synced);
        setOriginalItinerary(synced);
        showToast(`Generated ${synced.totalDays}-day itinerary for ${selectedDestination.name}`);
      } else {
        setGenerationError(data.error || 'Could not generate itinerary right now.');
      }
    } catch (err) {
      console.error('Itinerary generation error:', err);
      setGenerationError('Network error while generating itinerary. Please retry.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger real-time adaptation via Backend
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

    // Immediately reflect disruption in LiveContextBar
    setLiveContext((prev) => ({
      ...prev,
      weather:
        disruption.type === 'weather_rain'
          ? { ...prev.weather, condition: 'Rainy / Storm', rainProb: 85 }
          : prev.weather,
      traffic:
        disruption.type === 'traffic_jam'
          ? { level: 'Heavy Gridlock', delayMinutes: 45 }
          : prev.traffic,
      crowdMultiplier: disruption.type === 'crowd_surge' ? 1.5 : prev.crowdMultiplier,
      simulatedDisruption: {
        id: enrichedDisruption.id,
        type: enrichedDisruption.type,
        title: enrichedDisruption.title,
        description: enrichedDisruption.description,
        suggestedAdjustment: enrichedDisruption.suggestedAdjustment || '',
        timestamp: new Date().toISOString(),
      },
    }));

    try {
      const response = await fetch('/api/adapt-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: selectedDestination,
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
        showToast(`Itinerary adapted for ${disruption.title}`);
      }
    } catch (err) {
      console.error('Adaptation error:', err);
    } finally {
      setIsAdapting(false);
    }
  };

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
    showToast('Restored baseline itinerary & normal conditions');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <Navbar
        destinations={destinationsList}
        selectedDestination={selectedDestination}
        onSelectDestination={handleSelectDestination}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onTabChange={setActiveTab}
        liveContext={liveContext}
        isAdapted={Boolean(activeItinerary.isAdapted)}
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
                <span className="font-medium">Connecting to GPS and loading real local places...</span>
              </div>
            ) : selectedDestination.isDeviceLocation ? (
              <div className="flex items-center gap-2 text-emerald-800 font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>
                  Adapted to your GPS location:{' '}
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
                  Viewing destination: <strong>{selectedDestination.name}, {selectedDestination.country}</strong>
                </span>
                <button
                  type="button"
                  onClick={detectDeviceLocation}
                  className="text-emerald-700 underline font-semibold hover:text-emerald-800 ml-1 cursor-pointer flex items-center gap-1"
                >
                  <Radio className="w-3 h-3 text-emerald-600" />
                  <span>Use my GPS location</span>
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

      {/* Live Environmental Context Ribbon */}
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
              description: 'Heavy precipitation incoming. Outdoor walkways are slippery.',
              suggestedAdjustment: 'Reroute to covered museums and indoor heritage galleries.',
            },
            traffic_jam: {
              id: `alert-traffic-${Date.now()}`,
              type: 'traffic_jam' as const,
              title: 'Severe Arterial Traffic (+45 mins delay)',
              description: 'Major transit corridor congested.',
              suggestedAdjustment: 'Reroute via rapid transit and walkable nearby clusters.',
            },
            attraction_closed: {
              id: `alert-closed-${Date.now()}`,
              type: 'attraction_closed' as const,
              title: 'Monument Closed for State Reception',
              description: 'Temporarily closed for official event.',
              suggestedAdjustment: 'Substitute with nearby premier cultural gallery.',
            },
            crowd_surge: {
              id: `alert-crowd-${Date.now()}`,
              type: 'crowd_surge' as const,
              title: '90-Minute Unplanned Queue Surge',
              description: 'Tour buses arrived simultaneously.',
              suggestedAdjustment: 'Shift outdoor stop to twilight and prioritize low-queue sights.',
            },
          };
          handleAdaptItinerary(disruptionMap[type]);
        }}
        onClearDisruption={handleResetOriginalItinerary}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'discover' && (
          <DiscoverView
            destination={selectedDestination}
            activeItinerary={activeItinerary}
            onSelectAttraction={(attr: Attraction) => {
              handleAddAttractionToPlan(attr, 1);
              setActiveTab('plan');
            }}
            onAddAttractionToPlan={(attr: Attraction) => handleAddAttractionToPlan(attr, 1)}
            onViewAttractionOnMap={handleViewAttractionOnMap}
            onStartPlanning={() => setActiveTab('plan')}
            onPlayAudio={playAudio}
            isPlayingAudio={isPlayingAudio}
            onDetectDeviceLocation={detectDeviceLocation}
            isLocatingDevice={isLocatingDevice}
            locationStatus={locationStatus}
            deviceCoordinates={deviceCoordinates}
            onSelectCustomCoordinates={(lat, lng, label) => adaptToCoordinates(lat, lng, label)}
            onSearchDestination={handleSearchDestination}
            isSearchingDestination={isSearchingDestination}
            searchError={searchError}
            onNavigateToTab={(tab) => setActiveTab(tab as NavTabType)}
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
            generationError={generationError}
            activeItinerary={activeItinerary}
            onToggleStopStatus={handleToggleStopStatus}
            onMoveStop={handleMoveStop}
            onRemoveStop={handleRemoveStop}
            onAddAttractionToDay={handleAddAttractionToPlan}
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
            deviceCoordinates={deviceCoordinates}
            onToggleStopStatus={handleToggleStopStatus}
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
              showToast('Adapted route confirmed for navigation!');
              setActiveTab('navigate');
            }}
            onResetOriginalItinerary={handleResetOriginalItinerary}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'language' && (
          <LocalLanguageAssistantView
            destination={selectedDestination}
            onPlayAudio={playAudio}
            isPlayingAudio={isPlayingAudio}
            onStopAudio={stopAudio}
          />
        )}

        {activeTab === 'responsible' && (
          <ResponsibleTourismView
            destination={selectedDestination}
            activeItinerary={activeItinerary}
          />
        )}
      </main>

      <TravelAssistantDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        destination={selectedDestination}
        itinerary={activeItinerary}
        liveContext={liveContext}
        onPlayAudio={playAudio}
        onNavigateToTab={(tab) => setActiveTab(tab as NavTabType)}
      />

      {/* Non-blocking Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-emerald-500/40 flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white ml-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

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
