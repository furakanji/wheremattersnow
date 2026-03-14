import { useState } from 'react';
import { Link } from 'react-router-dom';
import StandardMap from './components/Map/StandardMap';
import CartogramMap from './components/Map/CartogramMap';
import { Map, MapPinned, Settings } from 'lucide-react';

export default function Home() {
  const [view, setView] = useState<'standard' | 'cartogram'>('standard');

  return (
    <div className="h-screen w-full flex flex-col bg-background text-foreground overflow-hidden">
      {/* Header Navigation */}
      <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/80 backdrop-blur-sm z-10 shrink-0 shadow-sm relative">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-md border border-border">
            W
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary">Where Matters <span className="text-accent">Now</span></h1>
        </div>

        {/* View Toggle */}
        <div className="flex bg-muted p-1 rounded-lg border border-border mt-1 shadow-inner">
          <button
            onClick={() => setView('standard')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              view === 'standard' 
                ? 'bg-background text-foreground shadow-sm ring-1 ring-border' 
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            }`}
          >
            <MapPinned size={16} />
            <span>Standard</span>
          </button>
          <button
            onClick={() => setView('cartogram')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              view === 'cartogram' 
                ? 'bg-background text-foreground shadow-sm ring-1 ring-border' 
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            }`}
          >
            <Map size={16} />
            <span>Cartogram</span>
          </button>
        </div>

        <Link 
          to="/admin" 
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors text-sm font-medium"
        >
          <Settings size={16} />
          Admin
        </Link>
      </header>

      {/* Main Map Content */}
      <main className="flex-1 relative w-full h-full bg-black/10">
        <div className={`absolute inset-0 transition-opacity duration-500 ${view === 'standard' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'}`}>
          <StandardMap />
        </div>
        <div className={`absolute inset-0 transition-opacity duration-500 ${view === 'cartogram' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'}`}>
          <CartogramMap />
        </div>
      </main>
    </div>
  );
}
