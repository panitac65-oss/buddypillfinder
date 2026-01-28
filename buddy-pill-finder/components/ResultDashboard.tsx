import React, { useEffect, useState } from 'react';
import { PillData, ClinicalDetails } from '../types';
import { getClinicalDetails } from '../services/geminiService';
import { ChevronLeftIcon, AlertTriangleIcon, ActivityIcon, FileTextIcon, PillIcon } from './Icons';

interface ResultDashboardProps {
  pillData: PillData;
  onBack: () => void;
}

const ResultDashboard: React.FC<ResultDashboardProps> = ({ pillData, onBack }) => {
  const [details, setDetails] = useState<ClinicalDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const data = await getClinicalDetails(pillData.name);
        setDetails(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [pillData.name]);

  return (
    <div className="h-full bg-slate-50 overflow-y-auto pb-20">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-gray-200 p-4 flex items-center z-10">
        <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-gray-100">
          <ChevronLeftIcon className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 truncate">{pillData.name}</h1>
      </div>

      <div className="p-4 max-w-3xl mx-auto space-y-4">
        
        {/* Confidence Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-start justify-between">
            <div>
               <h2 className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Identified Match</h2>
               <div className="text-3xl font-bold text-[#0284c7] mt-1">{pillData.confidence}% Confidence</div>
            </div>
            {pillData.confidence < 80 && (
                <div className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold flex items-center">
                    <AlertTriangleIcon className="w-3 h-3 mr-1" />
                    Verify Manually
                </div>
            )}
          </div>
          <p className="mt-3 text-slate-600">{pillData.description}</p>
          {pillData.imprint && <p className="mt-1 text-sm text-slate-500">Imprint detected: <span className="font-mono bg-slate-100 px-1 rounded">{pillData.imprint}</span></p>}
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-40 bg-gray-200 rounded-2xl"></div>
            <div className="h-40 bg-gray-200 rounded-2xl"></div>
          </div>
        ) : details ? (
          <>
            {/* Warnings - High Priority */}
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl">
              <div className="flex items-center text-red-700 mb-2">
                <AlertTriangleIcon className="w-5 h-5 mr-2" />
                <h3 className="font-bold">Boxed Warnings & Critical Alerts</h3>
              </div>
              <p className="text-red-900/80 text-sm leading-relaxed">{details.warnings}</p>
            </div>

            {/* Dosing Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center text-[#0284c7] mb-3">
                  <ActivityIcon className="w-5 h-5 mr-2" />
                  <h3 className="font-bold">Adult Dosing</h3>
                </div>
                <p className="text-slate-700 text-sm">{details.adultDosing}</p>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center text-[#0284c7] mb-3">
                  <ActivityIcon className="w-5 h-5 mr-2" />
                  <h3 className="font-bold">Pediatric Dosing</h3>
                </div>
                <p className="text-slate-700 text-sm">{details.pediatricDosing}</p>
              </div>
            </div>

             {/* Adjustments */}
             <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center text-slate-800 mb-3">
                  <FileTextIcon className="w-5 h-5 mr-2" />
                  <h3 className="font-bold">Renal & Hepatic Adjustments</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{details.adjustments}</p>
            </div>

            {/* Indication */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center text-slate-800 mb-3">
                  <PillIcon className="w-5 h-5 mr-2" />
                  <h3 className="font-bold">Primary Indications</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{details.indication}</p>
            </div>
          </>
        ) : (
          <div className="text-center p-10 text-slate-400">Unable to load clinical details.</div>
        )}

        <div className="text-center p-4">
          <p className="text-xs text-slate-400">
             Disclaimer: Data is AI-generated for simulation purposes. Always verify with official documentation before administration.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResultDashboard;