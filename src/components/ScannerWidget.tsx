import { useState, useRef, useEffect } from "react";
import { 
  Camera, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle, 
  Maximize, 
  Video,
  Play,
  StopCircle,
  HelpCircle
} from "lucide-react";

export default function ScannerWidget() {
  const [active, setActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanResult, setScanResult] = useState<{ text: string; format: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);

  // Stop video capture on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stream]);

  const startCamera = async () => {
    setLoading(true);
    setError("");
    setScanResult(null);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      setStream(media);
      if (videoRef.current) {
        videoRef.current.srcObject = media;
        videoRef.current.play();
      }
      setActive(true);
    } catch (e: any) {
      setError("Camera access was blocked or is unavailable in this sandbox environment frame. Tap 'Simulate Laser Scan' below to test standard scan captures!");
    } finally {
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setActive(false);
  };

  // Mock a scan recognition trigger
  const simulateScanRecognition = () => {
    setLoading(true);
    setTimeout(() => {
      setScanResult({
        text: "https://qrfusion.co/s/piazza-menu",
        format: "QR_CODE (Model 2)"
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">Live Camera Scan Console</h2>
        <p className="text-slate-500 text-sm">Decode dynamic QR codes and Barcodes using physical device webcams or run simulated scan checks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* VIEWPORT CONTROLLER */}
        <div className="lg:col-span-8 bg-slate-950 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-xl space-y-6 relative overflow-hidden">
          
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <span className="text-[10px] uppercase font-mono bg-indigo-600/30 border border-indigo-500/20 text-emerald-300 font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
              Scan Video Ingress
            </span>
            <span className="text-slate-400 text-xs">Laser Decoder Engine v1.8</span>
          </div>

          {/* Simulated Cam container */}
          <div className="aspect-video w-full bg-slate-900 rounded-2xl relative flex flex-col items-center justify-center border border-slate-800 overflow-hidden shadow-inner">
            {active ? (
              <video
                ref={videoRef}
                className="w-full h-full object-cover rounded-2xl"
                playsInline
                muted
              />
            ) : (
              <div className="text-center p-8 space-y-4">
                <Camera className="w-16 h-16 text-slate-700 mx-auto animate-pulse" />
                <p className="text-xs text-slate-500 max-w-sm mx-auto">WebRTC camera feed is currently offline. Turn it on to scan using integrated device sensors.</p>
              </div>
            )}

            {/* Target alignment bounds overlay */}
            {active && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border-4 border-emerald-400 rounded-3xl relative animate-pulse flex items-center justify-center">
                  <div className="w-full h-0.5 bg-emerald-400/80 absolute top-1/2 animate-bounce" />
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-center">
            {!active ? (
              <button
                onClick={startCamera}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Video className="w-4 h-4" />
                Activate Camera
              </button>
            ) : (
              <button
                onClick={stopCamera}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <StopCircle className="w-4 h-4" />
                Stop Capture
              </button>
            )}

            <button
              onClick={simulateScanRecognition}
              disabled={loading}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs py-2.5 px-6 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-slate-300" />}
              Simulate Laser Scan
            </button>
          </div>
        </div>

        {/* RESULTS RIGHT */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
              Decoded Results
            </h3>

            {scanResult ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-emerald-800 space-y-1">
                  <span className="text-[10px] font-black uppercase text-emerald-600 block tracking-wider">Format Match</span>
                  <p className="text-xs font-bold font-mono">{scanResult.format}</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-slate-800 space-y-1 font-mono break-all text-xs">
                  <span className="text-[10px] font-black uppercase text-slate-500 block tracking-wider">Payload Content</span>
                  <p>{scanResult.text}</p>
                </div>

                <a
                  href={scanResult.text}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-center bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 rounded-xl transition"
                >
                  Follow Scanned URI Target
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-12 text-center">Awaiting scanned hardware data or simulated trigger signal...</p>
            )}
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 text-rose-600 mt-0.5" />
              <p>{error}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
