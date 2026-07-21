import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Play,
  Pause,
  Plus,
  Trash2,
  SlidersHorizontal,
  Navigation,
  Compass,
  AlertTriangle,
  Layers,
  BatteryCharging,
  Droplet,
  Clock,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";

export interface FlightPlanData {
  fieldId: string;
  fieldName: string;
  droneId: string;
  algorithm: "zigzag" | "crossgrid" | "spiral";
  altitude: number;
  speed: number;
  spacing: number;
  dosage: number;
  obstacles: { id: string; x: number; y: number; type: "tree" | "pole" | "building" }[];
  calculatedArea: number; // in hectares
  flightTimeMin: number;
  fluidLiters: number;
  batterySwaps: number;
}

interface FlightPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeploy: (plan: FlightPlanData) => void;
  availableDrones: { id: string; name: string; status: string; battery: number }[];
}

const FIELDS = [
  { id: "FIELD-A", name: "Phân khu Bắc A (Điện Biên)", areaHa: 12.5, crop: "Lúa mùa" },
  { id: "FIELD-B", name: "Phân khu Nam B (Điện Biên)", areaHa: 18.2, crop: "Ngô sinh khối" },
  { id: "FIELD-C", name: "Đồi Chè Phía Đông (Lâm Đồng)", areaHa: 24.0, crop: "Chè Oolong" },
  { id: "FIELD-D", name: "Ruộng Bậc Thang Tây (Điện Biên)", areaHa: 8.6, crop: "Lúa nương" },
];

