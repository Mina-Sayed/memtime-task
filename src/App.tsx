import { useState, useEffect } from 'react';
import type { ComponentType } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Building2, Clock, PlusCircle } from 'lucide-react';
import { TreeView } from './components/TreeView';
import { TimeEntriesList } from './components/TimeEntriesList';
import { TimeEntryForm } from './components/TimeEntryForm';
import { RateLimitBanner } from './components/RateLimitBanner';
import { RateLimitProvider } from './context/RateLimitContext';
import { useRateLimit } from './hooks/useRateLimit';
import { setOnRateLimit } from './api/client';
import type { TimeEntry } from './types';

/** React Query client configuration */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/** Tab identifier */
type TabId = 'hierarchy' | 'entries' | 'form';

/** Tab configuration */
interface TabConfig {
  id: TabId;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const TABS: TabConfig[] = [
  { id: 'hierarchy', label: 'Hierarchy', icon: Building2 },
  { id: 'entries', label: 'Time Entries', icon: Clock },
  { id: 'form', label: 'New Entry', icon: PlusCircle },
];

/**
 * Connects the API rate limit callback to React context
 */
function RateLimitConnector() {
  const { triggerRateLimit } = useRateLimit();

  useEffect(() => {
    return setOnRateLimit(triggerRateLimit);
  }, [triggerRateLimit]);

  return null;
}

/**
 * Main application content
 */
function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>('hierarchy');
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);

  const mainClassName =
    activeTab === 'hierarchy'
      ? 'w-full px-4 py-6 flex-1 flex min-h-0'
      : 'max-w-6xl mx-auto px-4 py-6 flex-1';

  const handleEditEntry = (entry: TimeEntry) => {
    setEditingEntry(entry);
    setActiveTab('form');
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
    setActiveTab('entries');
  };

  const handleFormSuccess = () => {
    if (editingEntry) {
      setEditingEntry(null);
      setActiveTab('entries');
    }
  };

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    // Reset editing state when switching to form tab
    if (tabId === 'form' && activeTab !== 'form') {
      setEditingEntry(null);
    }
  };

  const getTabLabel = (tab: TabConfig): string => {
    if (tab.id === 'form' && editingEntry) {
      return 'Edit Entry';
    }
    return tab.label;
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Rate Limit Banner */}
      <RateLimitBanner />
      <RateLimitConnector />

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Memtime Integration</h1>
          <p className="text-sm text-gray-500 mt-1">Time tracking management system</p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200" aria-label="Main navigation">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1" role="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" aria-hidden="true" />
                {getTabLabel(tab)}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className={mainClassName}>
        {activeTab === 'hierarchy' && (
          <div id="panel-hierarchy" role="tabpanel" aria-labelledby="tab-hierarchy" className="flex-1 min-h-0">
            <TreeView />
          </div>
        )}
        {activeTab === 'entries' && (
          <div id="panel-entries" role="tabpanel" aria-labelledby="tab-entries">
            <TimeEntriesList onEdit={handleEditEntry} />
          </div>
        )}
        {activeTab === 'form' && (
          <div id="panel-form" role="tabpanel" aria-labelledby="tab-form">
            <TimeEntryForm
              editEntry={editingEntry}
              onCancel={editingEntry ? handleCancelEdit : undefined}
              onSuccess={handleFormSuccess}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
          Memtime Integration Task — Senior JavaScript Engineer Position
        </div>
      </footer>
    </div>
  );
}

/**
 * Root application component with providers
 */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RateLimitProvider>
        <AppContent />
      </RateLimitProvider>
    </QueryClientProvider>
  );
}
