import React, { useState, useEffect } from 'react';
import { Search, Star, Clock, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ALL_36_PORTALS, OMNIVERSE_CATEGORIES } from '../data/omniversePortals';
import {
  getFavoritePortals,
  toggleFavoritePortal,
  getRecentPortals,
} from '../services/compass/studentOsEngine';

export default function AllPortalsView({ setActiveTab, initialCategory = 'all' }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState(() => getFavoritePortals());
  const [recentIds, setRecentIds] = useState(() => getRecentPortals());

  useEffect(() => {
    const refresh = () => {
      setFavorites(getFavoritePortals());
      setRecentIds(getRecentPortals());
    };
    window.addEventListener('lumixora_os_updated', refresh);
    return () => window.removeEventListener('lumixora_os_updated', refresh);
  }, []);

  const surface = isDark
    ? 'bg-[#18191D] border-white/[0.08] text-[#F4F1EA]'
    : 'bg-white border-[#171615]/[0.09] text-[#171615]';
  const subSurface = isDark
    ? 'bg-[#202227] border-white/[0.07]'
    : 'bg-[#F2EFE9] border-[#171615]/[0.08]';
  const muted = isDark ? 'text-[#B8B3AA]' : 'text-[#5C5852]';

  const q = searchQuery.trim().toLowerCase();
  const filteredPortals = ALL_36_PORTALS.filter((p) => {
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const recentPortals = recentIds
    .map((id) => ALL_36_PORTALS.find((p) => p.id === id))
    .filter(Boolean);

  const favoritePortals = favorites
    .map((id) => ALL_36_PORTALS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Header + Universal Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">All Portals (36)</h1>
          <p className={`text-xs ${muted}`}>
            Direct access to every learning, building, career, and exploration tool.
          </p>
        </div>

        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border w-full sm:w-72 ${surface}`}>
          <Search className={`w-4 h-4 shrink-0 ${muted}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all 36 portals..."
            className="w-full bg-transparent text-xs focus:outline-none placeholder:opacity-65"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {OMNIVERSE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                active
                  ? 'bg-[#C87D55] text-[#111214] font-semibold'
                  : `${surface} border hover:border-[#C87D55]/50`
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Favorites & Recently Accessed (only shown when real data exists) */}
      {(favoritePortals.length > 0 || recentPortals.length > 0) && !q && selectedCategory === 'all' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {favoritePortals.length > 0 && (
            <section className={`rounded-2xl border p-4 space-y-2.5 ${surface}`}>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C87D55]">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Favorites</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {favoritePortals.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveTab(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer hover:border-[#C87D55] ${subSurface}`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </section>
          )}

          {recentPortals.length > 0 && (
            <section className={`rounded-2xl border p-4 space-y-2.5 ${surface}`}>
              <div className={`flex items-center gap-1.5 text-xs font-semibold ${muted}`}>
                <Clock className="w-3.5 h-3.5" />
                <span>Recently Accessed</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentPortals.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveTab(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer hover:border-[#C87D55] ${subSurface}`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* 36-Portal Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredPortals.map((portal) => {
          const isFav = favorites.includes(portal.id);
          return (
            <div
              key={portal.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${surface} ${
                isDark ? 'hover:border-[#C87D55]/50' : 'hover:border-[#C87D55]/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C87D55]">
                    {portal.category}
                  </span>
                  <h3 className="text-sm font-semibold tracking-tight">{portal.title}</h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>{portal.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFavorites(toggleFavoritePortal(portal.id))}
                  className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                    isFav ? 'text-[#C87D55]' : `${muted} hover:text-[#C87D55]`
                  }`}
                  aria-label={`Favorite ${portal.title}`}
                >
                  <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab(portal.id)}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${subSurface} hover:border-[#C87D55]/60`}
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
