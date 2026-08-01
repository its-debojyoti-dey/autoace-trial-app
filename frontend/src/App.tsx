import { useState, useEffect } from 'react';
import { ClerkProvider, SignedIn, SignedOut, SignInButton, UserButton, useAuth } from '@clerk/clerk-react';
import { ModeSelector } from './components/ModeSelector';
import { BatchUploader } from './components/BatchUploader';
import { ProgressTracker } from './components/ProgressTracker';
import { CostMetricsCard } from './components/CostMetricsCard';
import { ResultsTable } from './components/ResultsTable';
import axios from 'axios';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || 'pk_test_dummy_clerk_key';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

function AppContent() {
  const [selectedMode, setSelectedMode] = useState<string>('direct_gemini_flash');
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null);
  const [batchData, setBatchData] = useState<any>(null);
  const { getToken } = useAuth();

  useEffect(() => {
    if (!activeBatchId) return;
    const interval = setInterval(async () => {
      try {
        const token = (await getToken()) || 'pk_test_dummy_clerk_key';
        const res = await axios.get(`${API_BASE_URL}/api/evaluations/batch/${activeBatchId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBatchData(res.data);
        if (res.data.status === 'completed' || res.data.status === 'failed') {
          clearInterval(interval);
        }
      } catch (err) {
        console.error('Failed to poll batch status:', err);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [activeBatchId, getToken]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-bold text-indigo-600">AutoAce AI Audio Classifier</h1>
        <SignedIn><UserButton /></SignedIn>
        <SignedOut>
          <SignInButton mode="modal">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition">
              Sign In
            </button>
          </SignInButton>
        </SignedOut>
      </nav>

      <main className="max-w-5xl mx-auto p-8">
        <SignedIn>
          <h2 className="text-lg font-bold text-gray-800 mb-4">Select Evaluation Mode</h2>
          <ModeSelector selectedMode={selectedMode} onSelectMode={setSelectedMode} />
          <BatchUploader selectedMode={selectedMode} onBatchCreated={setActiveBatchId} />
          {batchData && (
            <div className="mt-8 space-y-6">
              <ProgressTracker
                status={batchData.status}
                totalFiles={batchData.total_files ?? 0}
                processedFiles={batchData.results?.length ?? 0}
              />
              <CostMetricsCard
                mode={batchData.mode}
                totalCost={batchData.total_cost ?? 0}
                totalFiles={batchData.total_files ?? 0}
              />
              {batchData.results && batchData.results.length > 0 && (
                <ResultsTable results={batchData.results} mode={batchData.mode} />
              )}
            </div>
          )}
        </SignedIn>
        <SignedOut>
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-4">Please Sign In to Access Evaluation Dashboard</h2>
          </div>
        </SignedOut>
      </main>
    </div>
  );
}

export function App() {
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <AppContent />
    </ClerkProvider>
  );
}

export default App;
