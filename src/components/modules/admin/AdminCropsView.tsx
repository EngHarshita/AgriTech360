/**
 * AdminCropsView — Crop advisory AI records for admin oversight
 * Displays crop recommendation model info and allows admins to test predictions
 */
import React from 'react';
import { Sprout, Cpu, Database, CheckCircle2 } from 'lucide-react';
import { Card } from '../../common/Card';
import { Badge } from '../../common/Badge';

const CROP_CLASSES = [
  'rice', 'maize', 'chickpea', 'kidneybeans', 'pigeonpeas', 'mothbeans',
  'mungbean', 'blackgram', 'lentil', 'pomegranate', 'banana', 'mango',
  'grapes', 'watermelon', 'muskmelon', 'apple', 'orange', 'papaya',
  'coconut', 'cotton', 'jute', 'coffee', 'wheat',
];

export const AdminCropsView: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="pb-4 border-b border-black/[0.08]">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-3">
          <Sprout className="w-7 h-7 text-emerald-600" /> Crop Advisory Records
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
          AI-powered crop recommendation system overview. Random Forest model trained on ICAR dataset.
        </p>
      </div>

      {/* Model Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5 border border-black/[0.06] shadow-sm bg-white">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">ML Model</span>
          </div>
          <p className="text-lg font-black text-slate-900">Random Forest</p>
          <p className="text-xs text-slate-500 mt-1">Ensemble classifier with 100 decision trees</p>
          <Badge variant="success" size="sm" className="mt-3">Model Loaded</Badge>
        </Card>

        <Card className="p-5 border border-black/[0.06] shadow-sm bg-white">
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-5 h-5 text-sky-600" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">Training Dataset</span>
          </div>
          <p className="text-lg font-black text-slate-900">2,200 Records</p>
          <p className="text-xs text-slate-500 mt-1">Crop_recommendation.csv — ICAR-sourced soil & climate data</p>
          <Badge variant="info" size="sm" className="mt-3">22 Crop Classes</Badge>
        </Card>

        <Card className="p-5 border border-black/[0.06] shadow-sm bg-white">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-[#0B6B53]" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-500">Input Features</span>
          </div>
          <p className="text-lg font-black text-slate-900">7 Parameters</p>
          <p className="text-xs text-slate-500 mt-1">N, P, K, Temperature, Humidity, pH, Rainfall</p>
          <Badge variant="success" size="sm" className="mt-3">FastAPI Service</Badge>
        </Card>
      </div>

      {/* Supported Crop Classes */}
      <Card className="p-6 border border-black/[0.06] shadow-sm bg-white">
        <h2 className="text-sm font-black text-slate-900 mb-1">Supported Crop Classes ({CROP_CLASSES.length})</h2>
        <p className="text-xs text-slate-500 mb-4">
          The model predicts one of the following crops based on soil and climate parameters.
        </p>
        <div className="flex flex-wrap gap-2">
          {CROP_CLASSES.map((crop) => (
            <span
              key={crop}
              className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 capitalize"
            >
              {crop}
            </span>
          ))}
        </div>
      </Card>

      {/* Model Pipeline Info */}
      <Card className="p-6 border border-black/[0.06] shadow-sm bg-white">
        <h2 className="text-sm font-black text-slate-900 mb-3">Prediction Pipeline</h2>
        <div className="space-y-3">
          {[
            { step: '1', label: 'Farmer enters soil & climate values', desc: 'N, P, K, Temperature, Humidity, pH, Rainfall via frontend form' },
            { step: '2', label: 'Request sent to Node.js backend', desc: 'POST /api/v1/crops/recommend — authenticated farmer endpoint' },
            { step: '3', label: 'Backend proxies to FastAPI ML service', desc: 'POST http://localhost:8000/predict — Random Forest model inference' },
            { step: '4', label: 'Model returns predicted crop', desc: 'JSON response with predicted crop name and confidence scores' },
            { step: '5', label: 'Frontend displays recommendation', desc: 'Crop profile, soil advice, and planting instructions shown to farmer' },
          ].map(({ step, label, desc }) => (
            <div key={step} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-black shrink-0">
                {step}
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">{label}</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
