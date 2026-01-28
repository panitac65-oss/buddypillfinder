import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CameraIcon, XIcon, AlertTriangleIcon } from './Icons';
import { identifyPillImage } from '../services/geminiService';
import { PillData } from '../types';

interface CameraViewProps {
  onCapture: (data: PillData) => void;
  onClose: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera error:", err);
        setError("Unable to access camera. Please check permissions.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsAnalyzing(true);
    setError(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw current frame
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]; // Remove prefix

      try {
        const result = await identifyPillImage(base64Image);
        onCapture(result);
      } catch (err) {
        setError("Failed to identify pill. Please try again or use manual search.");
      } finally {
        setIsAnalyzing(false);
      }
    }
  }, [onCapture]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = (reader.result as string).split(',')[1];
      try {
        const result = await identifyPillImage(base64String);
        onCapture(result);
      } catch (err) {
        setError("Failed to analyze uploaded image.");
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col h-full">
      {/* Header */}
      <div className="absolute top-0 w-full p-4 flex justify-between items-center z-10 text-white bg-gradient-to-b from-black/50 to-transparent">
        <h2 className="text-lg font-semibold tracking-wide">Visual ID</h2>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full backdrop-blur-md">
          <XIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Camera Viewport */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-gray-900">
        {!error ? (
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="absolute inset-0 w-full h-full object-cover" 
            />
        ) : (
            <div className="text-white text-center p-6">
                <AlertTriangleIcon className="w-12 h-12 mx-auto mb-4 text-red-500" />
                <p>{error}</p>
            </div>
        )}
        
        {/* Targeting Frame */}
        {!isAnalyzing && !error && (
            <div className="relative border-2 border-[#0284c7] rounded-lg w-64 h-64 shadow-[0_0_0_1000px_rgba(0,0,0,0.6)] animate-pulse">
                <div className="absolute top-0 left-0 border-t-4 border-l-4 border-[#0284c7] w-8 h-8 -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 border-t-4 border-r-4 border-[#0284c7] w-8 h-8 -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 border-b-4 border-l-4 border-[#0284c7] w-8 h-8 -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 border-b-4 border-r-4 border-[#0284c7] w-8 h-8 -mb-1 -mr-1"></div>
                <p className="absolute -bottom-8 w-full text-center text-white/90 text-sm font-medium">Place pill inside frame</p>
            </div>
        )}

        {isAnalyzing && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                <div className="w-16 h-16 border-4 border-[#0284c7] border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-white font-medium text-lg animate-pulse">Analyzing Structure...</p>
            </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-black/80 p-6 flex justify-around items-center">
        <label className="flex flex-col items-center gap-1 cursor-pointer text-gray-400 hover:text-white">
          <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          <div className="p-3 rounded-full border border-gray-600">
             <span className="text-xs font-semibold">UPLOAD</span>
          </div>
        </label>

        <button 
          onClick={handleCapture}
          disabled={isAnalyzing || !!error}
          className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        >
          <div className="w-16 h-16 bg-[#0284c7] rounded-full border-2 border-white"></div>
        </button>

        <div className="w-12"></div> {/* Spacer for balance */}
      </div>

      {/* Hidden Canvas for Capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraView;