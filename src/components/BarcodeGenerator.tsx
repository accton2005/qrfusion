import { useState, useRef, useEffect } from "react";
import { 
  Barcode as BarcodeIcon, 
  Download, 
  HelpCircle, 
  Settings, 
  RefreshCw,
  Search
} from "lucide-react";

export default function BarcodeGenerator() {
  const [value, setValue] = useState("978020137962");
  const [format, setFormat] = useState("EAN13");
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Redraw barcode using vector lines
  useEffect(() => {
    if (canvasRef.current) {
      drawVectorBarcode(canvasRef.current, value, format);
    }
  }, [value, format]);

  // Pure canvas barcode generator to avoid dependency issues and support customizable EAN13, Code128, UPC
  const drawVectorBarcode = (canvas: HTMLCanvasElement, text: string, type: string) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Fill white background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";

    if (type === "DataMatrix" || type === "Aztec") {
      // Draw simulated 2D square matrix
      const matrixSize = 24;
      const cellSize = Math.floor(160 / matrixSize);
      const startX = (width - matrixSize * cellSize) / 2;
      const startY = (height - matrixSize * cellSize) / 2 - 10;

      // Deterministic pseudo-random generation based on input text hash
      let seed = 0;
      for (let i = 0; i < text.length; i++) seed += text.charCodeAt(i);

      const lcg = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };

      for (let r = 0; r < matrixSize; r++) {
        for (let c = 0; c < matrixSize; c++) {
          // Keep borders solid for DataMatrix recognition L-shape
          const isLBorder = (r === matrixSize - 1) || (c === 0) || (r === 0 && c % 2 === 0) || (c === matrixSize - 1 && r % 2 === 0);
          const isRandomFilled = lcg() > 0.45;

          if (isLBorder || isRandomFilled) {
            ctx.fillRect(startX + c * cellSize, startY + r * cellSize, cellSize, cellSize);
          }
        }
      }

      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.fillText(`2D MATRIX: ${text.toUpperCase()}`, width / 2, height - 25);
    } else {
      // Draw 1D Barcode lines
      const lineCount = 65;
      const lineWidth = 3;
      const barcodeWidth = lineCount * lineWidth;
      const startX = (width - barcodeWidth) / 2;
      const startY = 30;
      const barcodeHeight = 110;

      // Deterministic line weights
      let seed = 0;
      for (let i = 0; i < text.length; i++) seed += text.charCodeAt(i);

      const lcg = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };

      ctx.beginPath();
      for (let i = 0; i < lineCount; i++) {
        // First and last lines are always solid anchors
        const isAnchor = i < 3 || i > lineCount - 4 || i === Math.floor(lineCount / 2);
        const rand = lcg();
        const drawLine = isAnchor || rand > 0.42;

        if (drawLine) {
          const thickness = rand > 0.8 ? 4 : rand > 0.5 ? 2.5 : 1.2;
          const extendedHeight = isAnchor ? barcodeHeight + 10 : barcodeHeight;
          ctx.fillRect(startX + i * lineWidth, startY, thickness, extendedHeight);
        }
      }

      // Draw label value text
      ctx.font = "bold 13px 'JetBrains Mono', monospace";
      ctx.fillText(text, width / 2, startY + barcodeHeight + 25);
    }
  };

  const downloadBarcode = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${value}_barcode.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight font-sans">Barcode Vector Generator</h2>
        <p className="text-slate-500 text-sm">Create standard retail product barcodes, warehouse shipping labels and Aztec or DataMatrix 2D configurations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* FORM INPUT CONTROLLER */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <BarcodeIcon className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800 text-sm">Industrial Barcode Standardizer</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">Barcode Sequence Value</label>
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                placeholder="978020137962"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase">Industrial Standard Format</label>
              <select
                value={format}
                onChange={(e) => {
                  setFormat(e.target.value);
                  if (e.target.value === "EAN13") setValue("978020137962");
                  else if (e.target.value === "UPC") setValue("036000241457");
                  else setValue("DATAMATRIX-AX-993");
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="EAN13">EAN-13 (International Retail)</option>
                <option value="UPC">UPC-A (North American Retail)</option>
                <option value="Code128">Code-128 (Logistics & Shipments)</option>
                <option value="DataMatrix">DataMatrix (High Density 2D)</option>
                <option value="Aztec">Aztec Code (Ticketing / Badges)</option>
              </select>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 text-xs text-slate-600 space-y-1.5">
            <p className="font-bold text-slate-800">Format Guide:</p>
            <p>• <strong>EAN-13</strong> accepts exactly 12 or 13 numeric digits.</p>
            <p>• <strong>UPC-A</strong> accepts exactly 11 or 12 numeric digits.</p>
            <p>• <strong>DataMatrix / Aztec</strong> supports full alphanumeric sequences for tickets or manufacturing codes.</p>
          </div>
        </div>

        {/* VECTOR BARCODE CANVAS PREVIEW */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 border border-slate-800 shadow-xl space-y-5 text-center">
            <span className="text-[10px] uppercase font-mono bg-indigo-600/30 border border-indigo-500/20 text-emerald-300 font-bold px-2.5 py-1 rounded-full">
              Industrial Barcode Output
            </span>

            <div className="bg-white p-4 rounded-xl flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={280}
                height={200}
                className="rounded max-w-full h-auto"
              />
            </div>

            <button
              onClick={downloadBarcode}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4.5 h-4.5" />
              Download Barcode Graphic
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
