import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { Trash2, Edit2, PlayCircle, PauseCircle } from 'lucide-react';

interface Source {
  id: string;
  name: string;
  url: string;
  type: 'rss' | 'web_url';
  isActive: boolean;
  lastSynced?: Date;
}

export default function Dashboard() {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentSource, setCurrentSource] = useState<Partial<Source>>({ type: 'web_url', isActive: true });

  const sourcesCol = collection(db, 'sources');

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(sourcesCol);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Source));
      setSources(data);
    } catch (error) {
      console.error("Error fetching sources:", error);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSource.name || !currentSource.url) return;

    try {
      if (currentSource.id) {
        // Update
        const docRef = doc(db, 'sources', currentSource.id);
        await updateDoc(docRef, { ...currentSource });
      } else {
        // Add
        await addDoc(sourcesCol, {
          name: currentSource.name,
          url: currentSource.url,
          type: currentSource.type,
          isActive: currentSource.isActive,
          lastSynced: null
        });
      }
      setCurrentSource({ type: 'web_url', isActive: true });
      setIsEditing(false);
      fetchSources();
    } catch (error) {
      console.error("Error saving source:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this source?')) return;
    try {
      await deleteDoc(doc(db, 'sources', id));
      fetchSources();
    } catch (error) {
      console.error("Error deleting source:", error);
    }
  };

  const toggleActive = async (source: Source) => {
    try {
      await updateDoc(doc(db, 'sources', source.id), { isActive: !source.isActive });
      fetchSources();
    } catch (error) {
      console.error("Error toggling active status:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight">Admin Dashboard</h1>
          <Link to="/" className="text-sm font-medium text-accent hover:underline">← Back to Map</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-1 bg-card border border-border rounded-xl p-6 shadow-sm h-fit">
            <h2 className="text-xl font-semibold mb-6">{isEditing ? 'Edit Source' : 'Add New Source'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input 
                  type="text" 
                  value={currentSource.name || ''}
                  onChange={e => setCurrentSource({...currentSource, name: e.target.value})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">URL</label>
                <input 
                  type="url" 
                  value={currentSource.url || ''}
                  onChange={e => setCurrentSource({...currentSource, url: e.target.value})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select 
                  value={currentSource.type || 'web_url'}
                  onChange={e => setCurrentSource({...currentSource, type: e.target.value as 'rss' | 'web_url'})}
                  className="w-full px-3 py-2 bg-background border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="web_url">Web Article Scraper</option>
                  <option value="rss">RSS Feed</option>
                </select>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <input 
                  type="checkbox" 
                  checked={currentSource.isActive !== false}
                  onChange={e => setCurrentSource({...currentSource, isActive: e.target.checked})}
                  id="activeCheck"
                  className="rounded border-border text-accent focus:ring-accent"
                />
                <label htmlFor="activeCheck" className="text-sm font-medium">Active (Fetch on Schedule)</label>
              </div>
              <div className="pt-4 flex gap-2 justify-end">
                {isEditing && (
                  <button 
                    type="button" 
                    onClick={() => { setIsEditing(false); setCurrentSource({ type: 'web_url', isActive: true }); }}
                    className="px-4 py-2 text-sm font-medium text-foreground bg-muted rounded-md hover:bg-muted/80"
                  >
                    Cancel
                  </button>
                )}
                <button 
                  type="submit" 
                  className="px-4 py-2 text-sm font-medium text-white bg-accent rounded-md hover:bg-accent/90"
                >
                  {isEditing ? 'Update Source' : 'Add Source'}
                </button>
              </div>
            </form>
          </div>

          {/* List */}
          <div className="md:col-span-2">
            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground uppercase text-xs">
                  <tr>
                    <th className="px-6 py-4 font-medium">Name</th>
                    <th className="px-6 py-4 font-medium">URL & Type</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">Loading sources...</td></tr>
                  ) : sources.length === 0 ? (
                    <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">No sources configured yet.</td></tr>
                  ) : (
                    sources.map((source: Source) => (
                      <tr key={source.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4 font-medium">{source.name}</td>
                        <td className="px-6 py-4">
                          <div className="truncate max-w-[200px]" title={source.url}>{source.url}</div>
                          <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground">
                            {source.type.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => toggleActive(source)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${source.isActive ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'}`}
                          >
                            {source.isActive ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                            {source.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => { setIsEditing(true); setCurrentSource(source); }}
                              className="p-1.5 text-muted-foreground hover:text-accent rounded-md hover:bg-accent/10 transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDelete(source.id)}
                              className="p-1.5 text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
