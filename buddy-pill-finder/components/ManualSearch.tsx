import React, { useState } from 'react';
import { identifyPillManual } from '../services/geminiService';
import { PillData } from '../types';
import { SearchIcon, ChevronLeftIcon } from './Icons';

interface ManualSearchProps {
  onResult: (data: PillData) => void;
  onBack: () => void;
}

const COLORS = ['White', 'Off-white', 'Blue', 'Red', 'Yellow', 'Green', 'Orange', 'Pink', 'Purple', 'Brown', 'Black', 'Clear'];
const SHAPES = ['Round', 'Oval', 'Capsule', 'Oblong', 'Square', 'Diamond', 'Triangle', 'Pentagon', 'Hexagon', 'Octagon'];

const ManualSearch: React.FC<ManualSearchProps> = ({ onResult, onBack }) => {
  const [imprint, setImprint] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [shape, setShape] = useState(SHAPES[0]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await identifyPillManual(shape, color, imprint);
      onResult(result);
    } catch (error) {
      console.error(error);
      alert("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto w-full h-full overflow-y-auto">
      <button onClick={onBack} className="flex items-center text-gray-500 mb-6 hover:text-[#0284c7]">
        <ChevronLeftIcon className="w-5 h-5 mr-1" /> Back
      </button>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Manual Identifier</h2>
        <p className="text-slate-500 mt-2">Describe the physical characteristics of the pill to cross-reference our database simulation.</p>
      </div>

      <form onSubmit={handleSearch} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Imprint Code</label>
          <input 
            type="text" 
            value={imprint}
            onChange={(e) => setImprint(e.target.value)}
            placeholder="e.g., L484, 500, IP 203"
            className="w-full p-4 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-[#0284c7] outline-none transition-shadow text-lg"
          />
          <p className="text-xs text-gray-400 mt-1">Enter numbers or letters visible on the pill.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Color</label>
            <select 
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-[#0284c7] outline-none"
            >
              {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Shape</label>
            <select 
              value={shape}
              onChange={(e) => setShape(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-[#0284c7] outline-none"
            >
              {SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className={`w-full py-4 rounded-xl text-white font-bold text-lg flex items-center justify-center shadow-lg transform transition-transform active:scale-95 ${loading ? 'bg-gray-400' : 'bg-[#0284c7] hover:bg-sky-700'}`}
        >
          {loading ? (
             <span>Running Analysis...</span>
          ) : (
            <>
              <SearchIcon className="w-5 h-5 mr-2" /> Identify Pill
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ManualSearch;