import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Clock, Star, Heart, Flame, ShieldCheck } from 'lucide-react';

interface FoodpandaHeroProps {
  onCategorySelect: (category: string) => void;
  activeCategory: string;
}

export default function FoodpandaHero({ onCategorySelect, activeCategory }: FoodpandaHeroProps) {
  // Limited time offer countdown state
  const [timeLeft, setTimeLeft] = useState({ minutes: 44, seconds: 46 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { minutes: prev.minutes - 1, seconds: 59 };
        } else {
          return { minutes: 44, seconds: 46 }; // resets
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const promoCategories = [
    { id: 'all', title: 'Full Menu', icon: '🍲', desc: 'Browse everything' },
    { id: 'Services', title: 'Home Services', icon: '🛠️', desc: 'Electrician & Repair' },
    { id: 'Offers', title: 'Specials', icon: '🉐', desc: 'Premium deals' },
    { id: 'Bubble Tea', title: 'Bubble Tea', icon: '🧋', desc: 'Chilled drinks' },
    { id: 'Pizza', title: 'Pizza', icon: '🍕', desc: 'Cheesy slices' },
    { id: 'Chicken Rice', title: 'Chicken Rice', icon: '🍚', desc: 'Aromatic meals' },
  ];

  return (
    <div className="bg-transparent py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Brand Gold-Orange Premium Promo Banner */}
        <div className="relative w-full rounded-2xl bg-gradient-to-tr from-[#121212] via-[#0E0E0E] to-[#1C1C1E] text-white p-6 sm:p-10 shadow-2xl overflow-hidden border border-gray-800 mb-8">
          {/* Subtle patterns */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl transform translate-x-1/4 -translate-y-1/4 pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="text-left space-y-3 sm:space-y-4 max-w-lg">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black bg-orange-500/10 text-orange-400 rounded-full uppercase tracking-wider border border-orange-500/20 shadow-xs">
                <Flame size={12} className="fill-orange-500 text-orange-500" />
                Limited Time Promo
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-orange-400">
                Fresh & Hot Food, Speedy Delivery!
              </h1>
              <p className="text-gray-300 text-sm sm:text-base font-medium leading-relaxed">
                Savor beautiful hot meals right from Dadu’s leading kitchens, delivered within 25 minutes flat. Cash on delivery accepted.
              </p>
              
              <div className="flex flex-wrap gap-3 pt-2">
                <button 
                  onClick={() => onCategorySelect('all')}
                  className="px-6 py-2.5 sm:px-8 sm:py-3 text-xs sm:text-sm font-bold bg-orange-500 text-black hover:bg-orange-600 rounded-xl shadow-lg shadow-orange-500/10 transition-transform active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  Order Now
                  <ArrowRight size={16} />
                </button>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-900/30 px-3.5 py-1.5 rounded-xl border border-gray-800">
                  <ShieldCheck size={14} className="text-green-500" />
                  <span>100% Secure & Clean</span>
                </div>
              </div>
            </div>

            {/* Simulated Panda Mascot Layout in Dark mode */}
            <div className="hidden md:flex justify-end relative">
              <div className="relative bg-white/5 p-5 rounded-2xl border border-gray-800 backdrop-blur-md flex items-center gap-4 text-left max-w-sm">
                <div className="w-16 h-16 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-3xl shadow-inner shrink-0 leading-none">
                  🐼
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm">Meet dadu24#7 Panda!</h4>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">Hello friend! I am cooking the fastest local food track just for you in Dadu. Tap below to order!</p>
                  <div className="flex gap-1 items-center mt-2">
                    <Star size={11} className="fill-orange-400 text-orange-400" />
                    <Star size={11} className="fill-orange-400 text-orange-400" />
                    <Star size={11} className="fill-orange-400 text-orange-400" />
                    <Star size={11} className="fill-orange-400 text-orange-400" />
                    <Star size={11} className="fill-orange-400 text-orange-400" />
                    <span className="text-[10px] text-gray-400 font-bold ml-1">4.9/5 Drivers Rated</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Timer deals wrapper */}
        <div className="bg-[#121212]/60 border border-gray-850 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3 text-left">
            <span className="text-2xl animate-pulse">⏰</span>
            <div>
              <h4 className="font-bold text-gray-200 text-sm">Save 25% on Bubble Tea & Fresh Platters!</h4>
              <p className="text-xs text-gray-500">Hurry! Hot lunch deals disappear once the timer runs out.</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 font-bold uppercase tracking-wider bg-gray-900/30 px-2.5 py-1.5 rounded-lg border border-gray-800">Deal closes in</span>
            <div className="flex items-center gap-1 text-orange-400 font-black text-sm bg-orange-500/10 border border-orange-500/20 px-3 py-1.5 rounded-lg">
              <span>{String(timeLeft.minutes).padStart(2, '0')}</span>
              <span className="animate-pulse">:</span>
              <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
            </div>
          </div>
        </div>

        {/* Categories Circle Filters */}
        <div className="text-left mb-6">
          <h2 className="text-base sm:text-lg font-black tracking-tight text-white uppercase flex items-center gap-2">
            Browse Popular Categories
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">Quickly tap below to filter our high-quality kitchen menu</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-4">
          {promoCategories.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`cat_filter_${cat.id}`}
                onClick={() => onCategorySelect(cat.id)}
                className={`flex flex-col items-center p-3 sm:p-4 rounded-2xl border transition-all duration-200 text-center focus:outline-none cursor-pointer relative ${
                  isSelected 
                    ? 'bg-orange-500/10 border-orange-500 text-orange-500 shadow-lg shadow-orange-500/5 ring-1 ring-orange-500' 
                    : 'bg-[#121212] border-gray-850 text-gray-400 hover:text-white hover:border-gray-700 hover:shadow-xs'
                }`}
              >
                <span className="text-3xl sm:text-4xl mb-2 flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-black/40 border border-gray-800 group-hover:scale-105 transition-transform leading-none">
                  {cat.icon}
                </span>
                <span className="font-bold text-xs truncate w-full">{cat.title}</span>
                <span className="text-[10px] text-gray-500 truncate w-full mt-0.5">{cat.desc}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}
