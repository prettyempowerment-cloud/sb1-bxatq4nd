import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Calendar, FileText, FlaskConical } from 'lucide-react';
import TimelineBuilder from './TimelineBuilder';
import AppointmentPrep from './AppointmentPrep';
import LabExplainer from './LabExplainer';

type Tool = 'timeline' | 'appointment' | 'lab' | null;

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [activeTool, setActiveTool] = useState<Tool>(null);

  if (activeTool === 'timeline') {
    return <TimelineBuilder onBack={() => setActiveTool(null)} />;
  }

  if (activeTool === 'appointment') {
    return <AppointmentPrep onBack={() => setActiveTool(null)} />;
  }

  if (activeTool === 'lab') {
    return <LabExplainer onBack={() => setActiveTool(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-light text-gray-800">Health Advocate</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.email}</span>
            <button
              onClick={signOut}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-light text-gray-800 mb-4">
            Organize Your Health Story
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Transform scattered medical notes into clear, organized information
            that helps you advocate for yourself.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <button
            onClick={() => setActiveTool('timeline')}
            className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 text-left border-2 border-transparent hover:border-teal-500"
          >
            <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-teal-500 transition-colors">
              <Calendar className="w-6 h-6 text-teal-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-3">
              Build My Health Timeline
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Transform scattered symptoms, diagnoses, and events into a clear chronological story.
            </p>
          </button>

          <button
            onClick={() => setActiveTool('appointment')}
            className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 text-left border-2 border-transparent hover:border-cyan-500"
          >
            <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-cyan-500 transition-colors">
              <FileText className="w-6 h-6 text-cyan-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-3">
              Prep My Doctor Appointment
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Create a clear summary and smart questions for your next visit.
            </p>
          </button>

          <button
            onClick={() => setActiveTool('lab')}
            className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 text-left border-2 border-transparent hover:border-emerald-500"
          >
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-emerald-500 transition-colors">
              <FlaskConical className="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-3">
              Explain My Lab Results
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Get plain-language explanations of your test results.
            </p>
          </button>
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500">
            This tool organizes information. It does not diagnose or replace medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
