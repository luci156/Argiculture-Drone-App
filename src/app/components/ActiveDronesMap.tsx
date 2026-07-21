import React, { useState, useEffect, useRef } from "react";
import {
  Navigation,
  Compass,
  Battery,
  Droplets,
  Activity,
  Target,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Layers,
  Radio,
  Sliders,
  CheckCircle2,
} from "lucide-react";

export interface ActiveDroneMapProps {
  drones: {
    id: string;
    name: string;
    status: "active" | "charging" | "maintenance";
    battery: number;
    tank?: number;
    altitude?: number;
    speed?: number;
    coverage?: number;
    field?: string;
    mission?: string;
  }[];
  onSelectDrone?: (droneId: string) => void;
  selectedDroneId?: string | null;
  onOpenFlightPlanner?: () => void;
}

export function ActiveDronesMap({
  drones,
  onSelectDrone,
  selectedDroneId,
  onOpenFlightPlanner,
}: ActiveDroneMapProps) {
  // State for animated position offsets for each active drone
  const [animProgress, setAnimProgress] = useState(0);
  const [selectedDroneCard, setSelectedDroneCard] = useState<string | null>(selectedDroneId || null);

  // Sync selected drone if parent changes it
  useEffect(() => {
    if (selectedDroneId !== undefined) {
      setSelectedDroneCard(selectedDroneId);
    }
  }, [selectedDroneId]);

  // RequestAnimationFrame loop for continuous smooth motion of active drones on radar
  useEffect(() => {
    let animId: number;
    const step = () => {
      setAnimProgress((prev) => (prev + 0.0015) % 1);
      animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Preset fixed coordinates for base stations & fields on radar canvas
  const BASE_STATIONS = [
    { name: "Trạm Sạc Trung Tâm (Điện Biên)", x: 20, y: 80 },
    { name: "Trạm Sạc Dã Chiến (Lâm Đồng)", x: 80, y: 20 },
  ];

  // Helper to compute animated position of a drone based on index and status
  const getDronePosition = (drone: (typeof drones)[0], index: number) => {
    if (drone.status === "charging") {
      // Stationed at charging pad 1 or 2
      const station = BASE_STATIONS[index % 2];
      return { x: station.x + (index * 4 - 4), y: station.y };
    }
    if (drone.status === "maintenance") {
      // In maintenance hangar area
      return { x: 12 + index * 5, y: 15 };
    }

    // Active drones move along smooth figure-8 / loop paths
    const t = (animProgress + index * 0.25) * Math.PI * 2;
    const centerX = 35 + (index % 3) * 20;
    const centerY = 40 + Math.floor(index / 3) * 15;
    const radiusX = 18;
    const radiusY = 12;

    const x = centerX + Math.sin(t) * radiusX;
    const y = centerY + Math.sin(t * 2) * (radiusY / 2);

    return {
      x: Math.max(10, Math.min(90, x)),
      y: Math.max(10, Math.min(90, y)),
    };
  };

  const activeDroneObj = drones.find((d) => d.id === selectedDroneCard);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden flex flex-col shadow-lg relative">
      {/* Radar Card Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-card">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Radio size={18} className="text-primary animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary animate-ping" />
          </div>
          <div>
            <div className="font-['Barlow_Condensed'] font-bold text-base text-foreground tracking-wide flex items-center gap-2">
              <span>BẢN ĐỒ RADAR TÁC CHIẾN ĐỘI UAV (REAL-TIME RADAR)</span>
              <span className="bg-primary/15 text-primary text-[10px] font-['DM_Mono'] px-2 py-0.5 rounded border border-primary/30 uppercase">
                {drones.filter((d) => d.status === "active").length} Đang Bay
              </span>
            </div>
            <div className="font-['DM_Mono'] text-xs text-muted-foreground">
              Giám sát vị trí định vị thời gian thực, đường bay & quầng sương phun thuốc
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenFlightPlanner && (
            <button
              onClick={onOpenFlightPlanner}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground font-['Barlow_Condensed'] font-bold text-xs tracking-wide rounded hover:opacity-90 transition-opacity shadow-[0_0_10px_rgba(21,128,61,0.3)] cursor-pointer"
            >
              <Navigation size={12} /> Lập Kế Hoạch Bay
            </button>
          )}
        </div>
      </div>

      {/* Main Radar Screen Viewport */}
      <div className="relative w-full aspect-[16/9] min-h-[360px] bg-[#071207] overflow-hidden flex items-center justify-center border-b border-border">
        {/* Tactical Radar Grid Lines & Concentric Circles */}
        <div className="absolute inset-0 bg-[radial-gradient(#15803d_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-20 pointer-events-none" />

        {/* Concentric Radar Rings */}
        <div className="absolute w-[80%] aspect-square border border-primary/20 rounded-full pointer-events-none" />
        <div className="absolute w-[55%] aspect-square border border-primary/25 rounded-full pointer-events-none" />
        <div className="absolute w-[30%] aspect-square border border-primary/30 rounded-full stroke-dashed pointer-events-none" />
        {/* Crosshair Lines */}
        <div className="absolute inset-y-0 left-1/2 w-[1px] bg-primary/20 pointer-events-none" />
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-primary/20 pointer-events-none" />

        {/* Rotating Radar Sweep Beam Line */}
        <div
          className="absolute w-full h-full pointer-events-none opacity-40 origin-center"
          style={{
            transform: `rotate(${animProgress * 360}deg)`,
            background:
              "conic-gradient(from 0deg at 50% 50%, rgba(21, 128, 61, 0.4) 0deg, rgba(21, 128, 61, 0) 60deg)",
          }}
        />

        {/* SVG Path Layer: Spray Mist Trails & Flight Paths */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 100 100" preserveAspectRatio="none">
          {drones.map((d, index) => {
            if (d.status !== "active") return null;
            const pos = getDronePosition(d, index);
            // Draw past trail points
            const prevPoints: { x: number; y: number }[] = [];
            for (let i = 1; i <= 8; i++) {
              const pastT = (animProgress - i * 0.008 + index * 0.25) * Math.PI * 2;
              const centerX = 35 + (index % 3) * 20;
              const centerY = 40 + Math.floor(index / 3) * 15;
              prevPoints.push({
                x: Math.max(10, Math.min(90, centerX + Math.sin(pastT) * 18)),
                y: Math.max(10, Math.min(90, centerY + Math.sin(pastT * 2) * 6)),
              });
            }

            return (
              <g key={`trail-${d.id}`}>
                {/* Flight Path Polyline */}
                <polyline
                  points={prevPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="0.6"
                  strokeOpacity="0.4"
                  strokeDasharray="1 1"
                />

                {/* Spray Mist Particle Trail Drops */}
                {prevPoints.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={2.5 - i * 0.25}
                    fill="var(--primary)"
                    fillOpacity={0.35 - i * 0.04}
                  />
                ))}
              </g>
            );
          })}
        </svg>

        {/* Base Stations on Radar */}
        {BASE_STATIONS.map((st, i) => (
          <div
            key={i}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-none"
            style={{ left: `${st.x}%`, top: `${st.y}%` }}
          >
            <div className="w-5 h-5 border border-sky-400/50 bg-sky-500/20 rounded flex items-center justify-center">
              <span className="w-2 h-2 bg-sky-400 rounded-sm" />
            </div>
            <span className="font-['DM_Mono'] text-[8px] text-sky-400 bg-background/80 px-1 rounded mt-0.5 whitespace-nowrap">
              {st.name}
            </span>
          </div>
        ))}

        {/* Render Drone Markers on Radar Canvas */}
        {drones.map((d, index) => {
          const pos = getDronePosition(d, index);
          const isSelected = selectedDroneCard === d.id;

          return (
            <div
              key={d.id}
              onClick={() => {
                setSelectedDroneCard(isSelected ? null : d.id);
                if (onSelectDrone) onSelectDrone(d.id);
              }}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer transition-transform duration-75 group ${
                isSelected ? "scale-125 z-40" : "hover:scale-110"
              }`}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              {/* Active Spraying Aura Ring */}
              {d.status === "active" && (
                <div className="absolute -inset-3 rounded-full bg-primary/20 animate-ping pointer-events-none" />
              )}

              {/* Selection Halo Indicator */}
              {isSelected && (
                <div className="absolute -inset-4 rounded-full border border-primary shadow-[0_0_15px_rgba(21,128,61,0.6)] animate-pulse pointer-events-none" />
              )}

              {/* Drone Body Marker */}
              <div
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-lg transition-colors ${
                  d.status === "active"
                    ? "bg-primary text-primary-foreground border-emerald-400 shadow-[0_0_10px_rgba(21,128,61,0.5)]"
                    : d.status === "charging"
                    ? "bg-amber-500/20 text-amber-400 border-amber-500"
                    : "bg-red-500/20 text-red-400 border-red-500"
                }`}
              >
                <Navigation size={12} className={d.status === "active" ? "animate-pulse" : ""} />
              </div>

              {/* Label Tag */}
              <div
                className={`absolute top-full left-1/2 transform -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded font-['DM_Mono'] text-[9px] font-bold whitespace-nowrap shadow-md transition-colors ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-background/90 text-foreground border border-border"
                }`}
              >
                {d.id} · {d.name}
              </div>
            </div>
          );
        })}

        {/* Floating Telemetry Detail Popup Card */}
        {activeDroneObj && (
          <div className="absolute bottom-3 right-3 z-50 w-72 bg-card/95 backdrop-blur-md border border-primary/40 rounded-xl p-4 shadow-2xl space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    activeDroneObj.status === "active"
                      ? "bg-primary animate-pulse"
                      : activeDroneObj.status === "charging"
                      ? "bg-amber-400"
                      : "bg-red-400"
                  }`}
                />
                <div>
                  <h4 className="font-['Barlow_Condensed'] font-bold text-sm text-foreground tracking-wide">
                    {activeDroneObj.name}
                  </h4>
                  <p className="font-['DM_Mono'] text-[10px] text-muted-foreground">
                    ID: {activeDroneObj.id} · {activeDroneObj.field || "Cánh đồng Bắc A"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDroneCard(null)}
                className="text-muted-foreground hover:text-foreground text-xs p-1"
              >
                ✕
              </button>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 font-['DM_Mono'] text-xs">
              <div className="bg-secondary/60 rounded p-2 flex items-center gap-2">
                <Battery size={13} className="text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="text-[8px] text-muted-foreground">Phần trăm Pin</div>
                  <div className="text-foreground font-bold">{activeDroneObj.battery}%</div>
                </div>
              </div>

              <div className="bg-secondary/60 rounded p-2 flex items-center gap-2">
                <Droplets size={13} className="text-sky-400 flex-shrink-0" />
                <div>
                  <div className="text-[8px] text-muted-foreground">Bình chứa</div>
                  <div className="text-sky-400 font-bold">
                    {activeDroneObj.tank !== undefined ? `${activeDroneObj.tank}%` : "100%"}
                  </div>
                </div>
              </div>

              <div className="bg-secondary/60 rounded p-2 flex items-center gap-2">
                <Target size={13} className="text-amber-400 flex-shrink-0" />
                <div>
                  <div className="text-[8px] text-muted-foreground">Độ cao bay</div>
                  <div className="text-foreground font-bold">
                    {activeDroneObj.altitude ? `${activeDroneObj.altitude}m` : "4.5m"}
                  </div>
                </div>
              </div>

              <div className="bg-secondary/60 rounded p-2 flex items-center gap-2">
                <Activity size={13} className="text-primary flex-shrink-0" />
                <div>
                  <div className="text-[8px] text-muted-foreground">Vận tốc</div>
                  <div className="text-foreground font-bold">
                    {activeDroneObj.speed ? `${activeDroneObj.speed}m/s` : "5.0m/s"}
                  </div>
                </div>
              </div>
            </div>

            {/* Mission status */}
            <div className="bg-primary/10 border border-primary/30 rounded p-2 flex items-center justify-between font-['DM_Mono'] text-[10px]">
              <span className="text-muted-foreground">Nhiệm vụ hiện tại:</span>
              <span className="text-primary font-bold">
                {activeDroneObj.mission || "Phun thuốc BVTV"}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Radar Map Legend & Quick Telemetry Row Footer */}
      <div className="px-5 py-2.5 bg-card border-t border-border flex items-center justify-between text-xs font-['DM_Mono'] flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
            <span className="text-muted-foreground text-[10px]">Đang bay phun (Active)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="text-muted-foreground text-[10px]">Trạm sạc pin (Charging)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="text-muted-foreground text-[10px]">Đang bảo dưỡng (Maintenance)</span>
          </div>
        </div>

        <div className="text-muted-foreground text-[10px]">
          Click chọn bất kỳ UAV trên bản đồ để mở thẻ Telemetry trực tiếp
        </div>
      </div>
    </div>
  );
}
