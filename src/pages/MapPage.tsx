
import { useState, useMemo, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { INITIAL_EQUIPMENT } from '../constants';
import { useLanguage } from '../hooks/useLanguage';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MapPin, Filter, Search, Tractor, Wind, Droplets, Grid, Layers, Box, Truck, Hammer, Shovel, Sprout, Droplet, Zap } from 'lucide-react';
import { cn } from '../lib/utils';
import { Equipment } from '../types';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 12.9716,
  lng: 77.5946
};

const mapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  styles: [
    {
      "featureType": "administrative",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#444444" }]
    },
    {
      "featureType": "landscape",
      "elementType": "all",
      "stylers": [{ "color": "#f2f2f2" }]
    },
    {
      "featureType": "poi",
      "elementType": "all",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "featureType": "road",
      "elementType": "all",
      "stylers": [{ "saturation": -100 }, { "lightness": 45 }]
    },
    {
      "featureType": "road.highway",
      "elementType": "all",
      "stylers": [{ "visibility": "simplified" }]
    },
    {
      "featureType": "road.arterial",
      "elementType": "labels.icon",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "featureType": "transit",
      "elementType": "all",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "featureType": "water",
      "elementType": "all",
      "stylers": [{ "color": "#1B4332" }, { "visibility": "on" }, { "opacity": 0.1 }]
    }
  ]
};

const typeIcons: Record<string, any> = {
  Tractor: Tractor,
  Harvester: Wind,
  Sprayer: Droplets,
  Rotavator: Grid,
  Plough: Layers,
  Seeder: Sprout,
  Leveler: Box,
  Tanker: Truck,
  Excavator: Hammer,
  Thresher: Zap,
  Mulcher: Shovel,
  Irrigation: Droplet
};

export default function MapPage() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "AIzaSyAM-0i1uGL7SiPCCWzcrT1cNMNl1ZHe7aU"
  });

  const { t } = useLanguage();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Equipment | null>(null);
  const [filterType, setFilterType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEquipment = useMemo(() => {
    return INITIAL_EQUIPMENT.filter(item => {
      const matchesType = filterType === 'All' || item.type === filterType;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           item.ownerName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [filterType, searchQuery]);

  const types = ['All', ...Array.from(new Set(INITIAL_EQUIPMENT.map(e => e.type)))];

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col md:flex-row overflow-hidden bg-[#F8F9FA]">
      {/* Sidebar - Equipment List */}
      <div className="w-full md:w-[450px] h-full flex flex-col border-r border-[#1B4332]/10 bg-white relative z-10 shadow-2xl">
        <div className="p-6 space-y-6 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-[#1B4332]/5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">{t('nearby')}</h2>
            <div className="p-2 bg-[#1B4332]/5 rounded-xl">
              <Filter className="w-5 h-5 text-[#1B4332]" />
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#1B4332]/30" />
            <input 
              type="text" 
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-[#F8F9FA] border-none rounded-2xl focus:ring-2 focus:ring-[#1B4332]/20 transition-all text-sm font-medium"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            {types.map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border",
                  filterType === type 
                    ? "bg-[#1B4332] text-white border-[#1B4332] shadow-lg shadow-[#1B4332]/20" 
                    : "bg-white text-[#1B4332]/60 border-[#1B4332]/10 hover:border-[#1B4332]/30"
                )}
              >
                {type === 'All' ? 'All' : t(type.toLowerCase() as any) || type}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {filteredEquipment.map(item => (
            <motion.div
              layout
              key={item.id}
              onClick={() => setSelected(item)}
              className={cn(
                "p-5 rounded-3xl border-2 transition-all cursor-pointer group relative overflow-hidden",
                selected?.id === item.id 
                  ? "bg-[#1B4332] border-[#1B4332] text-white shadow-xl shadow-[#1B4332]/20" 
                  : "bg-white border-[#1B4332]/5 hover:border-[#1B4332]/20 hover:shadow-lg"
              )}
            >
              <div className="flex gap-5 relative z-10">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors shrink-0",
                  selected?.id === item.id ? "bg-white/20" : "bg-[#1B4332]/5 group-hover:bg-[#1B4332]/10"
                )}>
                  {(() => {
                    const Icon = typeIcons[item.type] || Tractor;
                    return <Icon className={cn("w-8 h-8", selected?.id === item.id ? "text-white" : "text-[#1B4332]")} />;
                  })()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-lg truncate pr-2">{item.name}</h4>
                    <div className="flex items-center gap-1 shrink-0">
                      <Star className={cn("w-4 h-4 fill-current", selected?.id === item.id ? "text-yellow-400" : "text-yellow-500")} />
                      <span className="text-sm font-bold">{item.rating}</span>
                    </div>
                  </div>
                  <p className={cn("text-sm mb-3", selected?.id === item.id ? "text-white/70" : "text-[#1B4332]/40")}>
                    {t('owner')}: {item.ownerName}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black">₹{item.price_per_hour}<span className="text-xs font-normal opacity-60">/hr</span></span>
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                      item.availability === 'Available' 
                        ? (selected?.id === item.id ? "bg-white/20 text-white" : "bg-green-100 text-green-700")
                        : (selected?.id === item.id ? "bg-white/10 text-white/50" : "bg-red-100 text-red-700")
                    )}>
                      {t(item.availability.toLowerCase() as any)}
                    </div>
                  </div>
                </div>
              </div>
              {selected?.id === item.id && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/booking/${item.id}`);
                  }}
                  className="w-full mt-5 bg-white text-[#1B4332] py-3 rounded-2xl font-bold text-sm hover:bg-[#F8F9FA] transition-all shadow-lg"
                >
                  {t('bookNow')}
                </motion.button>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Map Section */}
      <div className="flex-1 h-full relative">
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={center}
            zoom={13}
            options={mapOptions}
          >
            {filteredEquipment.map(item => (
              <Marker
                key={item.id}
                position={item.location}
                onClick={() => setSelected(item)}
                icon={{
                  url: `data:image/svg+xml;base64,${btoa(`
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="20" cy="20" r="18" fill="${selected?.id === item.id ? '#1B4332' : '#FFFFFF'}" stroke="#1B4332" stroke-width="2"/>
                      <path d="M20 12L23 18H17L20 12Z" fill="${selected?.id === item.id ? '#FFFFFF' : '#1B4332'}"/>
                    </svg>
                  `)}`,
                  scaledSize: new google.maps.Size(40, 40),
                  anchor: new google.maps.Point(20, 20)
                }}
              />
            ))}

            {selected && (
              <InfoWindow
                position={selected.location}
                onCloseClick={() => setSelected(null)}
              >
                <div className="p-2 min-w-[150px]">
                  <h4 className="font-bold text-[#1B4332]">{selected.name}</h4>
                  <p className="text-xs text-[#1B4332]/60">₹{selected.price_per_hour}/hr</p>
                  <button 
                    onClick={() => navigate(`/booking/${selected.id}`)}
                    className="mt-2 w-full bg-[#1B4332] text-white py-1.5 rounded-lg text-[10px] font-bold"
                  >
                    {t('bookNow')}
                  </button>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#F8F9FA]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1B4332]"></div>
          </div>
        )}
      </div>
    </div>
  );
}
