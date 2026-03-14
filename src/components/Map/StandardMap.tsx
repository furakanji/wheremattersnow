import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { db } from '../../firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import L from 'leaflet';

// Fix Leaflet default icon paths in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  imageUrl: string;
  geodata: {
    lat: number;
    lng: number;
    countryName: string;
    isoCode: string;
  };
  publishedAt: any;
}

export default function StandardMap() {
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    const fetchNews = async () => {
      const q = query(collection(db, 'processed_news'), orderBy('publishedAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      setNews(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as NewsItem)));
    };
    fetchNews();
  }, []);

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        {news.map(item => (
          item.geodata && item.geodata.lat ? (
            <Marker key={item.id} position={[item.geodata.lat, item.geodata.lng]}>
              <Popup className="news-popup">
                <div className="flex flex-col gap-2 max-w-[250px]">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt="" className="w-full h-24 object-cover rounded-md" />
                  )}
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{item.geodata.countryName}</div>
                  <h3 className="font-bold text-sm leading-tight text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-3">{item.summary}</p>
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs text-accent mt-1 hover:underline font-medium">Read Article →</a>
                </div>
              </Popup>
            </Marker>
          ) : null
        ))}
      </MapContainer>
    </div>
  );
}
