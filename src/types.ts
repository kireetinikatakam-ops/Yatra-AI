export type TravelStyle =
  | 'Relaxed Explorer'
  | 'Fast-Paced Sightseer'
  | 'Cultural & Heritage'
  | 'Foodie Trail'
  | 'Nature & Serenity'
  | 'Adventure & Active';

export type PartyType = 'Solo' | 'Couple' | 'Family with Kids' | 'Group of Friends';

export type BudgetTier = 'Backpacker ($)' | 'Moderate ($$)' | 'Luxury ($$$)';

export interface Attraction {
  id: string;
  name: string;
  category: 'Heritage' | 'Culinary' | 'Nature' | 'Spiritual' | 'Culture' | 'Shopping' | 'Adventure';
  description: string;
  image: string;
  coordinates: [number, number]; // [lat, lng]
  rating: number;
  reviewsCount: number;
  estDurationMinutes: number;
  currentQueueMinutes: number;
  crowdStatus: 'Low' | 'Moderate' | 'High' | 'Extreme';
  crowdPercentage: number;
  entryFee: {
    amount: number;
    currency: string;
    isFree: boolean;
    ticketType: string;
  };
  openingHours: {
    open: string;
    close: string;
    status: 'Open' | 'Closed' | 'Closing Soon' | 'Maintenance';
  };
  indoorOutdoor: 'Indoor' | 'Outdoor' | 'Mixed';
  highlights: string[];
  bestTimeWindow: string;
  dressCodeOrTips: string;
  skipQueueTip: string;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  region: string;
  tagline: string;
  description: string;
  coverImage: string;
  tags: string[];
  coordinates: [number, number];
  rating: number;
  reviewsCount: number;
  bestSeason: string;
  avgDailyCost: number;
  currency: string;
  liveConditions: {
    weather: {
      temp: number;
      condition: 'Sunny' | 'Rainy' | 'Cloudy' | 'Extreme Heat' | 'Pleasant';
      icon: string;
      humidity: number;
      rainProb: number;
      airQuality: string;
    };
    trafficIndex: 'Light' | 'Moderate' | 'Heavy' | 'Gridlock';
    crowdLevel: 'Low' | 'Moderate' | 'High' | 'Peak Surge';
    crowdPercentage: number;
    queueAlert: string;
  };
  localLanguage: {
    name: string;
    code: string;
    script: string;
    nativeName: string;
    commonGreeting: string;
  };
  isDeviceLocation?: boolean;
  attractions: Attraction[];
}

export interface TripPreferences {
  destinationId: string;
  travelStyle: TravelStyle;
  partyType: PartyType;
  budgetTier: BudgetTier;
  budgetAmount: number;
  currency: string;
  daysCount: number;
  startTime: string; // e.g. "08:30"
  endTime: string; // e.g. "20:00"
  interests: string[];
  dietaryNeeds: string[];
  mobilityNeeds: string;
  hotelLocation?: string;
}

export interface LiveEnvironmentalContext {
  weather: {
    condition: 'Sunny' | 'Rainy / Storm' | 'Extreme Heat' | 'Pleasant / Cool';
    temp: number;
    rainProb: number;
    advisory?: string;
  };
  traffic: {
    level: 'Light' | 'Moderate' | 'Heavy Gridlock';
    delayMinutes: number;
    advisory?: string;
  };
  crowdMultiplier: number;
  activeAlerts: string[];
  simulatedDisruption?: {
    id: string;
    type: 'weather_rain' | 'traffic_jam' | 'attraction_closed' | 'crowd_surge' | 'running_late';
    title: string;
    description: string;
    suggestedAdjustment: string;
    timestamp: string;
  };
}

export interface TransitInfo {
  mode: 'Walk' | 'Auto-Rickshaw / Taxi' | 'Metro / Transit' | 'Drive';
  durationMinutes: number;
  distanceKm: number;
  notes: string;
  trafficStatus: 'Clear' | 'Moderate' | 'Heavy';
}

export interface ItineraryStop {
  id: string;
  attractionId: string;
  name: string;
  category: string;
  arrivalTime: string;
  departureTime: string;
  durationMinutes: number;
  indoorOutdoor: 'Indoor' | 'Outdoor' | 'Mixed';
  coordinates: [number, number];
  queueEstimateMinutes: number;
  image?: string;
  transitFromPrevious?: TransitInfo;
  whyRecommended: string;
  localProTip: string;
  costEstimate: number;
  audioGuideScript?: string;
  status: 'upcoming' | 'current' | 'completed' | 'skipped' | 'swapped';
  isAdaptedReplacement?: boolean;
  replacementReason?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  theme: string;
  stops: ItineraryStop[];
  dailyEstCost: number;
  walkingDistanceKm: number;
}

export interface Itinerary {
  id: string;
  destinationId: string;
  title: string;
  summary: string;
  generatedAt: string;
  totalDays: number;
  days: ItineraryDay[];
  totalEstCost: number;
  currency: string;
  isAdapted?: boolean;
  adaptationLog?: {
    disruptionReason: string;
    changesApplied: string[];
    timeSavedMinutes: number;
    comfortScoreBoost: number;
    timestamp: string;
  };
}

export interface KnowBeforeYouGoData {
  culturalEtiquette: string[];
  dressCodeRules: string[];
  localScamsAndSafety: string[];
  ticketHacks: string[];
  hourlyCrowdForecast: { hour: string; crowdLevel: number; queueWait: number }[];
  packingEssentials: string[];
  emergencyNumbers: { label: string; number: string }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedActions?: string[];
}

export interface TranslationResult {
  id: string;
  englishPhrase: string;
  localText: string;
  phonetic: string;
  meaning: string;
  etiquetteTip?: string;
  targetLanguage: string;
  languageCode: string;
  timestamp: string;
  category?: string;
}

export interface QuickPhrase {
  id: string;
  category: 'Directions' | 'Prices & Shopping' | 'Assistance & Emergency' | 'Dining & Food' | 'Courtesies';
  english: string;
  iconName: string;
  contextNote: string;
}

export interface DeviceLocationInfo {
  lat: number;
  lng: number;
  accuracy?: number;
  cityName: string;
  countryName: string;
  regionName?: string;
  source: 'gps' | 'network' | 'ip' | 'resolving';
  localLanguage: {
    name: string;
    code: string;
    script: string;
    nativeName: string;
    commonGreeting: string;
  };
  lastUpdated: string;
}

export interface ResponsibleTourismPillar {
  id: string;
  title: string;
  icon: string;
  description: string;
  keyPractices: string[];
  impactMetric: string;
  doAndDont: { do: string; dont: string }[];
}

