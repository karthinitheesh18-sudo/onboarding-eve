import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Image as ImageIcon, Check, VideoOff, RefreshCw } from 'lucide-react';

interface AvatarPreset {
  id: string;
  emoji: string;
  label: string;
  gradient: {
    from: string;
    to: string;
    colors: [string, string];
  };
}

const PRESETS: AvatarPreset[] = [
  { id: 'dev', emoji: '👩‍💻', label: 'Neo Techie', gradient: { from: 'from-pink-500', to: 'to-indigo-600', colors: ['#ec4899', '#4f46e5'] } },
  { id: 'astro', emoji: '🧑‍🚀', label: 'Star Voyager', gradient: { from: 'from-cyan-500', to: 'to-blue-700', colors: ['#06b6d4', '#1d4ed8'] } },
  { id: 'fox', emoji: '🦊', label: 'Crafty Fox', gradient: { from: 'from-amber-400', to: 'to-rose-600', colors: ['#fbbf24', '#e11d48'] } },
  { id: 'owl', emoji: '🦉', label: 'Sovereign Owl', gradient: { from: 'from-violet-500', to: 'to-purple-900', colors: ['#8b5cf6', '#581c87'] } },
  { id: 'art', emoji: '🎨', label: 'Pixel Artist', gradient: { from: 'from-emerald-400', to: 'to-teal-700', colors: ['#34d399', '#0f766e'] } },
  { id: 'lion', emoji: '🦁', label: 'Solar Lion', gradient: { from: 'from-yellow-400', to: 'to-orange-600', colors: ['#facc15', '#ea580c'] } },
  { id: 'panda', emoji: '🐼', label: 'Zonked Panda', gradient: { from: 'from-slate-400', to: 'to-slate-800', colors: ['#94a3b8', '#1e293b'] } }
];

interface ProfileAvatarSettingsProps {
  profileImg: string;
  avatarType: 'upload' | 'camera' | 'preset';
  presetAvatarId: string;
  onChange: (data: { profileImg: string; avatarType: 'upload' | 'camera' | 'preset'; presetAvatarId: string }) => void;
}

