import { useState, useEffect } from 'react';
import { ArrowLeft, FlaskConical, Save, Loader, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { LabResult } from '../lib/supabase';

interface LabExplainerProps {
  onBack: () => void;
}

export default function LabExplainer({ onBack }: LabExplainerProps) {
  const { user } = useAuth();
  const [rawResults, setRawResults] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [savedResults, setSavedResults] = useState<LabResult[]>([]);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    const { data } = await supabase
      .from('lab_results')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setSavedResults(data);
    }
  };

  const explainResults = async () => {
    if (!rawResults.trim()) return;

    setLoading(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/explain-lab-results`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ results: rawResults }),
      });

      const data = await response.json();
      setResult(data.explanation);
    } catch (error) {
      console.error('Error explaining results:', error);
      setResult('Error explaining results. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveResults = async () => {
    if (!result || !user) return;

    setSaving(true);
    try {
      await supabase.from('lab_results').insert({
        user_id: user.id,
        raw_results: rawResults,
        plain_language_explanation: result,
      });

      await loadResults();
      setRawResults('');
      setResult(null);
    } catch (error) {
      console.error('Error saving results:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-8 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <FlaskConical className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-light text-gray-800">Lab Result Explainer</h2>
          </div>

          <p className="text-gray-600 mb-6 leading-relaxed">
            Paste your lab results. Get plain-language explanations of what they mean.
          </p>

          <textarea
            value={rawResults}
            onChange={(e) => setRawResults(e.target.value)}
            className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none"
            placeholder="Example: Ferritin 15 ng/mL (normal 30-200), Vitamin D 18 ng/mL (normal 30-100), TSH 3.2 mIU/L (normal 0.4-4.0)..."
          />

          <button
            onClick={explainResults}
            disabled={loading || !rawResults.trim()}
            className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Explaining...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Explain Results
              </>
            )}
          </button>
        </div>

        {result && (
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-medium text-gray-800">Plain Language Explanation</h3>
              <button
                onClick={saveResults}
                disabled={saving}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap text-gray-700 leading-relaxed font-sans">
                {result}
              </pre>
            </div>
          </div>
        )}

        {savedResults.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <h3 className="text-xl font-medium text-gray-800 mb-6">Saved Explanations</h3>
            <div className="space-y-4">
              {savedResults.map((labResult) => (
                <div key={labResult.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-2">
                    {new Date(labResult.created_at).toLocaleDateString()}
                  </p>
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-sans">
                      {labResult.plain_language_explanation}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