export function FlightPlannerModal({
  isOpen,
  onClose,
  onDeploy,
  availableDrones,
}: FlightPlannerModalProps) {
  const [selectedFieldId, setSelectedFieldId] = useState("FIELD-A");
  const [selectedDroneId, setSelectedDroneId] = useState(
    availableDrones.find((d) => d.status === "charging" || d.status === "active")?.id || "AGD-01"
  );
  const [algorithm, setAlgorithm] = useState<"zigzag" | "crossgrid" | "spiral">("zigzag");

  // Slider Parameters
  const [altitude, setAltitude] = useState(3.5); // 1.5 - 10.0m
  const [speed, setSpeed] = useState(4.5); // 1.0 - 8.0 m/s
  const [spacing, setSpacing] = useState(4.0); // 2.0 - 8.0m
  const [dosage, setDosage] = useState(25); // 10 - 50 L/ha

  // Obstacles state (coordinates in 0-100 percentage scale relative to canvas)
  const [obstacles, setObstacles] = useState<
    { id: string; x: number; y: number; type: "tree" | "pole" | "building" }[]
  >([
    { id: "obs-1", x: 35, y: 40, type: "tree" },
    { id: "obs-2", x: 70, y: 65, type: "pole" },
  ]);
  const [selectedObstacleType, setSelectedObstacleType] = useState<"tree" | "pole" | "building">("tree");

  // Animation preview state
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const animationRef = useRef<number | null>(null);

  const currentField = FIELDS.find((f) => f.id === selectedFieldId) || FIELDS[0];

  // Derived Calculations
  // Effective area affected slightly by spacing and obstacles
  const effectiveArea = Number((currentField.areaHa * (1 - obstacles.length * 0.02)).toFixed(1));
  const totalFluidL = Math.round(effectiveArea * dosage);
  // Flight time = Total distance / speed
  // Distance factor increases for crossgrid (2x) and spacing
  const distanceMultiplier = algorithm === "crossgrid" ? 1.8 : algorithm === "spiral" ? 1.15 : 1.0;
  const rawDistanceMeters = (effectiveArea * 10000 / spacing) * distanceMultiplier;
  const flightTimeMin = Math.max(5, Math.round(rawDistanceMeters / (speed * 60)));
  const batterySwaps = Math.max(0, Math.ceil(flightTimeMin / 20) - 1);

  // Reset animation when params or algorithm change
  useEffect(() => {
    setPreviewProgress(0);
    setIsPreviewing(false);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
  }, [algorithm, selectedFieldId, spacing, speed]);

  // Animation Loop for Flight Preview
  useEffect(() => {
    if (isPreviewing) {
      const step = () => {
        setPreviewProgress((prev) => {
          if (prev >= 1) {
            return 0; // loop
          }
          return prev + 0.004;
        });
        animationRef.current = requestAnimationFrame(step);
      };
      animationRef.current = requestAnimationFrame(step);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPreviewing]);

  if (!isOpen) return null;

  // Handle click on map canvas to place obstacle
  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    // Don't place too close to edges
    if (x < 5 || x > 95 || y < 5 || y > 95) return;

    const newObs = {
      id: `obs-${Date.now()}`,
      x,
      y,
      type: selectedObstacleType,
    };
    setObstacles((prev) => [...prev, newObs]);
  };

  const removeObstacle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setObstacles((prev) => prev.filter((o) => o.id !== id));
  };

  // Generate SVG Path Waypoints based on selected Algorithm
  const generatePathPoints = (): { x: number; y: number }[] => {
    const points: { x: number; y: number }[] = [];
    const rows = Math.min(12, Math.max(5, Math.floor(24 / (spacing / 2))));

    if (algorithm === "zigzag") {
      for (let i = 0; i <= rows; i++) {
        const y = 15 + (i * 70) / rows;
        if (i % 2 === 0) {
          points.push({ x: 15, y });
          points.push({ x: 85, y });
        } else {
          points.push({ x: 85, y });
          points.push({ x: 15, y });
        }
      }
    } else if (algorithm === "crossgrid") {
      // Horizontal passes
      for (let i = 0; i <= rows; i += 2) {
        const y = 15 + (i * 70) / rows;
        points.push({ x: 15, y });
        points.push({ x: 85, y });
      }
      // Vertical passes
      for (let j = 0; j <= rows; j += 2) {
        const x = 15 + (j * 70) / rows;
        points.push({ x, y: 15 });
        points.push({ x, y: 85 });
      }
    } else if (algorithm === "spiral") {
      // Inward square spiral
      let minX = 15,
        maxX = 85,
        minY = 15,
        maxY = 85;
      while (minX < maxX && minY < maxY) {
        points.push({ x: minX, y: minY });
        points.push({ x: maxX, y: minY });
        points.push({ x: maxX, y: maxY });
        points.push({ x: minX, y: maxY });
        minX += 7;
        maxX -= 7;
        minY += 7;
        maxY -= 7;
      }
    }
    return points;
  };

  const pathPoints = generatePathPoints();

  // Compute current animated drone position along pathPoints
  const getCurrentDronePos = () => {
    if (pathPoints.length < 2) return { x: 50, y: 50 };
    const totalSegments = pathPoints.length - 1;
    const scaledProgress = previewProgress * totalSegments;
    const currentIndex = Math.floor(scaledProgress);
    const segmentT = scaledProgress - currentIndex;

    const p1 = pathPoints[currentIndex] || pathPoints[0];
    const p2 = pathPoints[currentIndex + 1] || p1;

    return {
      x: p1.x + (p2.x - p1.x) * segmentT,
      y: p1.y + (p2.y - p1.y) * segmentT,
    };
  };

  const currentDronePos = getCurrentDronePos();

  const handleDeployMission = () => {
    onDeploy({
      fieldId: selectedFieldId,
      fieldName: currentField.name,
      droneId: selectedDroneId,
      algorithm,
      altitude,
      speed,
      spacing,
      dosage,
      obstacles,
      calculatedArea: effectiveArea,
      flightTimeMin,
      fluidLiters: totalFluidL,
      batterySwaps,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-card">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center text-primary">
              <Navigation size={20} />
            </div>
            <div>
              <h2 className="font-['Barlow_Condensed'] text-xl font-bold text-foreground tracking-wide uppercase">
                LẬP KẾ HOẠCH BAY PHUN TỰ ĐỘNG
              </h2>
              <p className="font-['DM_Mono'] text-xs text-muted-foreground">
                Thuật toán quét phủ không gian & Tính toán định lượng kỹ thuật
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x divide-border">
          {/* Left Column: Interactive Map Canvas (7 Cols) */}
          <div className="lg:col-span-7 p-5 flex flex-col space-y-4 bg-background/50">
            {/* Field & Drone selectors */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-['DM_Mono'] text-[10px] text-muted-foreground uppercase mb-1">
                  Chọn Phân Khu Ruộng
                </label>
                <select
                  value={selectedFieldId}
                  onChange={(e) => setSelectedFieldId(e.target.value)}
                  className="w-full bg-card border border-border rounded px-3 py-2 text-xs font-['Barlow_Condensed'] font-semibold text-foreground focus:outline-none focus:border-primary"
                >
                  {FIELDS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.areaHa} ha - {f.crop})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-['DM_Mono'] text-[10px] text-muted-foreground uppercase mb-1">
                  Chỉ Định UAV Thực Hiện
                </label>
                <select
                  value={selectedDroneId}
                  onChange={(e) => setSelectedDroneId(e.target.value)}
                  className="w-full bg-card border border-border rounded px-3 py-2 text-xs font-['Barlow_Condensed'] font-semibold text-foreground focus:outline-none focus:border-primary"
                >
                  {availableDrones.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.id}) · Pin {d.battery}% · {d.status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Algorithm Selector Tabs */}
            <div>
              <label className="block font-['DM_Mono'] text-[10px] text-muted-foreground uppercase mb-1.5">
                Thuật Toán Quét Phủ Đường Bay
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "zigzag", label: "Z-Zigzag", sub: "Quét luống song song" },
                  { id: "crossgrid", label: "Lưới Đan Chéo", sub: "Phủ 200% đúp" },
                  { id: "spiral", label: "Viền Xoắn Ốc", sub: "Từ ngoại vi vào tâm" },
                ].map((algo) => (
                  <button
                    key={algo.id}
                    onClick={() => setAlgorithm(algo.id as any)}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      algorithm === algo.id
                        ? "bg-primary/15 border-primary text-primary shadow-[0_0_12px_rgba(21,128,61,0.2)]"
                        : "bg-card border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="font-['Barlow_Condensed'] font-bold text-sm tracking-wide">
                      {algo.label}
                    </div>
                    <div className="font-['DM_Mono'] text-[9px] opacity-80">{algo.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Map Box */}
            <div className="relative border border-border rounded-xl bg-card overflow-hidden aspect-[4/3] shadow-inner flex flex-col justify-between p-3">
              {/* Overlay Grid Line Background */}
              <div className="absolute inset-0 bg-[radial-gradient(#15803d_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none" />

              {/* Map Controls Header */}
              <div className="relative z-10 flex items-center justify-between bg-background/80 backdrop-blur border border-border rounded-lg px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="font-['Barlow_Condensed'] font-bold text-xs text-foreground tracking-wide">
                    BẢN ĐỒ TỎA ĐỘ NÔNG TRƯỜNG (Interactive Canvas)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-['DM_Mono'] text-[9px] text-muted-foreground">Thêm vật cản:</span>
                  {(["tree", "pole", "building"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedObstacleType(t)}
                      className={`px-2 py-0.5 rounded text-[9px] font-['DM_Mono'] border cursor-pointer uppercase transition-colors ${
                        selectedObstacleType === t
                          ? "bg-amber-500/20 border-amber-500 text-amber-400 font-bold"
                          : "bg-secondary border-border text-muted-foreground"
                      }`}
                    >
                      {t === "tree" ? "Cây cao" : t === "pole" ? "Cột điện" : "Nhà tạm"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive SVG Layer */}
              <svg
                onClick={handleCanvasClick}
                className="absolute inset-0 w-full h-full cursor-crosshair z-0"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {/* Field Polygon Area */}
                <polygon
                  points="10,10 90,10 90,90 10,90"
                  fill="var(--primary)"
                  fillOpacity="0.04"
                  stroke="var(--primary)"
                  strokeWidth="0.8"
                  strokeDasharray="2 2"
                />

                {/* Generated Flight Waypoints Path Line */}
                <polyline
                  points={pathPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke={algorithm === "crossgrid" ? "#fbbf24" : "var(--primary)"}
                  strokeWidth="0.7"
                  strokeOpacity="0.8"
                />

                {/* Draw Obstacles */}
                {obstacles.map((obs) => (
                  <g key={obs.id} transform={`translate(${obs.x}, ${obs.y})`}>
                    {/* Safety Ring */}
                    <circle r="4" fill="rgba(239, 68, 68, 0.15)" stroke="#f87171" strokeWidth="0.4" strokeDasharray="1 1" />
                    {/* Obstacle Icon Marker */}
                    <circle r="2" fill="#ef4444" />
                    <text x="3" y="1" fontSize="2.5" fill="#f87171" fontFamily="DM Mono" fontWeight="bold">
                      {obs.type === "tree" ? "🌳" : obs.type === "pole" ? "⚡" : "🏠"}
                    </text>
                  </g>
                ))}

                {/* Animated Drone & Spray Mist Preview */}
                {isPreviewing && (
                  <g transform={`translate(${currentDronePos.x}, ${currentDronePos.y})`}>
                    {/* Spray Mist Aura */}
                    <circle r="6" fill="var(--primary)" fillOpacity="0.25" className="animate-ping" />
                    <circle r="3.5" fill="var(--primary)" fillOpacity="0.4" />
                    {/* Drone Marker */}
                    <circle r="1.8" fill="#ffffff" stroke="var(--primary)" strokeWidth="0.6" />
                  </g>
                )}
              </svg>

              {/* Map Legend & Obstacle List Footer */}
              <div className="relative z-10 flex items-center justify-between bg-background/80 backdrop-blur border border-border rounded-lg px-3 py-1.5 mt-auto">
                <div className="flex items-center gap-3">
                  <span className="font-['DM_Mono'] text-[9px] text-muted-foreground">
                    Click vào bản đồ để thả vật cản an toàn ({obstacles.length} vật cản)
                  </span>
                </div>

                <button
                  onClick={() => setIsPreviewing(!isPreviewing)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded font-['Barlow_Condensed'] font-bold text-xs tracking-wide transition-all cursor-pointer ${
                    isPreviewing
                      ? "bg-amber-500 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.4)]"
                      : "bg-primary text-primary-foreground shadow-[0_0_10px_rgba(21,128,61,0.3)] hover:opacity-90"
                  }`}
                >
                  {isPreviewing ? <Pause size={12} /> : <Play size={12} />}
                  <span>{isPreviewing ? "Dừng Xem Trước" : "Xem Trước Đường Bay"}</span>
                </button>
              </div>
            </div>

            {/* Obstacles tags list */}
            {obstacles.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-['DM_Mono'] text-[10px] text-muted-foreground">Danh sách vật cản:</span>
                {obstacles.map((obs) => (
                  <div
                    key={obs.id}
                    className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded text-amber-400 font-['DM_Mono'] text-[10px]"
                  >
                    <span>
                      {obs.type === "tree" ? "Cây cao" : obs.type === "pole" ? "Cột điện" : "Nhà tạm"} ({obs.x}%, {obs.y}%)
                    </span>
                    <button
                      onClick={(e) => removeObstacle(obs.id, e)}
                      className="hover:text-red-400 transition-colors ml-1"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Parameters & Calculated Metrics (5 Cols) */}
          <div className="lg:col-span-5 p-5 flex flex-col justify-between space-y-5 bg-card">
            {/* Sliders Box */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border pb-2">
                <SlidersHorizontal size={16} className="text-primary" />
                <h3 className="font-['Barlow_Condensed'] text-base font-bold text-foreground tracking-wide uppercase">
                  HIỆU CHỈNH THAM SỐ BAY & PHUN
                </h3>
              </div>

              {/* Slider 1: Altitude */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-['DM_Mono'] text-xs">
                  <span className="text-muted-foreground">Độ Cao Bay Phun (Altitude):</span>
                  <span className="text-primary font-bold">{altitude.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min="1.5"
                  max="10.0"
                  step="0.5"
                  value={altitude}
                  onChange={(e) => setAltitude(parseFloat(e.target.value))}
                  className="w-full accent-primary bg-secondary h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between font-['DM_Mono'] text-[9px] text-muted-foreground">
                  <span>1.5m (Sát ngọn)</span>
                  <span>10.0m (An toàn cao)</span>
                </div>
              </div>

              {/* Slider 2: Speed */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-['DM_Mono'] text-xs">
                  <span className="text-muted-foreground">Tốc Độ Bay (Flight Speed):</span>
                  <span className="text-primary font-bold">{speed.toFixed(1)} m/s</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="8.0"
                  step="0.5"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full accent-primary bg-secondary h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between font-['DM_Mono'] text-[9px] text-muted-foreground">
                  <span>1.0 m/s (Phun kỹ)</span>
                  <span>8.0 m/s (Phun nhanh)</span>
                </div>
              </div>

              {/* Slider 3: Spacing */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-['DM_Mono'] text-xs">
                  <span className="text-muted-foreground">Khoảng Cách Luống (Row Spacing):</span>
                  <span className="text-primary font-bold">{spacing.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="8.0"
                  step="0.5"
                  value={spacing}
                  onChange={(e) => setSpacing(parseFloat(e.target.value))}
                  className="w-full accent-primary bg-secondary h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between font-['DM_Mono'] text-[9px] text-muted-foreground">
                  <span>2.0m (Dày đặn)</span>
                  <span>8.0m (Rộng mở)</span>
                </div>
              </div>

              {/* Slider 4: Dosage */}
              <div className="space-y-1">
                <div className="flex items-center justify-between font-['DM_Mono'] text-xs">
                  <span className="text-muted-foreground">Liều Lượng Phun (Dosage Rate):</span>
                  <span className="text-primary font-bold">{dosage} L/ha</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="50"
                  step="5"
                  value={dosage}
                  onChange={(e) => setDosage(parseInt(e.target.value))}
                  className="w-full accent-primary bg-secondary h-1.5 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between font-['DM_Mono'] text-[9px] text-muted-foreground">
                  <span>10 L/ha (Tiết kiệm)</span>
                  <span>50 L/ha (Đậm đặc)</span>
                </div>
              </div>
            </div>

            {/* Calculated Output Metrics Box */}
            <div className="bg-secondary/40 border border-border rounded-xl p-4 space-y-3">
              <div className="font-['Barlow_Condensed'] text-xs font-bold text-muted-foreground tracking-widest uppercase border-b border-border pb-1.5">
                DỰ TOÁN VẬN HÀNH TỰ ĐỘNG
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-card border border-border rounded-lg p-2.5 flex items-center gap-2.5">
                  <Layers className="text-primary flex-shrink-0" size={16} />
                  <div>
                    <div className="font-['DM_Mono'] text-[9px] text-muted-foreground">Diện tích thực phun</div>
                    <div className="font-['Barlow_Condensed'] text-lg font-bold text-foreground">
                      {effectiveArea} ha
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-lg p-2.5 flex items-center gap-2.5">
                  <Droplet className="text-sky-400 flex-shrink-0" size={16} />
                  <div>
                    <div className="font-['DM_Mono'] text-[9px] text-muted-foreground">Tổng thuốc cần dùng</div>
                    <div className="font-['Barlow_Condensed'] text-lg font-bold text-sky-400">
                      {totalFluidL} L
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-lg p-2.5 flex items-center gap-2.5">
                  <Clock className="text-amber-400 flex-shrink-0" size={16} />
                  <div>
                    <div className="font-['DM_Mono'] text-[9px] text-muted-foreground">Thời gian bay dự kiến</div>
                    <div className="font-['Barlow_Condensed'] text-lg font-bold text-amber-400">
                      {flightTimeMin} phút
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-lg p-2.5 flex items-center gap-2.5">
                  <BatteryCharging className="text-emerald-400 flex-shrink-0" size={16} />
                  <div>
                    <div className="font-['DM_Mono'] text-[9px] text-muted-foreground">Số lần thay pin dự kiến</div>
                    <div className="font-['Barlow_Condensed'] text-lg font-bold text-emerald-400">
                      {batterySwaps} lần
                    </div>
                  </div>
                </div>
              </div>

              {batterySwaps > 0 && (
                <div className="flex items-center gap-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded text-amber-400 font-['DM_Mono'] text-[10px]">
                  <AlertTriangle size={12} className="flex-shrink-0" />
                  <span>
                    Nhiệm vụ dài vượt quá 20 phút ({flightTimeMin}p). UAV sẽ tự động kích hoạt RTH về sạc pin {batterySwaps} lần.
                  </span>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-border rounded-lg text-sm font-['Barlow_Condensed'] font-semibold tracking-wide hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                HỦY BỎ
              </button>
              <button
                type="button"
                onClick={handleDeployMission}
                className="flex-2 px-5 py-3 bg-primary text-primary-foreground rounded-lg text-sm font-['Barlow_Condensed'] font-bold tracking-wide shadow-[0_0_15px_rgba(21,128,61,0.35)] hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 size={16} />
                <span>KÍCH HOẠT NHIỆM VỤ BAY</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