export default function ProfileAvatarSettings({
  profileImg,
  avatarType,
  presetAvatarId,
  onChange
}: ProfileAvatarSettingsProps) {
  const [activeTab, setActiveTab] = useState<'preset' | 'upload' | 'camera'>(avatarType);
  const [isDragging, setIsDragging] = useState(false);
  
  // Camera variables
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Trigger preset rendering on canvas when clicking a preset
  const handlePresetSelect = (preset: AvatarPreset) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Create Gradient Background
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, preset.gradient.colors[0]);
      grad.addColorStop(1, preset.gradient.colors[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      
      // Draw centered Emoji
      ctx.font = '130px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Shift slightly down for beautiful visual balance
      ctx.fillText(preset.emoji, 128, 136);
      
      const dataUri = canvas.toDataURL('image/png');
      onChange({
        profileImg: dataUri,
        avatarType: 'preset',
        presetAvatarId: preset.id
      });
    }
  };

  // Auto-generate first preset as default if no profileImg exists
  useEffect(() => {
    if (!profileImg && activeTab === 'preset') {
      handlePresetSelect(PRESETS[0]);
    }
  }, []);

  // Shutdown camera when component unmounts or active tab changes
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [activeTab]);

  const stopCameraStream = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setIsCameraLoading(true);
    stopCameraStream();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 300 },
          height: { ideal: 300 },
          facingMode: 'user'
        },
        audio: false
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => {
          console.error("Video play error:", err);
        });
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      if (err.name === 'NotAllowedError') {
        setCameraError("Camera access denied. Please grant permission in your browser.");
      } else {
        setCameraError("No camera device found or it is already in use.");
      }
    } finally {
      setIsCameraLoading(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const size = Math.min(video.videoWidth, video.videoHeight);
        canvas.width = 300;
        canvas.height = 300;
        
        // Center crop square drawing from rectangle video feed
        const startX = (video.videoWidth - size) / 2;
        const startY = (video.videoHeight - size) / 2;
        
        ctx.drawImage(video, startX, startY, size, size, 0, 0, 300, 300);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        
        // Save
        onChange({
          profileImg: dataUrl,
          avatarType: 'camera',
          presetAvatarId: ''
        });
        
        // Stop stream
        stopCameraStream();
      }
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Please upload a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onChange({
          profileImg: e.target.result as string,
          avatarType: 'upload',
          presetAvatarId: ''
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-full select-none" id="avatar-settings-container">
      {/* Tab Selectors */}
      <div className="flex bg-white/35 backdrop-blur-xs p-1.5 rounded-2xl mb-5 space-x-1 border border-white/50 shadow-sm">
        <button
          type="button"
          onClick={() => { setActiveTab('preset'); stopCameraStream(); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold rounded-xl transition-all duration-200 outline-none
            ${activeTab === 'preset' 
              ? 'bg-white/85 text-blue-800 shadow-xs border border-white/40' 
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/20'
            }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          Presets
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('upload'); stopCameraStream(); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold rounded-xl transition-all duration-200 outline-none
            ${activeTab === 'upload' 
              ? 'bg-white/85 text-blue-800 shadow-xs border border-white/40' 
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/20'
            }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Upload
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('camera'); startCamera(); }}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-bold rounded-xl transition-all duration-200 outline-none
            ${activeTab === 'camera' 
              ? 'bg-white/85 text-blue-800 shadow-xs border border-white/40' 
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/20'
            }`}
        >
          <Camera className="w-3.5 h-3.5" />
          Camera
        </button>
      </div>

      {/* Main Image Avatar Preview (Circular, Elegant) */}
      <div className="flex flex-col items-center justify-center mb-6">
        <div className="relative group">
          <div className="absolute inset-0 bg-blue-100 rounded-full blur-lg scale-95 opacity-50 group-hover:opacity-80 transition-opacity"></div>
          
          {profileImg ? (
            <img
              src={profileImg}
              alt="Avatar Preview"
              referrerPolicy="no-referrer"
              className="relative w-36 h-36 rounded-full object-cover border-4 border-white/80 shadow-md bg-white/40 backdrop-blur-xs"
            />
          ) : (
            <div className="relative w-36 h-36 rounded-full border-4 border-dashed border-white/50 bg-white/30 backdrop-blur-xs flex flex-col items-center justify-center text-slate-500">
              <ImageIcon className="w-10 h-10 mb-1 opacity-60" />
              <span className="text-[10px] font-mono">No Image</span>
            </div>
          )}
          
          <span className="absolute bottom-1 right-1 bg-blue-600 text-white p-2 rounded-full shadow-lg text-[10px] uppercase font-bold tracking-wider font-mono">
            {activeTab}
          </span>
        </div>
      </div>

      {/* Dynamic Tab Body */}
      <div className="flex-1 flex flex-col justify-center min-h-[220px]">
        {/* Tab 1: Presets */}
        {activeTab === 'preset' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-150">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono mb-3 text-center">
              Choose Canvas Emoji Preset
            </h4>
            
            <div className="grid grid-cols-4 gap-2.5 max-h-[170px] overflow-y-auto pr-1">
              {PRESETS.map((pst) => {
                const isSelected = presetAvatarId === pst.id && avatarType === 'preset';
                return (
                  <button
                    key={pst.id}
                    type="button"
                    onClick={() => handlePresetSelect(pst)}
                    className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center transition-all duration-200 bg-gradient-to-br ${pst.gradient.from} ${pst.gradient.to} hover:scale-105 active:scale-95 shadow-sm
                      ${isSelected ? 'ring-4 ring-offset-2 ring-blue-600 ring-offset-white' : ''}
                    `}
                  >
                    <span className="text-3xl filter drop-shadow-sm">{pst.emoji}</span>
                    <span className="text-[8px] text-white/90 font-medium tracking-tight mt-1 text-center font-sans">
                      {pst.label}
                    </span>
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white rounded-full p-0.5 shadow-md">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Dotted Drag & Drop Area */}
        {activeTab === 'upload' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]); }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center min-h-[150px]
                ${isDragging 
                  ? 'border-blue-500/80 bg-blue-105/45 scale-[1.01] shadow-xs' 
                  : 'border-white/50 hover:border-white/85 hover:bg-white/55 bg-white/35 backdrop-blur-xs shadow-xs'
                }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0]); }}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-slate-400 mb-2.5 animate-bounce" />
              <p className="text-xs font-semibold text-slate-700">Drag photo here, or browse</p>
              <p className="text-[10px] text-slate-400 mt-1 font-mono">JPG, PNG, base64 parsed</p>
            </div>
          </div>
        )}

        {/* Tab 3: Camera */}
        {activeTab === 'camera' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-150 text-center flex flex-col justify-center items-center h-full">
            <canvas ref={canvasRef} className="hidden" />
            
            {cameraError ? (
              <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <VideoOff className="w-8 h-8 text-rose-500 mb-2" />
                <p className="text-xs font-semibold text-rose-800">{cameraError}</p>
                <button
                  type="button"
                  onClick={startCamera}
                  className="mt-3 flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] uppercase font-bold tracking-wider font-mono py-2 px-3.5 rounded-xl transition"
                >
                  <RefreshCw className="w-3 h-3" /> Retry Device
                </button>
              </div>
            ) : cameraStream ? (
              <div className="w-full flex flex-col items-center bg-slate-950 p-2.5 rounded-3xl border border-slate-800 relative shadow-inner">
                {/* Live Stream Stream */}
                <div className="relative w-full aspect-square max-w-[170px] rounded-2xl overflow-hidden bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 px-1.5 py-0.5 bg-rose-600 text-white text-[8px] font-mono rounded overflow-hidden">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                    REC
                  </div>
                </div>

                <div className="flex gap-2 w-full mt-3">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-2.5 px-3 rounded-xl transition-colors shadow"
                  >
                    📸 Capture Shutter
                  </button>
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    className="bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-bold py-2.5 px-3 rounded-xl transition-colors"
                  >
                    Stop Feed
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                {isCameraLoading ? (
                  <div className="flex flex-col items-center py-4">
                    <RefreshCw className="w-7 h-7 text-blue-600 animate-spin mb-2" />
                    <span className="text-xs text-slate-500 font-mono">Activating sensor stream...</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3.5 px-6 rounded-2xl transition hover:scale-[1.02] shadow flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Start Video Stream
                  </button>
                )}
                <p className="text-[10px] text-slate-400 mt-2 max-w-[220px] mx-auto">
                  Requires camera permissions. Handled client-side securely.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
