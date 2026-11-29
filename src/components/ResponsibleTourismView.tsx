import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Store,
  Train,
  Leaf,
  Heart,
  Award,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Sparkles,
  Droplets,
  Loader2
} from 'lucide-react';
import { Destination, Itinerary } from '../types';
import { RESPONSIBLE_TOURISM_PILLARS, DESTINATION_RESPONSIBLE_TIPS } from '../data/travelAids';

interface ResponsibleTourismViewProps {
  destination: Destination;
  activeItinerary?: Itinerary | null;
  onNavigateToAttraction?: (attractionId: string) => void;
}

export const ResponsibleTourismView: React.FC<ResponsibleTourismViewProps> = ({
  destination,
  activeItinerary,
}) => {
  const [activePillarId, setActivePillarId] = useState<string>('local-economy');
  const [dynamicTipsCache, setDynamicTipsCache] = useState<Record<string, any>>({});
  const [isLoadingTips, setIsLoadingTips] = useState(false);

  const pledgeStorageKey = 'yatra-responsible-pledges';
  const [pledges, setPledges] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(pledgeStorageKey);
      return saved
        ? JSON.parse(saved)
        : {
            'pledge-local': true,
            'pledge-transit': true,
            'pledge-customs': true,
            'pledge-plastic': false,
            'pledge-wildlife': true,
          };
    } catch {
      return {
        'pledge-local': true,
        'pledge-transit': true,
        'pledge-customs': true,
        'pledge-plastic': false,
        'pledge-wildlife': true,
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(pledgeStorageKey, JSON.stringify(pledges));
    } catch {
      // ignore
    }
  }, [pledges]);

  const destKey = destination.id.toLowerCase();
  const staticTips = DESTINATION_RESPONSIBLE_TIPS[destKey];

  useEffect(() => {
    if (staticTips || dynamicTipsCache[destination.id]) return;

    let cancelled = false;
    setIsLoadingTips(true);

    fetch('/api/responsible-tips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destination }),
    })
      .then((res) => res.json())
      .then((resData) => {
        if (!cancelled && resData.success && resData.tips) {
          setDynamicTipsCache((prev) => ({ ...prev, [destination.id]: resData.tips }));
        }
      })
      .catch((err) => {
        console.warn('Dynamic responsible tips skipped:', err);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingTips(false);
      });

    return () => {
      cancelled = true;
    };
  }, [destination, staticTips, dynamicTipsCache]);

  const destinationTips = staticTips || dynamicTipsCache[destination.id] || {
    headline: `Sustainable & Conscious Travel in ${destination.name}`,
    artisanSpotlight: {
      name: `Local Heritage Crafts & Guilds of ${destination.name}`,
      type: 'Independent Regional Makers',
      address: `${destination.name} Historic Center`,
      highlight: `Centuries of cultural heritage preserved through family-owned workshops and authentic regional food makers in ${destination.name}.`,
    },
    waterTip: `Carry a reusable water flask and use verified refill points or filtered potable water stations across ${destination.name}.`,
    transitTip: `Prioritize walking paths, electric public transit, and rail links throughout ${destination.name}.`,
    customTip: `Respect sacred dress codes, quiet neighborhoods, and local customs across ${destination.country}.`,
    avoidPitfall: `Avoid mass-produced plastic souvenirs and unvetted tour touts in ${destination.name}.`,
  };

  const activePillar =
    RESPONSIBLE_TOURISM_PILLARS.find((p) => p.id === activePillarId) ||
    RESPONSIBLE_TOURISM_PILLARS[0];

  const pledgeItems = [
    {
      id: 'pledge-local',
      title: 'Prioritize Local Businesses',
      desc: 'I commit to dining at neighborhood eateries and purchasing crafts directly from certified artisan cooperatives.',
    },
    {
      id: 'pledge-transit',
      title: 'Embrace Low-Carbon Mobility',
      desc: 'I commit to walking, taking public trains/metros, and choosing electric transit over solo car idling.',
    },
    {
      id: 'pledge-customs',
      title: 'Honor Local Customs & Privacy',
      desc: 'I will respect sacred dress codes, ask for consent before taking portraits, and preserve quiet hours.',
    },
    {
      id: 'pledge-plastic',
      title: 'Zero Single-Use Plastic',
      desc: 'I will carry my own reusable insulated bottle, reusable shopping bag, and pack out any trash I generate.',
    },
    {
      id: 'pledge-wildlife',
      title: 'Ethical Animal & Heritage Welfare',
      desc: 'I will never participate in captive wildlife performances, chained rides, or damage fragile historical monuments.',
    },
  ];

  const completedPledgesCount = Object.values(pledges).filter(Boolean).length;
  const isConsciousTravelerCertified = completedPledgesCount >= 4;

  const togglePledge = (id: string) => {
    setPledges((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const totalWalkingKm = activeItinerary
    ? activeItinerary.days.reduce((sum, d) => sum + (d.walkingDistanceKm || 0), 0).toFixed(1)
    : '6.5';

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-emerald-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 uppercase tracking-wider">
              <Leaf className="w-3.5 h-3.5 text-emerald-400" />
              <span>Yatra AI Responsible Tourism Initiative</span>
            </div>
            {isLoadingTips && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-xs text-emerald-200">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Personalizing for {destination.name}...</span>
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold font-heading tracking-tight">
            Responsible & Mindful Travel in {destination.name}
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/90 mt-2 leading-relaxed">
            True travel leaves destinations richer, ecosystems intact, and local communities empowered. Explore how your choices in <strong className="text-white">{destination.name}</strong> create positive local impact.
          </p>

          {/* Dynamic Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-emerald-800/60">
            <div>
              <div className="text-xs text-emerald-300/80 font-medium">Local Economic Yield</div>
              <div className="text-xl font-bold text-white mt-0.5">92% Direct</div>
            </div>
            <div>
              <div className="text-xs text-emerald-300/80 font-medium">Walkable Plan Distance</div>
              <div className="text-xl font-bold text-emerald-400 mt-0.5">{totalWalkingKm} km</div>
            </div>
            <div>
              <div className="text-xs text-emerald-300/80 font-medium">Single-Use Plastic</div>
              <div className="text-xl font-bold text-teal-300 mt-0.5">Zero Target</div>
            </div>
            <div>
              <div className="text-xs text-emerald-300/80 font-medium">Pledge Status</div>
              <div className="text-xl font-bold text-white mt-0.5">{completedPledgesCount}/5 Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Destination-Specific Responsible Guide Spotlight */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Tailored For {destination.name}, {destination.country}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 font-heading mt-0.5">
              {destinationTips.headline}
            </h2>
          </div>

          <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200 self-start sm:self-auto">
            Live Eco Recommendations
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4.5 rounded-xl border border-emerald-100 bg-emerald-50/40 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Store className="w-4 h-4 text-emerald-600" />
              <span>Artisan Spotlight: {destinationTips.artisanSpotlight.name}</span>
            </div>
            <div className="text-xs text-slate-500 font-medium">
              📍 {destinationTips.artisanSpotlight.address}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {destinationTips.artisanSpotlight.highlight}
            </p>
          </div>

          <div className="p-4.5 rounded-xl border border-sky-100 bg-sky-50/40 space-y-2">
            <div className="flex items-center gap-2 text-sky-950 font-bold text-sm">
              <Droplets className="w-4 h-4 text-sky-600" />
              <span>Water Refill & Plastic Elimination</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {destinationTips.waterTip}
            </p>
          </div>

          <div className="p-4.5 rounded-xl border border-amber-100 bg-amber-50/40 space-y-2">
            <div className="flex items-center gap-2 text-amber-950 font-bold text-sm">
              <Train className="w-4 h-4 text-amber-600" />
              <span>Transit & Low-Impact Mobility</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {destinationTips.transitTip}
            </p>
          </div>

          <div className="p-4.5 rounded-xl border border-purple-100 bg-purple-50/40 space-y-2">
            <div className="flex items-center gap-2 text-purple-950 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Sacred Etiquette & Sanctuary Decorum</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {destinationTips.customTip}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Avoidable Common Pitfall in {destination.name}: </span>
            <span>{destinationTips.avoidPitfall}</span>
          </div>
        </div>
      </div>

      {/* The 4 Core Responsible Tourism Pillars */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-heading">
            Four Pillars of Responsible Tourism
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Practical guidelines and high-impact travel ethics backed by sustainable tourism standards.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {RESPONSIBLE_TOURISM_PILLARS.map((pillar) => {
            const isSelected = pillar.id === activePillarId;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActivePillarId(pillar.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/60 shadow-xs ring-1 ring-emerald-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  {pillar.id === 'local-economy' && <Store className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-500'}`} />}
                  {pillar.id === 'green-mobility' && <Train className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-500'}`} />}
                  {pillar.id === 'cultural-respect' && <ShieldCheck className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-500'}`} />}
                  {pillar.id === 'environmental-impact' && <Leaf className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-500'}`} />}
                  <span className={isSelected ? 'text-emerald-950' : 'text-slate-800'}>
                    {pillar.title.split('&')[0].trim()}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                  {pillar.description}
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>In-Depth Tourism Practice</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 font-heading">
              {activePillar.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {activePillar.description}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Key Actionable Practices:
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activePillar.keyPractices.map((practice, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{practice}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Ethical Comparison: Do's vs Don'ts
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activePillar.doAndDont.map((pair, idx) => (
                <React.Fragment key={idx}>
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>DO:</span>
                    </div>
                    <p className="text-xs text-slate-700">{pair.do}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      <span>DON'T:</span>
                    </div>
                    <p className="text-xs text-slate-700">{pair.dont}</p>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-900 text-emerald-100 text-xs flex items-center gap-3">
            <Award className="w-5 h-5 text-emerald-300 shrink-0" />
            <div>
              <span className="font-bold text-white">Measurable Global Impact: </span>
              <span>{activePillar.impactMetric}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Responsible Traveler Pledge (Persisted in localStorage) */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 border border-slate-700 shadow-lg space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5" />
              <span>Conscious Explorer Community</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-heading mt-1">
              Your Responsible Traveler Pledge
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Your pledge selections are saved automatically across sessions. Commit to ethical tourism practices in {destination.name}.
            </p>
          </div>

          <div className={`p-4 rounded-xl border text-center transition-all ${
            isConsciousTravelerCertified
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}>
            <Award className="w-6 h-6 mx-auto mb-1 text-emerald-400" />
            <div className="text-xs font-bold text-white">
              {isConsciousTravelerCertified ? 'Certified Conscious Traveler' : 'Pledge in Progress'}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {completedPledgesCount} of {pledgeItems.length} commitments active
            </div>
          </div>
        </div>

        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
            style={{ width: `${(completedPledgesCount / pledgeItems.length) * 100}%` }}
          ></div>
        </div>

        <div className="space-y-3">
          {pledgeItems.map((item) => {
            const isChecked = !!pledges[item.id];
            return (
              <div
                key={item.id}
                onClick={() => togglePledge(item.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  isChecked
                    ? 'bg-emerald-950/40 border-emerald-700/60 text-white'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {}}
                  className="w-4 h-4 rounded-md text-emerald-600 focus:ring-emerald-500 bg-slate-700 border-slate-600 mt-0.5 cursor-pointer"
                />
                <div className="space-y-0.5">
                  <div className="text-xs sm:text-sm font-bold text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-300 leading-relaxed">
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {isConsciousTravelerCertified && (
          <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Thank you for making a pledge to travel consciously in <strong>{destination.name}</strong>!</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
