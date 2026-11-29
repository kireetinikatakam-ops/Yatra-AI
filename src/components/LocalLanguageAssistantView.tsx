import React, { useState } from 'react';
import {
  Languages,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles,
  Maximize2,
  Minimize2,
  RotateCcw,
  Compass,
  Tag,
  HelpCircle,
  Utensils,
  Smile,
  ChevronRight,
  Send,
  Loader2,
  BookOpen,
  MapPin,
  HeartHandshake,
  Radio
} from 'lucide-react';
import { Destination, QuickPhrase, TranslationResult } from '../types';
import { PRESET_QUICK_PHRASES, CURATED_TRANSLATIONS } from '../data/travelAids';

interface LocalLanguageAssistantViewProps {
  destination: Destination;
  onPlayAudio: (text: string, langCode?: string) => void;
  isPlayingAudio: boolean;
  onStopAudio: () => void;
}

export const LocalLanguageAssistantView: React.FC<LocalLanguageAssistantViewProps> = ({
  destination,
  onPlayAudio,
  isPlayingAudio,
  onStopAudio,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeTranslation, setActiveTranslation] = useState<TranslationResult | null>(() => {
    // Initial default translation greeting for this destination
    const langCode = destination.localLanguage?.code || 'hi-IN';
    const curated = CURATED_TRANSLATIONS[langCode]?.[ 'court-1'];
    return {
      id: 'init-trans',
      englishPhrase: 'Hello, how are you today?',
      localText: curated?.localText || destination.localLanguage?.commonGreeting || 'Hello',
      phonetic: curated?.phonetic || destination.localLanguage?.commonGreeting || 'Hello',
      meaning: 'Standard polite greeting to start a respectful conversation.',
      etiquetteTip: curated?.etiquetteTip || 'Greet with a smile and respectful nod.',
      targetLanguage: destination.localLanguage?.name || 'Local Language',
      languageCode: destination.localLanguage?.code || 'en-US',
      timestamp: new Date().toISOString(),
    };
  });

  const [translationHistory, setTranslationHistory] = useState<TranslationResult[]>([
    {
      id: 'init-trans',
      englishPhrase: 'Hello, how are you today?',
      localText: destination.localLanguage?.commonGreeting || 'Hello',
      phonetic: destination.localLanguage?.commonGreeting || 'Hello',
      meaning: 'Standard polite greeting.',
      etiquetteTip: 'Greet with a smile and respectful gesture.',
      targetLanguage: destination.localLanguage?.name || 'Local Language',
      languageCode: destination.localLanguage?.code || 'en-US',
      timestamp: new Date().toISOString(),
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [tone, setTone] = useState<'polite' | 'casual' | 'urgent'>('polite');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isLargeDisplayOpen, setIsLargeDisplayOpen] = useState(false);

  const categories = [
    'All',
    'Directions',
    'Prices & Shopping',
    'Assistance & Emergency',
    'Dining & Food',
    'Courtesies',
  ];

  const filteredQuickPhrases = selectedCategory === 'All'
    ? PRESET_QUICK_PHRASES
    : PRESET_QUICK_PHRASES.filter((p) => p.category === selectedCategory);

  // Translate custom phrase via Gemini
  const handleTranslate = async (textToTranslate?: string) => {
    const text = (textToTranslate || inputText).trim();
    if (!text) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/translate-phrase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phrase: text,
          destinationName: destination.name,
          country: destination.country,
          targetLanguage: destination.localLanguage?.name,
          targetLanguageCode: destination.localLanguage?.code,
          tone: tone === 'polite' ? 'polite, courteous and respectful' : tone === 'casual' ? 'friendly and colloquial' : 'urgent and clear emergency',
        }),
      });

      const data = await response.json();
      if (data.success && data.translation) {
        setActiveTranslation(data.translation);
        setTranslationHistory((prev) => [
          data.translation,
          ...prev.filter((item) => item.englishPhrase.toLowerCase() !== text.toLowerCase()),
        ].slice(0, 10));
        if (!textToTranslate) {
          setInputText('');
        }
      }
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Select a preset quick phrase
  const handleSelectQuickPhrase = (phrase: QuickPhrase) => {
    const langCode = destination.localLanguage?.code || 'hi-IN';
    const curated = CURATED_TRANSLATIONS[langCode]?.[phrase.id];

    if (curated) {
      const result: TranslationResult = {
        id: `preset-${phrase.id}`,
        englishPhrase: phrase.english,
        localText: curated.localText,
        phonetic: curated.phonetic,
        meaning: curated.meaning,
        etiquetteTip: curated.etiquetteTip,
        targetLanguage: destination.localLanguage?.name || 'Local Language',
        languageCode: destination.localLanguage?.code || 'en-US',
        timestamp: new Date().toISOString(),
        category: phrase.category,
      };
      setActiveTranslation(result);
      setTranslationHistory((prev) => [
        result,
        ...prev.filter((item) => item.id !== result.id),
      ].slice(0, 10));
    } else {
      // If not pre-baked for this locale, use Gemini to translate on the fly!
      handleTranslate(phrase.english);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const speakText = (text: string, code?: string) => {
    if (isPlayingAudio) {
      onStopAudio();
    } else {
      onPlayAudio(text, code || destination.localLanguage?.code);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-6 border border-emerald-900/40 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1.5">
              <Languages className="w-4 h-4" />
              <span>Contextual Cultural Communication</span>
              {destination.isDeviceLocation && (
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-semibold border border-blue-500/40 flex items-center gap-1">
                  <Radio className="w-2.5 h-2.5 animate-pulse text-blue-400" />
                  Your Device Location
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading">
              {destination.name} Local Language Assistant
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Translate everyday English phrases into <strong className="text-white">{destination.localLanguage?.name || 'the local tongue'}</strong> with native script, phonetic pronunciation, and cultural etiquette tips powered by Gemini.
            </p>
          </div>

          {/* Current Local Language Profile Badge */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3.5 border border-white/15 min-w-[200px] shrink-0">
            <div className="text-[11px] text-emerald-300 font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Target Language</span>
            </div>
            <div className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
              <span>{destination.localLanguage?.name}</span>
              <span className="text-xs font-normal text-slate-300">({destination.localLanguage?.nativeName})</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-1">
              Script: <span className="text-white font-medium">{destination.localLanguage?.script}</span> • Code: <span className="font-mono text-emerald-300">{destination.localLanguage?.code}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Translation Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Translation Input & Live Display */}
        <div className="lg:col-span-7 space-y-6">
          {/* Custom Translation Input Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label htmlFor="custom-phrase-input" className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Translate Custom Phrase</span>
              </label>

              {/* Tone Switcher */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setTone('polite')}
                  className={`px-2 py-1 rounded-md font-medium text-[11px] transition-colors ${
                    tone === 'polite' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Polite
                </button>
                <button
                  type="button"
                  onClick={() => setTone('casual')}
                  className={`px-2 py-1 rounded-md font-medium text-[11px] transition-colors ${
                    tone === 'casual' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Casual
                </button>
                <button
                  type="button"
                  onClick={() => setTone('urgent')}
                  className={`px-2 py-1 rounded-md font-medium text-[11px] transition-colors ${
                    tone === 'urgent' ? 'bg-red-500 text-white shadow-xs font-semibold' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Urgent
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTranslate();
              }}
              className="space-y-3"
            >
              <div className="relative">
                <textarea
                  id="custom-phrase-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Type any English phrase to translate into ${destination.localLanguage?.name} (e.g. "Can I take a picture here?", "Is this drinking water safe?", "How much for two tickets?")...`}
                  rows={3}
                  className="w-full text-sm p-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all resize-none text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Direct Gemini Translation with Phonetics</span>
                </div>

                <button
                  type="submit"
                  id="btn-submit-translation"
                  disabled={isLoading || !inputText.trim()}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Translating...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Translate Phrase</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Active Translation Card (Rich Output) */}
          {activeTranslation && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-md">
              {/* Card Header */}
              <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    {activeTranslation.targetLanguage} Translation
                  </span>
                  {activeTranslation.category && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                      {activeTranslation.category}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsLargeDisplayOpen(true)}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                    title="Fullscreen Show-to-Local Mode"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(activeTranslation.localText, 'active-card')}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors flex items-center gap-1 text-xs"
                    title="Copy native script"
                  >
                    {copiedId === 'active-card' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-5">
                {/* English Prompt */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">English Original</div>
                  <div className="text-base font-semibold text-slate-800 mt-0.5">
                    "{activeTranslation.englishPhrase}"
                  </div>
                </div>

                {/* Native Script Display */}
                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800 uppercase tracking-wide mb-1">
                    <span>Local Script ({activeTranslation.targetLanguage})</span>
                    <span className="text-[10px] text-emerald-600 font-mono">{activeTranslation.languageCode}</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-emerald-950 font-heading tracking-wide leading-relaxed">
                    {activeTranslation.localText}
                  </div>
                </div>

                {/* Phonetic Pronunciation Guide */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    <span className="flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Phonetic Pronunciation Guide</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Read syllables out loud</span>
                  </div>
                  <div className="text-lg font-bold text-slate-900 tracking-wide font-mono">
                    {activeTranslation.phonetic}
                  </div>
                </div>

                {/* Meaning & Social Nuance */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">English Meaning & Tone</div>
                  <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                    {activeTranslation.meaning}
                  </p>
                </div>

                {/* Cultural Etiquette & Gesture Tip */}
                {activeTranslation.etiquetteTip && (
                  <div className="flex items-start gap-2.5 bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-900">
                    <HeartHandshake className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Cultural Etiquette Tip: </span>
                      <span>{activeTranslation.etiquetteTip}</span>
                    </div>
                  </div>
                )}

                {/* Action Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => speakText(activeTranslation.localText, activeTranslation.languageCode)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    {isPlayingAudio ? (
                      <>
                        <VolumeX className="w-4 h-4 text-amber-400" />
                        <span>Stop Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                        <span>Listen to Pronunciation</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsLargeDisplayOpen(true)}
                    className="px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Show Large to Local</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Recent Translation History */}
          {translationHistory.length > 1 && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wide">
                <span className="flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                  <span>Recent Translations on this Trip</span>
                </span>
                <span className="text-[10px] text-slate-400">{translationHistory.length} saved</span>
              </div>

              <div className="divide-y divide-slate-100">
                {translationHistory.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setActiveTranslation(item)}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        "{item.englishPhrase}"
                      </div>
                      <div className="text-xs text-emerald-700 font-medium truncate mt-0.5">
                        {item.localText} • <span className="font-mono text-slate-500 text-[11px]">{item.phonetic}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Pre-set Quick Phrases by Category */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 font-heading">
                  <BookOpen className="w-4 h-4 text-emerald-600" />
                  <span>Pre-Set Tourist Quick Phrases</span>
                </h3>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Instant Offline
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Common traveler essentials for transit, bargaining, emergencies, dining, and polite courtesies.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Phrase List */}
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1 no-scrollbar">
              {filteredQuickPhrases.map((phrase) => {
                const langCode = destination.localLanguage?.code || 'hi-IN';
                const curated = CURATED_TRANSLATIONS[langCode]?.[phrase.id];
                const isCurrentActive = activeTranslation?.englishPhrase === phrase.english;

                return (
                  <div
                    key={phrase.id}
                    onClick={() => handleSelectQuickPhrase(phrase)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                      isCurrentActive
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-xs ring-1 ring-emerald-400'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-bold text-slate-900">
                        {phrase.english}
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium shrink-0">
                        {phrase.category}
                      </span>
                    </div>

                    {curated && (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="text-xs text-emerald-800 font-bold truncate">
                          {curated.localText}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate max-w-[150px]">
                          {curated.phonetic}
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] text-slate-400 mt-1 italic">
                      💡 {phrase.contextNote}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Large Show-to-Local Modal / Overlay */}
      {isLargeDisplayOpen && activeTranslation && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 text-center space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button
              type="button"
              onClick={() => setIsLargeDisplayOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            >
              <Minimize2 className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
              <span>Show your phone screen to local resident</span>
            </div>

            {/* Massive Native Script */}
            <div className="py-6 px-4 bg-emerald-50/80 rounded-2xl border border-emerald-200">
              <div className="text-4xl sm:text-5xl font-extrabold text-emerald-950 font-heading tracking-wide leading-relaxed">
                {activeTranslation.localText}
              </div>
            </div>

            {/* Phonetic Pronunciation */}
            <div className="text-xl sm:text-2xl font-bold font-mono text-slate-800">
              "{activeTranslation.phonetic}"
            </div>

            {/* Meaning */}
            <div className="text-sm text-slate-500">
              Meaning: <strong className="text-slate-900">{activeTranslation.meaning}</strong>
            </div>

            {/* Audio Button */}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakText(activeTranslation.localText, activeTranslation.languageCode)}
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-emerald-400" />
                <span>Play Pronunciation Aloud</span>
              </button>
              <button
                type="button"
                onClick={() => setIsLargeDisplayOpen(false)}
                className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
              >
                Close Display
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
