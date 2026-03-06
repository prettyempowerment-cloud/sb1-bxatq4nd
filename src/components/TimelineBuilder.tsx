import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Save, Loader, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { MedicalTimeline } from '../lib/supabase';

interface TimelineBuilderProps {
  onBack: () => void;
}

export default function TimelineBuilder({ onBack }: TimelineBuilderProps) {
  const { user } = useAuth();
  const [rawInput, setRawInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [savedTimelines, setSavedTimelines] = useState<MedicalTimeline[]>([]);

  useEffect(() => {
    loadTimelines();
  }, []);

  const loadTimelines = async () => {
    const { data } = await supabase
      .from('medical_timelines')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setSavedTimelines(data);
    }
  };

  const generateTimeline = async () => {
    if (!rawInput.trim()) return;

    setLoading(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-timeline`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ input: rawInput }),
      });

      const data = await response.json();
      setResult(data.timeline);
    } catch (error) {
      console.error('Error generating timeline:', error);
      setResult('Error generating timeline. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveTimeline = async () => {
    if (!result || !user) return;

    setSaving(true);
    try {
      await supabase.from('medical_timelines').insert({
        user_id: user.id,
        raw_input: rawInput,
        formatted_output: result,
      });

      await loadTimelines();
      setRawInput('');
      setResult(null);
    } catch (error) {
      console.error('Error saving timeline:', error);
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
            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-teal-600" />
            </div>
            <h2 className="text-2xl font-light text-gray-800">Medical Timeline Builder</h2>
          </div>

          <p className="text-gray-600 mb-6 leading-relaxed">
            Paste your messy notes: symptoms, diagnoses, treatments, dates. The AI will organize them into a clear chronological timeline.
          </p>

          <textarea
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none"
            placeholder="Example: 2019 optic neuritis, vision problems, referred to neurologist. 2021 numbness in left hand, MRI showed lesions. 2023 official MS diagnosis after multiple episodes..."
          />

          <button
            onClick={generateTimeline}
            disabled={loading || !rawInput.trim()}
            className="mt-4 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Plus className="w-5 h-5" />
                Generate Timeline
              </>
            )}
          </button>
        </div>

        {result && (
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-medium text-gray-800">Your Organized Timeline</h3>
              <button
                onClick={saveTimeline}
                disabled={saving}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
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

        {savedTimelines.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <h3 className="text-xl font-medium text-gray-800 mb-6">Saved Timelines</h3>
            <div className="space-y-4">
              {savedTimelines.map((timeline) => (
                <div key={timeline.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-2">
                    {new Date(timeline.created_at).toLocaleDateString()}
                  </p>
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-sans">
                      {timeline.formatted_output}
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
