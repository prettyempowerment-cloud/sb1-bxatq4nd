import { useState, useEffect } from 'react';
import { ArrowLeft, FileText, Save, Loader, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { AppointmentSummary } from '../lib/supabase';

interface AppointmentPrepProps {
  onBack: () => void;
}

export default function AppointmentPrep({ onBack }: AppointmentPrepProps) {
  const { user } = useAuth();
  const [symptoms, setSymptoms] = useState('');
  const [medications, setMedications] = useState('');
  const [concerns, setConcerns] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<{ summary: string; questions: string } | null>(null);
  const [savedSummaries, setSavedSummaries] = useState<AppointmentSummary[]>([]);

  useEffect(() => {
    loadSummaries();
  }, []);

  const loadSummaries = async () => {
    const { data } = await supabase
      .from('appointment_summaries')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setSavedSummaries(data);
    }
  };

  const generateSummary = async () => {
    if (!symptoms.trim() && !medications.trim() && !concerns.trim()) return;

    setLoading(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-appointment-prep`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptoms, medications, concerns }),
      });

      const data = await response.json();
      setResult({ summary: data.summary, questions: data.questions });
    } catch (error) {
      console.error('Error generating summary:', error);
      setResult({
        summary: 'Error generating summary. Please try again.',
        questions: '',
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSummary = async () => {
    if (!result || !user) return;

    setSaving(true);
    try {
      await supabase.from('appointment_summaries').insert({
        user_id: user.id,
        symptoms,
        medications,
        concerns,
        formatted_summary: result.summary,
        questions: result.questions,
      });

      await loadSummaries();
      setSymptoms('');
      setMedications('');
      setConcerns('');
      setResult(null);
    } catch (error) {
      console.error('Error saving summary:', error);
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
            <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-cyan-600" />
            </div>
            <h2 className="text-2xl font-light text-gray-800">Doctor Appointment Prep</h2>
          </div>

          <p className="text-gray-600 mb-6 leading-relaxed">
            Enter your symptoms, medications, and concerns. Get a clear summary and smart questions to ask.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Symptoms Since Last Visit
              </label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none resize-none"
                placeholder="New fatigue, headaches getting worse, tingling in feet..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Medications & Changes
              </label>
              <textarea
                value={medications}
                onChange={(e) => setMedications(e.target.value)}
                className="w-full h-24 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none resize-none"
                placeholder="Taking vitamin D 2000 IU daily, stopped taking aspirin due to stomach issues..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Questions & Concerns
              </label>
              <textarea
                value={concerns}
                onChange={(e) => setConcerns(e.target.value)}
                className="w-full h-24 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none resize-none"
                placeholder="Worried about disease progression, want to discuss alternative treatments..."
              />
            </div>
          </div>

          <button
            onClick={generateSummary}
            disabled={loading || (!symptoms.trim() && !medications.trim() && !concerns.trim())}
            className="mt-6 bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Generate Summary
              </>
            )}
          </button>
        </div>

        {result && (
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-medium text-gray-800">Your Appointment Brief</h3>
              <button
                onClick={saveSummary}
                disabled={saving}
                className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-medium text-gray-800 mb-3">Summary</h4>
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap text-gray-700 leading-relaxed font-sans">
                    {result.summary}
                  </pre>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-medium text-gray-800 mb-3">Questions to Ask</h4>
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap text-gray-700 leading-relaxed font-sans">
                    {result.questions}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {savedSummaries.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <h3 className="text-xl font-medium text-gray-800 mb-6">Saved Summaries</h3>
            <div className="space-y-4">
              {savedSummaries.map((summary) => (
                <div key={summary.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-2">
                    {new Date(summary.created_at).toLocaleDateString()}
                  </p>
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-sans">
                      {summary.formatted_summary}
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
