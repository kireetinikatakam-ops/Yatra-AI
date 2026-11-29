import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Volume2,
  RefreshCw,
  Languages,
  Leaf
} from 'lucide-react';
import { Destination, Itinerary, LiveEnvironmentalContext } from '../types';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedActions?: string[];
}

interface TravelAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  destination: Destination;
  itinerary: Itinerary | null;
  liveContext: LiveEnvironmentalContext;
  onPlayAudio: (text: string) => void;
  onNavigateToTab?: (tab: string) => void;
}

function buildWelcomeMessage(destination: Destination, liveContext: LiveEnvironmentalContext): Message {
  const greeting = destination.localLanguage?.commonGreeting || 'Hello';
  const topSpot = destination.attractions?.[0]?.name || destination.name;
  return {
    id: `welcome-${destination.id}`,
    sender: 'assistant',
    text: `${greeting}! I'm your Yatra AI travel concierge for ${destination.name}, ${destination.country}. I monitor weather (${liveContext?.weather?.temp ?? 24}°C), traffic (${liveContext?.traffic?.level || 'Moderate'}), and local customs in real time. Ask me anything!`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    suggestedActions: [
      `Best local food near ${topSpot}?`,
      `Dress code & etiquette in ${destination.name}?`,
      `How to get around ${destination.name} safely?`,
      `Best sunset photography spots in ${destination.name}?`,
    ],
  };
}

export const TravelAssistantDrawer: React.FC<TravelAssistantDrawerProps> = ({
  isOpen,
  onClose,
  destination,
  itinerary,
  liveContext,
  onPlayAudio,
  onNavigateToTab,
}) => {
  const [messages, setMessages] = useState<Message[]>(() => [
    buildWelcomeMessage(destination, liveContext),
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([buildWelcomeMessage(destination, liveContext)]);
  }, [destination.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  if (!isOpen) return null;

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          destination,
          activeItinerary: itinerary,
          liveConditions: {
            weather: liveContext?.weather,
            trafficIndex: liveContext?.traffic?.level || 'Moderate',
            crowdFactor: liveContext?.crowdMultiplier || 1.0,
          },
        }),
      });

      const data = await response.json();

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || "I'm right here with you! Could you rephrase your question?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: data.suggestedActions || [
          `Queue status in ${destination.name}`,
          'Find quiet indoor spots',
          'Local pro tips',
        ],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const fallbackMsg: Message = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: `In ${destination.name}, start early around ${destination.attractions?.[0]?.name || 'historic landmarks'} to avoid crowds, carry water, and use local public transit or licensed taxis.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm font-heading flex items-center gap-1.5">
                <span>Yatra AI Companion</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              </div>
              <div className="text-[11px] text-slate-400">
                Live Context: {destination.name} • {liveContext?.weather?.temp ?? 24}°C
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Tools Bar */}
        {onNavigateToTab && (
          <div className="bg-slate-800/80 px-4 py-2 flex items-center gap-2 border-b border-slate-700/60 overflow-x-auto text-[11px] text-slate-300 no-scrollbar">
            <span className="text-slate-400 font-medium">Quick Tools:</span>
            <button
              type="button"
              onClick={() => {
                onNavigateToTab('language');
                onClose();
              }}
              className="px-2.5 py-1 rounded-md bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/50 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Languages className="w-3 h-3 text-emerald-400" />
              <span>Translate Phrases</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigateToTab('responsible');
                onClose();
              }}
              className="px-2.5 py-1 rounded-md bg-teal-900/60 hover:bg-teal-800 text-teal-200 border border-teal-700/50 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Leaf className="w-3 h-3 text-teal-400" />
              <span>Responsible Tourism</span>
            </button>
          </div>
        )}

        {/* Messages List */}
        <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {msg.sender === 'assistant' && (
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{msg.timestamp}</span>
                    <button
                      type="button"
                      onClick={() => onPlayAudio(msg.text)}
                      className="text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Read Out Loud</span>
                    </button>
                  </div>
                )}
              </div>

              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                  {msg.suggestedActions.map((action, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(action)}
                      className="text-[11px] bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 px-2.5 py-1 rounded-full shadow-2xs transition-colors cursor-pointer text-left"
                    >
                      💬 {action}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-2xl rounded-bl-none border border-slate-200 w-fit">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>Yatra AI is checking live conditions...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={`Ask about ${destination.name}, transit, dress codes...`}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 bg-slate-50 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-slate-800 placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-xs cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
