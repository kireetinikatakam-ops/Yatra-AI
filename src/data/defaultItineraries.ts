import { Itinerary } from '../types';

export const DEFAULT_ITINERARIES: Record<string, Itinerary> = {
  jaipur: {
    id: 'itinerary-jaipur-1',
    destinationId: 'jaipur',
    title: 'Royal Heritage & Culinary Trail of Jaipur',
    summary:
      'A context-optimized 2-day royal exploration designed to avoid midday heat, beat fort ticket queues, and experience golden hour sunset over the Pink City.',
    generatedAt: new Date().toISOString(),
    totalDays: 2,
    totalEstCost: 78,
    currency: 'USD',
    isAdapted: false,
    days: [
      {
        dayNumber: 1,
        dateLabel: 'Day 1: Fortresses & Royal Palaces',
        theme: 'Hilltop Forts & Sunset Panorama',
        dailyEstCost: 42,
        walkingDistanceKm: 6.2,
        stops: [
          {
            id: 'stop-1',
            attractionId: 'amber-fort',
            name: 'Amber (Amer) Palace & Fort',
            category: 'Heritage',
            arrivalTime: '08:15 AM',
            departureTime: '11:00 AM',
            durationMinutes: 165,
            indoorOutdoor: 'Mixed',
            coordinates: [26.9855, 75.8513],
            queueEstimateMinutes: 15,
            costEstimate: 6,
            whyRecommended:
              'Scheduled early morning to beat the massive 10:30 AM tour bus congestion and avoid the scorching sun on stone ramparts.',
            localProTip:
              'Enter the Sheesh Mahal mirror chamber when morning sun rays illuminate the inlaid concave mirrors with natural sparkles.',
            audioGuideScript:
              'Welcome to Amer Fort, built by Raja Man Singh in 1592. Notice how the ramparts weave like a serpentine dragon along the rugged Aravalli ridges...',
            status: 'upcoming',
          },
          {
            id: 'stop-2',
            attractionId: 'anokhi-museum',
            name: 'Anokhi Museum of Hand Printing',
            category: 'Culture',
            arrivalTime: '11:20 AM',
            departureTime: '12:30 PM',
            durationMinutes: 70,
            indoorOutdoor: 'Indoor',
            coordinates: [26.9912, 75.8543],
            image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Anokhi_Museum_of_Hand_Printing.jpg/960px-Anokhi_Museum_of_Hand_Printing.jpg',
            queueEstimateMinutes: 0,
            transitFromPrevious: {
              mode: 'Auto-Rickshaw / Taxi',
              durationMinutes: 8,
              distanceKm: 1.4,
              notes: 'Quick 5 min hop down from Amber fort base through the historic Amer village alleys.',
              trafficStatus: 'Clear',
            },
            costEstimate: 2,
            whyRecommended:
              'Air-conditioned indoor respite right after walking the outdoor fort ramparts. Zero queues and hands-on textile art.',
            localProTip:
              'Head to the top floor workshop where you can print your own keepsake cotton bookmark or bandana with teakwood blocks.',
            audioGuideScript:
              'In this tranquil 400-year-old haveli, witness the master carvers chisel intricate floral motifs into seasoned teakwood...',
            status: 'upcoming',
          },
          {
            id: 'stop-3',
            attractionId: 'city-palace',
            name: 'Jaipur City Palace & Royal Courtyards',
            category: 'Culture',
            arrivalTime: '01:30 PM',
            departureTime: '03:30 PM',
            durationMinutes: 120,
            indoorOutdoor: 'Mixed',
            coordinates: [26.9258, 75.8237],
            queueEstimateMinutes: 20,
            transitFromPrevious: {
              mode: 'Auto-Rickshaw / Taxi',
              durationMinutes: 25,
              distanceKm: 9.8,
              notes: 'Scenic drive past Jal Mahal (Water Palace) in the middle of Man Sagar Lake.',
              trafficStatus: 'Moderate',
            },
            costEstimate: 9,
            whyRecommended:
              'The high noon indoor galleries (royal armoury, textiles, miniature paintings) protect you from the afternoon sun.',
            localProTip:
              'Photograph the famous Peacock Gate (Mor Chowk) representing autumn and dedicated to Lord Krishna.',
            audioGuideScript:
              'You are standing in the heart of the Maharaja seat of power. Look up at the Pritam Niwas Chowk gates...',
            status: 'upcoming',
          },
          {
            id: 'stop-4',
            attractionId: 'nahargarh-fort',
            name: 'Nahargarh Fort & Sunset Panorama',
            category: 'Adventure',
            arrivalTime: '04:45 PM',
            departureTime: '07:00 PM',
            durationMinutes: 135,
            indoorOutdoor: 'Outdoor',
            coordinates: [26.9378, 75.8156],
            queueEstimateMinutes: 10,
            transitFromPrevious: {
              mode: 'Auto-Rickshaw / Taxi',
              durationMinutes: 30,
              distanceKm: 14.2,
              notes: 'Uphill winding road through Nahargarh sanctuary forest; views open up over the valley.',
              trafficStatus: 'Moderate',
            },
            costEstimate: 5,
            whyRecommended:
              'Timed precisely for golden hour and twilight when the entire Pink City below glows as streetlamps ignite.',
            localProTip:
              'Secure an outdoor table at Padao open-air terrace with a cold ginger lemon tea 45 minutes before sunset.',
            audioGuideScript:
              'Nahargarh translates to "Abode of Tigers". The fort was designed as a royal retreat retreat with 12 identical suites for royal queens...',
            status: 'upcoming',
          },
        ],
      },
      {
        dayNumber: 2,
        dateLabel: 'Day 2: Science, Bazaars & Street Gastronomy',
        theme: 'Pink City Alleys & Timeless Heritage',
        dailyEstCost: 36,
        walkingDistanceKm: 4.8,
        stops: [
          {
            id: 'stop-5',
            attractionId: 'hawa-mahal',
            name: 'Hawa Mahal (Palace of Winds)',
            category: 'Heritage',
            arrivalTime: '08:45 AM',
            departureTime: '10:00 AM',
            durationMinutes: 75,
            indoorOutdoor: 'Mixed',
            coordinates: [26.9239, 75.8267],
            queueEstimateMinutes: 10,
            costEstimate: 3,
            whyRecommended:
              'Morning light strikes the pink sandstone facade directly. Gentle street traffic allows calm photography across the avenue.',
            localProTip:
              'Climb to Wind View Cafe on the 3rd floor rooftop directly opposite for the iconic symmetrical photograph.',
            audioGuideScript:
              'Built in 1799 by Maharaja Sawai Pratap Singh, this architectural marvel was cooled by Venturi air pressure currents...',
            status: 'upcoming',
          },
          {
            id: 'stop-6',
            attractionId: 'jantar-mantar',
            name: 'Jantar Mantar (Astronomical Observatory)',
            category: 'Heritage',
            arrivalTime: '10:15 AM',
            departureTime: '11:45 AM',
            durationMinutes: 90,
            indoorOutdoor: 'Outdoor',
            coordinates: [26.9248, 75.8246],
            queueEstimateMinutes: 5,
            transitFromPrevious: {
              mode: 'Walk',
              durationMinutes: 6,
              distanceKm: 0.4,
              notes: 'Easy 300-meter stroll through the pedestrian heritage palace corridor.',
              trafficStatus: 'Clear',
            },
            costEstimate: 3,
            whyRecommended:
              'Midday timing allows you to witness the giant sundials casting sharp shadows to calculate local solar time within 2 seconds of precision.',
            localProTip:
              'Find the Vrihat Samrat Yantra — the 27-meter tall sundial is the largest stone instrument in the world.',
            audioGuideScript:
              'Stand before this gigantic staircase rising at an angle of 27 degrees, pointing directly at the North Pole Star...',
            status: 'upcoming',
          },
          {
            id: 'stop-7',
            attractionId: 'johari-bazar-food',
            name: 'Johari Bazaar & Masala Chowk Culinary Walk',
            category: 'Culinary',
            arrivalTime: '06:00 PM',
            departureTime: '08:30 PM',
            durationMinutes: 150,
            indoorOutdoor: 'Outdoor',
            coordinates: [26.9189, 75.8285],
            queueEstimateMinutes: 10,
            transitFromPrevious: {
              mode: 'Walk',
              durationMinutes: 12,
              distanceKm: 0.9,
              notes: 'Pleasant evening walk past the illuminated pink colonnades of Tripolia Bazar.',
              trafficStatus: 'Clear',
            },
            costEstimate: 12,
            whyRecommended:
              'The bazaars come alive under warm fairy lighting. Perfect temperature for street food sampling without the afternoon rush.',
            localProTip:
              'Don’t miss hot freshly fried Pyaaz Kachori with mint chutney, followed by saffron mawa kulfi.',
            audioGuideScript:
              'Johari translates to Jeweler. For over 200 years, this bazaar has been the world capital for cutting and polishing colored gemstones...',
            status: 'upcoming',
          },
        ],
      },
    ],
  },
};
