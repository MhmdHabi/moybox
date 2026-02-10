"use client";

import React, { useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { Camera, RefreshCw, X, Sparkles, Download, Settings, AlertCircle, RotateCcw, Palette, Smile } from "lucide-react";

const TEMPLATES = {
  soft: { name: "Rose Quartz", color: "bg-pink-100", img: "https://images.unsplash.com/photo-1557683311-eac922347aa1?q=80&w=500", text: "#be185d" },
  sky: { name: "Cloudy Sky", color: "bg-blue-100", img: "https://images.unsplash.com/photo-1544911845-1f34a3eb46b1?q=80&w=500", text: "#0369a1" },
  retro: { name: "Retro BW", color: "bg-stone-200", img: "https://images.unsplash.com/photo-1515462277126-2dd0c162007a?q=80&w=500", text: "#44403c" },
  cyber: { name: "Neon City", color: "bg-purple-900", img: "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=500", text: "#f0abfc" },
  lavender: { name: "Lavender", color: "bg-indigo-100", img: "https://images.unsplash.com/photo-1533038590157-7159a75b0876?q=80&w=500", text: "#4338ca" },
  mint: { name: "Fresh Mint", color: "bg-emerald-50", img: "https://images.unsplash.com/photo-1521220609214-a8552380c7a4?q=80&w=500", text: "#065f46" },
};

type TemplateKey = keyof typeof TEMPLATES;

export default function MoyBoxProV2() {
  const webcamRef = useRef<Webcam>(null);
  const [images, setImages] = useState<(string | null)[]>([null, null, null, null]);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateKey>("soft");
  const [isFlashing, setIsFlashing] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [finalResultUrl, setFinalResultUrl] = useState<string>("");
  const [cameraStatus, setCameraStatus] = useState<"loading" | "ready" | "error">("loading");

  const capturedCount = images.filter((img) => img !== null).length;
  const isDone = capturedCount === 4;

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setIsFlashing(true);
        setImages((prev) => {
          const next = [...prev];
          const emptyIdx = next.findIndex((img) => img === null);
          if (emptyIdx !== -1) next[emptyIdx] = imageSrc;
          return next;
        });
        setTimeout(() => setIsFlashing(false), 200);
      }
    }
  }, [webcamRef]);

  const startTimer = () => {
    if (isDone || countdown !== null) return;
    let count = 3;
    setCountdown(count);
    const interval = setInterval(() => {
      count -= 1;
      if (count === 0) {
        clearInterval(interval);
        setCountdown(null);
        capture();
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  const retakePhoto = (index: number) => {
    setImages((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
  };

  const generateStrip = async (action: "download" | "preview") => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const config = TEMPLATES[selectedTemplate];
    canvas.width = 800;
    canvas.height = 2400;

    const bgImg = new Image();
    bgImg.crossOrigin = "anonymous";
    bgImg.src = config.img;
    await new Promise((res) => {
      bgImg.onload = res;
      bgImg.onerror = res;
    });
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

    for (let i = 0; i < images.length; i++) {
      if (!images[i]) continue;
      const img = new Image();
      img.src = images[i]!;
      await new Promise((r) => (img.onload = r));

      const padding = 80;
      const imgW = canvas.width - padding * 2;
      const imgH = imgW * (3 / 4);
      const yPos = 150 + i * (imgH + 80);

      ctx.fillStyle = "white";
      ctx.fillRect(padding - 15, yPos - 15, imgW + 30, imgH + 30);

      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, padding, yPos, imgW, imgH);
      ctx.restore();
    }

    ctx.fillStyle = config.text;
    ctx.font = "bold 70px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MOYBOX ✨", canvas.width / 2, canvas.height - 150);

    const dataUrl = canvas.toDataURL("image/png");
    setFinalResultUrl(dataUrl);

    if (action === "preview") setShowFullPreview(true);
    else {
      const link = document.createElement("a");
      link.download = `moybox-strip.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {isFlashing && <div className="fixed inset-0 bg-white z-[9999] animate-pulse pointer-events-none" />}

      <nav className="h-20 bg-white border-b px-8 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg transform -rotate-6">
            <Sparkles className="text-white" size={20} />
          </div>
          <h1 className="text-2xl font-black italic tracking-tighter">MOYBOX</h1>
        </div>
        <button onClick={() => setImages([null, null, null, null])} className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-400">
          <RefreshCw size={22} />
        </button>
      </nav>

      <main className="max-w-[1400px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-120px)]">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="relative flex-1 bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-[12px] border-white ring-1 ring-slate-200">
            <Webcam
              audio={false}
              ref={webcamRef}
              onUserMedia={() => setCameraStatus("ready")}
              onUserMediaError={() => setCameraStatus("error")}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: "user", width: 1280, height: 720 }}
              className="w-full h-full object-cover scale-x-[-1]"
            />

            {cameraStatus === "error" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 text-white p-6 text-center">
                <AlertCircle size={48} className="text-red-500 mb-4" />
                <p className="font-bold">Kamera Gagal Dimuat</p>
                <p className="text-sm text-slate-400">Pastikan izin kamera sudah diberikan.</p>
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-sm">
                <span className="text-[12rem] font-black text-white drop-shadow-2xl animate-bounce">{countdown}</span>
              </div>
            )}

            {!isDone && cameraStatus === "ready" && (
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 w-full">
                <p className="bg-black/50 text-white px-4 py-1 rounded-full text-xs font-bold backdrop-blur-md">Pose {capturedCount + 1} / 4</p>
                <button onClick={startTimer} disabled={countdown !== null} className="w-20 h-20 bg-white rounded-full p-1.5 shadow-2xl hover:scale-110 active:scale-95 transition-all">
                  <div className="w-full h-full rounded-full border-4 border-slate-900 flex items-center justify-center bg-white">
                    <Camera size={32} />
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6 overflow-y-auto pr-2 no-scrollbar">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 flex flex-col md:flex-row gap-10">
            <div
              className="w-full md:w-[180px] shrink-0 aspect-[1/3] rounded-2xl shadow-2xl p-3 flex flex-col gap-2 relative transition-all duration-500 overflow-hidden"
              style={{ backgroundImage: `url(${TEMPLATES[selectedTemplate].img})`, backgroundSize: "cover" }}
            >
              <div className="flex-1 flex flex-col gap-2 z-10">
                {images.map((src, idx) => (
                  <div key={idx} className="bg-white/30 backdrop-blur-md rounded-lg aspect-[4/3] flex items-center justify-center overflow-hidden border border-white/50 relative group">
                    {src ? (
                      <>
                        <img src={src} className="w-full h-full object-cover scale-x-[-1]" alt={`Capture ${idx}`} />
                        <button
                          onClick={() => retakePhoto(idx)}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-bold text-[10px] uppercase"
                        >
                          <RotateCcw size={14} /> Retake
                        </button>
                      </>
                    ) : (
                      <Smile size={20} className="text-white/40" />
                    )}
                  </div>
                ))}
              </div>
              <p className="text-[10px] font-black italic text-center text-white/90 z-10">MOYBOX ✨</p>
            </div>

            <div className="flex-1 space-y-8">
              <div>
                <div className="flex items-center gap-2 mb-4 text-slate-400">
                  <Palette size={16} />
                  <h3 className="text-[10px] font-black uppercase tracking-widest">Frame Themes</h3>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {(Object.keys(TEMPLATES) as TemplateKey[]).map((key) => (
                    <button
                      key={key}
                      onClick={() => setSelectedTemplate(key)}
                      className={`p-3 rounded-xl border-2 text-left text-sm font-bold transition-all flex items-center justify-between group ${selectedTemplate === key ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-50 bg-slate-50 hover:border-slate-200"}`}
                    >
                      {TEMPLATES[key].name}
                      <div className={`w-4 h-4 rounded-full border-2 border-white shadow-sm ${TEMPLATES[key].color}`} />
                    </button>
                  ))}
                </div>
              </div>

              {isDone && (
                <div className="space-y-3 pt-6 border-t animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <button onClick={() => generateStrip("preview")} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                    Preview Final
                  </button>
                  <button onClick={() => generateStrip("download")} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl">
                    <Download size={20} /> SAVE STRIP
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showFullPreview && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[1000] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white p-5 rounded-[2.5rem] relative max-w-sm w-full animate-in zoom-in-95 duration-300">
            <button onClick={() => setShowFullPreview(false)} className="absolute -top-12 right-0 text-white hover:text-indigo-400 transition-colors">
              <X size={40} />
            </button>
            <img src={finalResultUrl} className="w-full rounded-2xl shadow-2xl border-4 border-slate-50 mb-6" alt="Final Strip" />
            <button onClick={() => generateStrip("download")} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2">
              <Download size={20} /> DOWNLOAD NOW
            </button>
          </div>
        </div>
      )}

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
