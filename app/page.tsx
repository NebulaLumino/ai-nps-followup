'use client';
import { useState } from 'react';

export default function NPSFollowupPage() {
  const [npsData, setNpsData] = useState('');
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!npsData.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ npsData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setHistory(prev => [{ q: npsData, a: data.result }, ...prev]);
      setNpsData('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-rose-400 mb-2">📮 AI NPS Follow-Up Customizer</h1>
          <p className="text-gray-400">Generate personalized follow-up messages for detractors based on their score and context.</p>
        </div>

        <div className="rounded-xl border border-rose-500/30 p-6 mb-6 bg-rose-500/10">
          <label className="block text-sm text-gray-300 mb-2 font-medium">
            Detractor NPS Entry (NPS score + context — one per line for batch)
          </label>
          <textarea
            className="w-full bg-gray-900/60 border border-gray-700 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-rose-500 transition-colors"
            rows={10}
            placeholder={"NPS Score: 2 — 'The onboarding was a nightmare. Took 3 hours just to set up.'\n\nNPS Score: 4 — 'Product seems good but support never replied to my email.'\n\nNPS Score: 1 — 'Worst experience ever. Billed for a month I cancelled. Want a full refund.'\n\nNPS Score: 3 — 'Too complicated for what I need. Dropbox is simpler.'"}
            value={npsData}
            onChange={e => setNpsData(e.target.value)}
            disabled={loading}
          />
          <button
            onClick={generate}
            disabled={loading || !npsData.trim()}
            className="mt-4 px-6 py-3 rounded-lg font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors disabled:opacity-50"
          >
            {loading ? '⏳ Crafting Messages...' : '✉️ Generate Custom Follow-Up Messages'}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        </div>

        {history.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-300">Generated Messages</h2>
            {history.map((item, i) => (
              <div key={i} className="rounded-xl border border-gray-700 bg-gray-900/50 p-5">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Input</p>
                <pre className="text-gray-300 text-sm mb-4 whitespace-pre-wrap font-mono">{item.q}</pre>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Custom Follow-Up Messages</p>
                <div className="text-gray-100 text-sm whitespace-pre-wrap">{item.a}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
