import { useState, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import {
  Navigation, Battery, Wind, Thermometer, Droplets,
  AlertTriangle, CheckCircle, Clock, Settings,
  BarChart3, Map, Activity, Target, Layers,
  Play, Pause, Bell, Search, TrendingUp,
  Cpu, Radio, Zap, ChevronRight, RefreshCw,
  Eye, Plus, X, SlidersHorizontal, TriangleAlert, LocateFixed, Sun, Moon
} from "lucide-react";

// ─── Data ────────────────────────────────────────────────────────────────────

const initialDrones = [
  { id: "AGD-01", name: "Đại Bàng Alpha", status: "active", battery: 87, altitude: 45, speed: 12.4, coverage: 34, field: "Phân khu Bắc A (Điện Biên)", mission: "Quét bản đồ mùa vụ", tank: 80 },
  { id: "AGD-02", name: "Đại Bàng Beta", status: "active", battery: 62, altitude: 38, speed: 10.8, coverage: 21, field: "Phân khu Nam B (Điện Biên)", mission: "Phun thuốc BVTV", tank: 95 },
  { id: "AGD-03", name: "Đại Bàng Gamma", status: "charging", battery: 24, altitude: 0, speed: 0, coverage: 0, field: "Trạm Sạc Chính", mission: "Đang chờ lệnh (Sạc pin)", tank: 100 },
  { id: "AGD-04", name: "Phượng Hoàng Một", status: "active", battery: 95, altitude: 52, speed: 14.2, coverage: 67, field: "Đồi Chè Phía Đông (Lâm Đồng)", mission: "Khảo sát chỉ số NDVI", tank: 90 },
  { id: "AGD-05", name: "Phượng Hoàng Hai", status: "maintenance", battery: 0, altitude: 0, speed: 0, coverage: 0, field: "Xưởng Bảo Trì", mission: "Bảo dưỡng định kỳ", tank: 0 },
  { id: "AGD-06", name: "Trinh Sát X1", status: "returning", battery: 31, altitude: 18, speed: 6.2, coverage: 89, field: "Ruộng Bậc Thang Tây (Điện Biên)", mission: "Đang bay trở về", tank: 15 },
];

const drones = initialDrones; // For type definitions outside App()

const ndviGrid = [
  0.82,0.74,0.71,0.69,0.74,0.82,0.77,0.69,0.63,0.71,
  0.74,0.69,0.63,0.77,0.82,0.77,0.82,0.74,0.77,0.63,
  0.55,0.48,0.61,0.71,0.69,0.74,0.69,0.77,0.82,0.74,
  0.35,0.42,0.55,0.63,0.69,0.71,0.63,0.69,0.74,0.71,
  0.42,0.35,0.48,0.61,0.74,0.77,0.74,0.63,0.61,0.69,
  0.55,0.48,0.55,0.69,0.82,0.82,0.77,0.71,0.69,0.74,
  0.61,0.63,0.69,0.77,0.77,0.74,0.74,0.82,0.77,0.69,
  0.69,0.71,0.74,0.82,0.74,0.69,0.63,0.74,0.82,0.74,
];

const coverageData = [
  { time: "06:00", coverage: 0, drones: 1 },
  { time: "07:00", coverage: 8, drones: 2 },
  { time: "08:00", coverage: 19, drones: 3 },
  { time: "09:00", coverage: 31, drones: 4 },
  { time: "10:00", coverage: 47, drones: 4 },
  { time: "11:00", coverage: 58, drones: 3 },
  { time: "12:00", coverage: 64, drones: 3 },
  { time: "13:00", coverage: 71, drones: 4 },
  { time: "14:00", coverage: 82, drones: 4 },
  { time: "Now", coverage: 89, drones: 3 },
];

const ndviZones = [
  { zone: "Bắc Alpha (Điện Biên)", ndvi: 0.74, area: 42, health: "Tốt" },
  { zone: "Bắc Beta (Điện Biên)", ndvi: 0.61, area: 38, health: "Trung bình" },
  { zone: "Nam A (Điện Biên)", ndvi: 0.48, area: 55, health: "Thiếu nước/Sâu bệnh" },
  { zone: "Nam B (Điện Biên)", ndvi: 0.82, area: 29, health: "Rất tốt" },
  { zone: "Đồi Chè Đông (Lâm Đồng)", ndvi: 0.35, area: 44, health: "Kém" },
  { zone: "Bậc Thang Tây A (Lâm Đồng)", ndvi: 0.69, area: 61, health: "Tốt" },
  { zone: "Bậc Thang Tây B (Lâm Đồng)", ndvi: 0.77, area: 33, health: "Rất tốt" },
];

const fieldsData = [
  { id: "F-01", name: "Phân khu Bắc A", location: "Điện Biên", crop: "Lúa chất lượng cao", area: "42 ha", ndvi: 0.74, lastService: "05/07/2026", status: "Bình thường", uav: "AGD-01" },
  { id: "F-02", name: "Phân khu Nam B", location: "Điện Biên", crop: "Lúa nếp nương", area: "29 ha", ndvi: 0.82, lastService: "06/07/2026", status: "Tốt", uav: "AGD-02" },
  { id: "F-03", name: "Đồi Chè Phía Đông", location: "Lâm Đồng", crop: "Chè Ô Long", area: "44 ha", ndvi: 0.35, lastService: "28/06/2026", status: "Cần phun thuốc", uav: "AGD-04" },
  { id: "F-04", name: "Ruộng Bậc Thang Tây", location: "Lâm Đồng", crop: "Lúa nước bậc thang", area: "94 ha", ndvi: 0.69, lastService: "01/07/2026", status: "Bình thường", uav: "AGD-06" },
  { id: "F-05", name: "Phân khu Phía Nam", location: "Lâm Đồng", crop: "Hoa quả nhiệt đới", area: "55 ha", ndvi: 0.48, lastService: "Chưa phun", status: "Lên kế hoạch", uav: "—" },
  { id: "F-06", name: "Phân khu Bắc Beta", location: "Điện Biên", crop: "Ngô sinh khối", area: "38 ha", ndvi: 0.61, lastService: "03/07/2026", status: "Trung bình", uav: "—" },
];

const initialAlerts = [
  { id: 1, type: "warning" as const, drone: "AGD-03", message: "Pin yếu tới mức tới hạn — đã tự động quay về trạm sạc", time: "14:32" },
  { id: 2, type: "info" as const, drone: "AGD-04", message: "Phát hiện bất thường NDVI tại Đồi Chè Đông - Phân khu 3", time: "13:58" },
  { id: 3, type: "success" as const, drone: "AGD-01", message: "Quét bản đồ Phân khu 4 hoàn tất — độ bao phủ đạt 99.2%", time: "13:41" },
  { id: 4, type: "warning" as const, drone: "AGD-02", message: "Tốc độ gió tăng cao — đang chủ động giảm độ cao xuống 25m", time: "13:15" },
];

const alerts = initialAlerts;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function ndviColor(val: number): string {
  if (val >= 0.75) return "#4ade80";
  if (val >= 0.65) return "#86efac";
  if (val >= 0.55) return "#fbbf24";
  if (val >= 0.45) return "#fb923c";
  return "#f87171";
}

function statusColor(s: string) {
  switch (s) {
    case "active": return "text-status-active";
    case "charging": return "text-status-charging";
    case "returning": return "text-status-returning";
    case "maintenance": return "text-status-maintenance";
    default: return "text-muted-foreground";
  }
}

function statusDot(s: string) {
  switch (s) {
    case "active": return "bg-status-active shadow-[0_0_6px_var(--status-active)]";
    case "charging": return "bg-status-charging shadow-[0_0_6px_var(--status-charging)]";
    case "returning": return "bg-status-returning shadow-[0_0_6px_var(--status-returning)]";
    case "maintenance": return "bg-status-maintenance shadow-[0_0_6px_var(--status-maintenance)]";
    default: return "bg-muted-foreground";
  }
}

function batteryColor(b: number) {
  if (b > 60) return "var(--status-active)";
  if (b > 30) return "var(--status-charging)";
  return "var(--status-maintenance)";
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, icon: Icon, accent }: {
  label: string; value: string; sub: string;
  icon: React.ElementType; accent?: boolean;
}) {
  return (
    <div className="bg-card border border-border rounded-lg p-4 flex flex-col gap-3 hover:border-[rgba(123,252,69,0.25)] transition-colors">
      <div className="flex items-start justify-between">
        <span className="font-['DM_Mono'] text-xs text-muted-foreground uppercase tracking-widest">{label}</span>
        <div className={`w-8 h-8 rounded flex items-center justify-center ${accent ? "bg-[rgba(123,252,69,0.12)]" : "bg-secondary"}`}>
          <Icon size={15} className={accent ? "text-primary" : "text-muted-foreground"} />
        </div>
      </div>
      <div>
        <div className="font-['Barlow_Condensed'] text-3xl font-bold text-foreground tracking-tight">{value}</div>
        <div className="font-['DM_Mono'] text-xs text-muted-foreground mt-0.5">{sub}</div>
      </div>
    </div>
  );
}

function DroneRow({ drone, selected, onClick }: {
  drone: typeof drones[0]; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 border-b border-border hover:bg-secondary transition-colors ${selected ? "bg-secondary border-l-2 border-l-primary" : ""}`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot(drone.status)}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-['Barlow_Condensed'] font-semibold text-sm text-foreground tracking-wide">{drone.name}</span>
            <span className="font-['DM_Mono'] text-xs text-muted-foreground">{drone.id}</span>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className={`font-['DM_Mono'] text-xs ${statusColor(drone.status)} capitalize`}>{drone.status}</span>
            <span className="text-muted-foreground text-xs">·</span>
            <span className="font-['DM_Mono'] text-xs text-muted-foreground">{drone.mission}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div className="flex items-center gap-1">
            <Battery size={12} style={{ color: batteryColor(drone.battery) }} />
            <span className="font-['DM_Mono'] text-xs" style={{ color: batteryColor(drone.battery) }}>
              {drone.battery}%
            </span>
          </div>
          {drone.tank !== undefined && (
            <div className="flex items-center gap-1">
              <Droplets size={11} className="text-sky-400" />
              <span className="font-['DM_Mono'] text-[10px] text-sky-400">
                {drone.tank}%
              </span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

function DroneDetail({
  drone,
  controlMode,
  onModeChange,
  isSpraying = false,
  onToggleSpray,
  onJoystickChange,
}: {
  drone: typeof drones[0];
  controlMode?: "manual" | "auto";
  onModeChange?: (m: "manual" | "auto") => void;
  isSpraying?: boolean;
  onToggleSpray?: (id: string) => void;
  onJoystickChange?: (id: string, x: number, y: number) => void;
}) {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-['Barlow_Condensed'] text-xl font-bold text-foreground">{drone.name}</div>
          <div className="font-['DM_Mono'] text-xs text-muted-foreground">{drone.id} · {drone.field}</div>
        </div>
        <div className="flex gap-2">
          {drone.status === "active" ? (
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.2)] rounded text-[#f87171] font-['Barlow_Condensed'] text-sm font-semibold hover:bg-[rgba(239,68,68,0.2)] transition-colors">
              <Pause size={12} /> Thu hồi (Recall)
            </button>
          ) : drone.status === "charging" ? (
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[rgba(123,252,69,0.12)] border border-[rgba(123,252,69,0.2)] rounded text-primary font-['Barlow_Condensed'] text-sm font-semibold hover:bg-[rgba(123,252,69,0.2)] transition-colors">
              <Play size={12} /> Cất cánh (Deploy)
            </button>
          ) : null}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "Độ cao", value: drone.altitude ? `${drone.altitude}m` : "—", icon: Target },
          { label: "Tốc độ di chuyển", value: drone.speed ? `${drone.speed} m/s` : "—", icon: Activity },
          { label: "Độ phủ diện tích", value: drone.coverage ? `${drone.coverage}%` : "—", icon: Layers },
          { label: "Dung lượng Pin", value: `${drone.battery}%`, icon: Battery },
          { label: "Lượng thuốc còn lại", value: drone.tank !== undefined ? `${drone.tank}%` : "—", icon: Droplets, fullWidth: true },
        ].map(({ label, value, icon: Icon, fullWidth }) => (
          <div key={label} className={`bg-secondary rounded p-3 flex items-center gap-2 ${fullWidth ? "col-span-2" : ""}`}>
            <Icon size={13} className="text-muted-foreground flex-shrink-0" />
            <div>
              <div className="font-['DM_Mono'] text-xs text-muted-foreground">{label}</div>
              <div className="font-['DM_Mono'] text-sm text-foreground font-medium">{value}</div>
            </div>
          </div>
        ))}
      </div>
      {controlMode !== undefined && onModeChange && (
        <ControlModeToggle
          mode={controlMode}
          onChange={onModeChange}
          disabled={drone.status === "maintenance"}
        />
      )}
      {controlMode === "manual" && drone.status !== "maintenance" && onToggleSpray && onJoystickChange && (
        <div className="border-t border-border pt-4 mt-2">
          <ManualController
            drone={drone}
            isSpraying={isSpraying}
            onToggleSpray={() => onToggleSpray(drone.id)}
            onJoystickChange={(x, y) => onJoystickChange(drone.id, x, y)}
          />
        </div>
      )}
    </div>
  );
}

// ─── Manual Control Subcomponents ───────────────────────────────────────────

function Joystick({
  onChange,
  labelTop = "Altitude +",
  labelBottom = "Altitude -",
  labelLeft = "Speed -",
  labelRight = "Speed +",
}: {
  onChange: (x: number, y: number) => void;
  labelTop?: string;
  labelBottom?: string;
  labelLeft?: string;
  labelRight?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const maxRadius = rect.width / 2 - 16;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > maxRadius) {
      dx = (dx / distance) * maxRadius;
      dy = (dy / distance) * maxRadius;
    }
    
    setKnobPos({ x: dx, y: dy });
    onChange(dx / maxRadius, -dy / maxRadius);
  };

  const handleEnd = () => {
    setIsDragging(false);
    setKnobPos({ x: 0, y: 0 });
    onChange(0, 0);
  };

  useEffect(() => {
    const handleGlobalMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleGlobalUp = () => handleEnd();
    
    const handleGlobalTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleGlobalTouchEnd = () => handleEnd();

    if (isDragging) {
      window.addEventListener("mousemove", handleGlobalMove);
      window.addEventListener("mouseup", handleGlobalUp);
      window.addEventListener("touchmove", handleGlobalTouchMove);
      window.addEventListener("touchend", handleGlobalTouchEnd);
    }
    return () => {
      window.removeEventListener("mousemove", handleGlobalMove);
      window.removeEventListener("mouseup", handleGlobalUp);
      window.removeEventListener("touchmove", handleGlobalTouchMove);
      window.removeEventListener("touchend", handleGlobalTouchEnd);
    };
  }, [isDragging]);

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <div
        ref={containerRef}
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            handleStart(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        className="w-28 h-28 rounded-full bg-[#070d07] border border-primary/20 flex items-center justify-center relative cursor-grab active:cursor-grabbing shadow-[inset_0_0_8px_rgba(123,252,69,0.1)] hover:border-primary/40 transition-colors"
      >
        <div className="absolute top-1 text-[7px] font-['DM_Mono'] text-muted-foreground uppercase">{labelTop}</div>
        <div className="absolute bottom-1 text-[7px] font-['DM_Mono'] text-muted-foreground uppercase">{labelBottom}</div>
        <div className="absolute left-1 text-[7px] font-['DM_Mono'] text-muted-foreground uppercase">{labelLeft}</div>
        <div className="absolute right-1 text-[7px] font-['DM_Mono'] text-muted-foreground uppercase">{labelRight}</div>
        
        <div className="absolute inset-x-0 h-[1px] bg-border/10 border-dashed" />
        <div className="absolute inset-y-0 w-[1px] bg-border/10 border-dashed" />

        <div
          className="w-8 h-8 rounded-full bg-[#7bfc45] flex items-center justify-center shadow-[0_0_12px_rgba(123,252,69,0.4)]"
          style={{
            transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
            transition: isDragging ? "none" : "transform 0.1s ease-out",
          }}
        >
          <div className="w-3 h-3 rounded-full bg-[#061206] opacity-35" />
        </div>
      </div>
    </div>
  );
}

function ManualController({
  drone,
  isSpraying,
  onToggleSpray,
  onJoystickChange,
}: {
  drone: typeof drones[0];
  isSpraying: boolean;
  onToggleSpray: () => void;
  onJoystickChange: (x: number, y: number) => void;
}) {
  return (
    <div className="space-y-3 flex flex-col items-center w-full">
      <Joystick onChange={onJoystickChange} />
      
      <div className="w-full border-t border-border/30 pt-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-['DM_Mono'] text-[10px] text-muted-foreground">Spray System</span>
          <span className={`font-['DM_Mono'] text-[10px] font-semibold ${isSpraying ? "text-primary animate-pulse" : "text-muted-foreground"}`}>
            {isSpraying ? "SPRAYING - 1.2 L/min" : "STANDBY"}
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[9px] font-['DM_Mono'] text-muted-foreground">
            <span>Pesticide Tank</span>
            <span>{drone.tank ?? 100}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-1 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300 bg-sky-500 shadow-[0_0_6px_rgba(56,189,248,0.4)]"
              style={{ width: `${drone.tank ?? 100}%` }}
            />
          </div>
        </div>

        {isSpraying && (
          <div className="h-8 w-full rounded bg-sky-950/10 border border-sky-900/20 flex items-center justify-center overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-sky-500/5 to-transparent animate-pulse" />
            <div className="flex gap-1.5">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 h-1 bg-sky-400/40 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>
          </div>
        )}

        <button
          onClick={onToggleSpray}
          className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded font-['Barlow_Condensed'] font-semibold tracking-wide text-xs transition-all duration-300 ${
            isSpraying
              ? "bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/25 shadow-[0_0_8px_rgba(239,68,68,0.15)]"
              : "bg-[rgba(123,252,69,0.08)] border border-[rgba(123,252,69,0.18)] text-primary hover:bg-[rgba(123,252,69,0.15)] shadow-[0_0_8px_rgba(123,252,69,0.15)]"
          }`}
        >
          <Droplets size={12} className={isSpraying ? "animate-pulse" : ""} />
          {isSpraying ? "STOP SPRAYING" : "START SPRAYING"}
        </button>
      </div>
    </div>
  );
}

// ─── Control mode toggle ──────────────────────────────────────────────────────

function ControlModeToggle({
  mode,
  onChange,
  disabled,
}: {
  mode: "manual" | "auto";
  onChange: (m: "manual" | "auto") => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">
        Flight Control Mode
      </div>
      <div className="grid grid-cols-2 gap-1 bg-[#080d08] p-1 rounded-lg border border-border">
        {(["manual", "auto"] as const).map((m) => {
          const active = mode === m;
          const isManual = m === "manual";
          return (
            <button
              key={m}
              onClick={() => !disabled && onChange(m)}
              disabled={disabled}
              className={`flex flex-col items-center gap-1.5 px-3 py-3 rounded-md transition-all duration-200 ${
                active
                  ? isManual
                    ? "bg-[#fbbf24] text-[#1a0e00] shadow-[0_0_12px_rgba(251,191,36,0.3)]"
                    : "bg-[#7bfc45] text-[#061206] shadow-[0_0_12px_rgba(123,252,69,0.3)]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
            >
              {isManual ? (
                <Radio size={16} className={active ? "text-[#1a0e00]" : ""} />
              ) : (
                <Cpu size={16} className={active ? "text-[#061206]" : ""} />
              )}
              <div className="text-center">
                <div className={`font-['Barlow_Condensed'] text-xs font-bold tracking-widest uppercase ${active ? "" : ""}`}>
                  {isManual ? "Manual" : "Autonomous"}
                </div>
                <div className={`font-['DM_Mono'] text-[9px] leading-tight mt-0.5 ${active ? "opacity-60" : "opacity-50"}`}>
                  {isManual ? "Direct input" : "AI navigation"}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {mode === "manual" && !disabled && (
        <div className="flex items-start gap-1.5 px-2.5 py-2 bg-[rgba(251,191,36,0.07)] border border-[rgba(251,191,36,0.2)] rounded text-[#fbbf24]">
          <TriangleAlert size={11} className="flex-shrink-0 mt-0.5" />
          <span className="font-['DM_Mono'] text-[10px] leading-tight">
            Manual mode active — operator input required at all times.
          </span>
        </div>
      )}
    </div>
  );
}

// ─── Drone settings panel (fleet tab slide-in) ────────────────────────────────

function DroneSettingsPanel({
  drone,
  controlMode,
  onModeChange,
  onClose,
  isSpraying = false,
  onToggleSpray,
  onJoystickChange,
  onTakeoffRequest,
}: {
  drone: typeof drones[0];
  controlMode: "manual" | "auto";
  onModeChange: (m: "manual" | "auto") => void;
  onClose: () => void;
  isSpraying?: boolean;
  onToggleSpray?: (id: string) => void;
  onJoystickChange?: (id: string, x: number, y: number) => void;
  onTakeoffRequest?: (id: string) => void;
}) {
  const canFly = drone.status !== "maintenance";

  return (
    <div className="h-full flex flex-col bg-card border-l border-border overflow-hidden">
      {/* Panel header */}
      <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot(drone.status)}`} />
            <span className="font-['Barlow_Condensed'] font-bold text-lg text-foreground tracking-wide">{drone.name}</span>
          </div>
          <div className="font-['DM_Mono'] text-xs text-muted-foreground">{drone.id} · {drone.field}</div>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded border border-border text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-0 divide-y divide-border">
        {/* Telemetry strip */}
        <div className="px-5 py-4 grid grid-cols-2 gap-2">
          {[
            { label: "Altitude", value: drone.altitude ? `${drone.altitude}m` : "—", icon: Target },
            { label: "Speed", value: drone.speed ? `${drone.speed} m/s` : "—", icon: Activity },
            { label: "Coverage", value: drone.coverage ? `${drone.coverage}%` : "—", icon: Layers },
            { label: "Battery", value: `${drone.battery}%`, icon: Battery },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-secondary rounded p-3 flex items-center gap-2">
              <Icon size={12} className="text-muted-foreground flex-shrink-0" />
              <div>
                <div className="font-['DM_Mono'] text-[9px] text-muted-foreground">{label}</div>
                <div className="font-['DM_Mono'] text-sm text-foreground font-medium">{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Control mode */}
        <div className="px-5 py-4">
          <ControlModeToggle
            mode={controlMode}
            onChange={onModeChange}
            disabled={!canFly}
          />
          {!canFly && (
            <p className="font-['DM_Mono'] text-[10px] text-muted-foreground mt-2">
              Control mode locked — drone is in maintenance.
            </p>
          )}
          {drone.status === "charging" && canFly && onTakeoffRequest && (
            <button
              onClick={() => onTakeoffRequest(drone.id)}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 bg-primary text-primary-foreground font-['Barlow_Condensed'] font-bold text-sm tracking-wide rounded hover:opacity-90 transition-all shadow-[0_0_12px_rgba(21,128,61,0.2)] cursor-pointer"
            >
              <Play size={14} className="fill-current" />
              <span>CẤT CÁNH (TAKEOFF)</span>
            </button>
          )}
        </div>

        {/* Manual Flight Controller */}
        {controlMode === "manual" && canFly && onToggleSpray && onJoystickChange && (
          <div className="px-5 py-4 bg-[rgba(123,252,69,0.02)]">
            <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest mb-3">
              Manual Flight Controls
            </div>
            <ManualController
              drone={drone}
              isSpraying={isSpraying}
              onToggleSpray={() => onToggleSpray(drone.id)}
              onJoystickChange={(x, y) => onJoystickChange(drone.id, x, y)}
            />
          </div>
        )}

        {/* Flight parameters */}
        <div className="px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">
              Flight Parameters
            </div>
            <button className="flex items-center gap-1 font-['DM_Mono'] text-[10px] text-primary hover:opacity-80 transition-opacity">
              <SlidersHorizontal size={10} /> Edit
            </button>
          </div>
          {[
            { label: "Max Altitude", value: "120 m", pct: 100 },
            { label: "Speed Limit",  value: "15 m/s", pct: 100 },
            { label: "RTH Altitude", value: "60 m",   pct: 50 },
          ].map(({ label, value, pct }) => (
            <div key={label}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-['DM_Mono'] text-[10px] text-muted-foreground">{label}</span>
                <span className="font-['DM_Mono'] text-[10px] text-foreground">{value}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1">
                <div
                  className="h-1 rounded-full bg-[rgba(123,252,69,0.5)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Safety toggles */}
        <div className="px-5 py-4 space-y-3">
          <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest mb-1">
            Safety & Geofencing
          </div>
          {[
            { label: "Obstacle Avoidance", on: true },
            { label: "Geofence Enabled",   on: true },
            { label: "Night Flying",        on: false },
          ].map(({ label, on }) => (
            <div key={label} className="flex items-center justify-between">
              <span className="font-['DM_Mono'] text-xs text-foreground">{label}</span>
              <div
                className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                  on ? "bg-[rgba(123,252,69,0.3)] border border-[rgba(123,252,69,0.4)]" : "bg-secondary border border-border"
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
                    on ? "left-4 bg-[#7bfc45]" : "left-0.5 bg-muted-foreground"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Emergency actions */}
        <div className="px-5 py-4 space-y-2">
          <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest mb-2">
            Emergency Controls
          </div>
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[rgba(123,252,69,0.08)] border border-[rgba(123,252,69,0.2)] rounded text-primary font-['Barlow_Condensed'] font-semibold tracking-wide text-sm hover:bg-[rgba(123,252,69,0.15)] transition-colors">
            <LocateFixed size={13} /> Return to Home
          </button>
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.2)] rounded text-[#f87171] font-['Barlow_Condensed'] font-semibold tracking-wide text-sm hover:bg-[rgba(239,68,68,0.15)] transition-colors">
            <TriangleAlert size={13} /> Emergency Land
          </button>
        </div>
      </div>

      {/* Action footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-border flex gap-2">
        {drone.status === "active" ? (
          <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.2)] rounded text-[#f87171] font-['Barlow_Condensed'] text-sm font-semibold hover:bg-[rgba(239,68,68,0.2)] transition-colors">
            <Pause size={12} /> Recall Drone
          </button>
        ) : drone.status === "charging" ? (
          <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[rgba(123,252,69,0.12)] border border-[rgba(123,252,69,0.2)] rounded text-primary font-['Barlow_Condensed'] text-sm font-semibold hover:bg-[rgba(123,252,69,0.2)] transition-colors">
            <Play size={12} /> Deploy Drone
          </button>
        ) : (
          <div className="flex-1 px-3 py-2 text-center font-['DM_Mono'] text-xs text-muted-foreground">
            {drone.status === "maintenance" ? "In maintenance bay" : `Status: ${drone.status}`}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Manual Control Cockpit Page ──────────────────────────────────────────────

interface ManualControlCockpitProps {
  drone: typeof drones[0];
  isSpraying: boolean;
  onToggleSpray: () => void;
  onJoystickChange: (joyType: "direction" | "altitude", x: number, y: number) => void;
  onRecall: () => void;
  onExit: () => void;
}

function ManualControlCockpit({
  drone,
  isSpraying,
  onToggleSpray,
  onJoystickChange,
  onRecall,
  onExit,
}: ManualControlCockpitProps) {
  const [joy1, setJoy1] = useState({ x: 0, y: 0 }); // Direction (roll/pitch)
  const [joy2, setJoy2] = useState({ x: 0, y: 0 }); // Altitude/Yaw (elevation/rotation)
  const [flightLogs, setFlightLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString("vi-VN")}] GCS Override: Đã kết nối với thiết bị ${drone.name}`,
    `[${new Date().toLocaleTimeString("vi-VN")}] Giới hạn địa lý: 120m Altitude, 500m Distance`,
    `[${new Date().toLocaleTimeString("vi-VN")}] Tín hiệu GPS: Tốt (18 vệ tinh hoạt động)`,
    `[${new Date().toLocaleTimeString("vi-VN")}] Chế độ bay thủ công (Manual Flight) được kích hoạt bởi Pilot`,
  ]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setFlightLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 8)]);
  };

  const handleJoy1Change = (x: number, y: number) => {
    setJoy1({ x, y });
    onJoystickChange("direction", x, y);
  };

  const handleJoy2Change = (x: number, y: number) => {
    setJoy2({ x, y });
    onJoystickChange("altitude", x, y);
  };

  useEffect(() => {
    const messages = [
      "Luồng dữ liệu Telemetry: Bình thường",
      "Hệ thống radar: Không phát hiện vật cản",
      "Hiệu chuẩn lưu lượng phun thuốc: Đã hoàn tất",
      "Hiệu chuẩn la bàn số: Ổn định",
      "Nhiệt độ pin lithium: 31.4°C - An toàn",
      "Cảm biến khoảng cách mặt đất: Đang hoạt động",
    ];
    const timer = setInterval(() => {
      const randomMsg = messages[Math.floor(Math.random() * messages.length)];
      addLog(randomMsg);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="w-screen h-screen bg-background text-foreground flex flex-col font-['Outfit'] select-none overflow-hidden relative"
      style={{
        backgroundImage: `
          radial-gradient(circle at center, var(--bg-radial) 0%, var(--background) 100%),
          linear-gradient(to right, var(--bg-grid) 1px, transparent 1px),
          linear-gradient(to bottom, var(--bg-grid) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 25px 25px, 25px 25px"
      }}
    >
      {/* Header */}
      <div className="flex-shrink-0 bg-secondary border-b border-border px-6 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping flex-shrink-0" />
          <span className="font-['DM_Mono'] text-xs font-bold text-red-500 uppercase tracking-widest">LIVE GCS OVERRIDE</span>
          <div className="h-4 w-[1px] bg-border/30" />
          <div className="font-['Barlow_Condensed'] font-bold text-base text-foreground tracking-wide uppercase">
            CHẾ ĐỘ ĐIỀU KHIỂN BẰNG TAY (MANUAL COCKPIT)
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase">
            AIRCRAFT: <span className="text-foreground font-bold">{drone.name} ({drone.id})</span>
          </div>
          <button
            onClick={onExit}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/25 rounded font-['Barlow_Condensed'] text-xs font-bold tracking-wide transition-all shadow-[0_0_8px_rgba(239,68,68,0.1)] cursor-pointer"
          >
            <X size={12} />
            <span>QUAY LẠI HỆ THỐNG (AUTO MODE)</span>
          </button>
        </div>
      </div>

      {/* Main GCS space */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Left Column: Drone Telemetry Panel */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-3">
          <div className="bg-[rgba(15,30,15,0.45)] border border-[rgba(123,252,69,0.15)] rounded-lg p-4 space-y-4">
            <div>
              <div className="font-['DM_Mono'] text-[9px] text-primary uppercase tracking-widest">DRONE PROFILE</div>
              <h2 className="font-['Barlow_Condensed'] font-bold text-2xl text-foreground tracking-wide leading-none mt-1">{drone.name}</h2>
              <div className="font-['DM_Mono'] text-xs text-muted-foreground mt-1">ID: {drone.id} · Khu vực: {drone.field}</div>
            </div>

            {/* Battery */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-['DM_Mono'] text-muted-foreground">
                <span>DUNG LƯỢNG PIN</span>
                <span className="font-bold text-foreground" style={{ color: batteryColor(drone.battery) }}>{drone.battery}%</span>
              </div>
              <div className="w-full bg-[#0d170d] rounded-full h-2 overflow-hidden border border-primary/10">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${drone.battery}%`, backgroundColor: batteryColor(drone.battery) }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-['DM_Mono'] text-muted-foreground mt-0.5">
                <span>CELL VOLTAGE: 3.82V</span>
                <span>VOLTS: 22.92 V</span>
              </div>
            </div>

            {/* Pesticide Tank */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-['DM_Mono'] text-muted-foreground">
                <span>DUNG TÍCH BỒN THUỐC</span>
                <span className="font-bold text-sky-400">{drone.tank ?? 100}%</span>
              </div>
              <div className="w-full bg-[#0d170d] rounded-full h-2 overflow-hidden border border-sky-900/30">
                <div
                  className="h-full rounded-full transition-all duration-300 bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.4)]"
                  style={{ width: `${drone.tank ?? 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-['DM_Mono'] text-muted-foreground mt-0.5">
                <span>LƯU LƯỢNG: {isSpraying ? "1.2 L/min" : "0.0 L/min"}</span>
                <span>THỂ TÍCH CÒN LẠI: {((drone.tank ?? 100) * 0.1).toFixed(1)} L</span>
              </div>
            </div>

            {/* Speeds & Altitudes */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[rgba(123,252,69,0.1)]">
              <div className="bg-[#0b130b] border border-[rgba(123,252,69,0.1)] rounded p-2">
                <div className="font-['DM_Mono'] text-[8px] text-muted-foreground uppercase">TỐC ĐỘ</div>
                <div className="font-['DM_Mono'] text-sm text-foreground font-semibold mt-0.5">{drone.speed} m/s</div>
              </div>
              <div className="bg-[#0b130b] border border-[rgba(123,252,69,0.1)] rounded p-2">
                <div className="font-['DM_Mono'] text-[8px] text-muted-foreground uppercase">ĐỘ CAO</div>
                <div className="font-['DM_Mono'] text-sm text-foreground font-semibold mt-0.5">{drone.altitude} m</div>
              </div>
            </div>

            {/* Geofence specs */}
            <div className="space-y-1 pt-2 border-t border-[rgba(123,252,69,0.1)] font-['DM_Mono'] text-[9px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">TRÁNH VẬT CẢN:</span>
                <span className="text-primary font-bold">BẬT (TỰ ĐỘNG)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">GIỚI HẠN VÙNG BAY:</span>
                <span className="text-primary font-bold">120m ALT / 500m RAD</span>
              </div>
            </div>
          </div>
          
          <div className="bg-[rgba(15,30,15,0.45)] border border-[rgba(123,252,69,0.15)] rounded-lg p-3 space-y-2">
            <div className="font-['DM_Mono'] text-[9px] text-primary uppercase tracking-widest">RF LINK CONNECTION</div>
            <div className="flex items-center justify-between text-xs font-['DM_Mono']">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span>BĂNG TẦN: 2.4 GHz</span>
              </div>
              <span className="text-primary font-bold">100% SIGNAL</span>
            </div>
          </div>
        </div>

        {/* Center Panel: Camera Feed (Gimbal HUD View) */}
        <div className="flex-1 bg-black border border-[rgba(123,252,69,0.15)] rounded-lg overflow-hidden relative shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
          {/* Moving vector ground field */}
          <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden">
            <div
              className="w-[150%] h-[150%] flex-shrink-0 transition-transform duration-100 ease-out flex flex-col justify-center items-center"
              style={{
                transform: `
                  translate(${joy1.x * -60}px, ${joy1.y * 60}px)
                  scale(${1 + (joy2.y * 0.2)})
                  rotate(${joy2.x * 20}deg)
                `,
                backgroundImage: `
                  radial-gradient(circle at center, transparent 40%, rgba(3,7,3,0.8) 100%),
                  repeating-linear-gradient(0deg, rgba(123,252,69,0.04) 0px, rgba(123,252,69,0.04) 1px, transparent 1px, transparent 40px),
                  repeating-linear-gradient(90deg, rgba(123,252,69,0.04) 0px, rgba(123,252,69,0.04) 1px, transparent 1px, transparent 40px)
                `,
                backgroundColor: "#050a05"
              }}
            >
              <div className="w-[1000px] h-[700px] border border-[rgba(123,252,69,0.1)] relative flex items-center justify-center">
                <div className="absolute top-1/4 left-1/4 w-40 h-28 border border-[rgba(123,252,69,0.2)] bg-[rgba(123,252,69,0.02)] flex items-center justify-center font-['DM_Mono'] text-[9px] text-[#7bfc45]/40 uppercase">ZONE A - SOYBEANS</div>
                <div className="absolute bottom-1/4 right-1/4 w-48 h-32 border border-[rgba(123,252,69,0.2)] bg-[rgba(123,252,69,0.02)] flex items-center justify-center font-['DM_Mono'] text-[9px] text-[#7bfc45]/40 uppercase">ZONE B - CORNFIELD</div>
                <div className="absolute top-12 right-20 w-32 h-20 border border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.02)] flex items-center justify-center font-['DM_Mono'] text-[9px] text-red-500/40 uppercase">ZONE C - POWERLINE</div>
                
                <div className="absolute inset-20 flex flex-col justify-between opacity-30 pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-[2px] bg-primary/40 border-dashed w-full" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* HUD Overlay */}
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 z-10">
            {/* Top HUD: Compass Tape */}
            <div className="w-full flex justify-center">
              <div className="relative w-96 h-10 overflow-hidden bg-[rgba(10,20,10,0.7)] border border-[rgba(123,252,69,0.2)] rounded flex items-end pb-1 justify-center">
                <div 
                  className="absolute bottom-3 flex gap-4 transition-transform duration-100 ease-out font-['DM_Mono'] text-[9px] text-[#7bfc45]/95"
                  style={{ transform: `translateX(${joy2.x * -90}px)` }}
                >
                  <span>W</span><span>280</span><span>290</span><span>300</span><span>310</span><span>320</span><span>330</span><span>340</span><span>350</span>
                  <span className="text-primary font-bold">N</span>
                  <span>010</span><span>020</span><span>030</span><span>040</span><span>050</span><span>060</span><span>070</span><span>080</span><span>E</span>
                </div>
                <div className="absolute bottom-0 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-primary z-10" />
              </div>
            </div>

            {/* Left HUD: Speed Tape */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 w-16 h-48 bg-[rgba(10,20,10,0.7)] border border-[rgba(123,252,69,0.2)] rounded p-2 flex flex-col justify-between items-center text-[#7bfc45]">
              <div className="font-['DM_Mono'] text-[8px] text-muted-foreground uppercase">SPEED</div>
              <div className="flex flex-col items-center">
                <div className="font-['Barlow_Condensed'] text-xl font-bold tracking-tight">{drone.speed}</div>
                <div className="font-['DM_Mono'] text-[8px] text-muted-foreground">m/s</div>
              </div>
              <div className="w-full h-20 relative flex flex-col justify-between text-[7px] font-['DM_Mono'] py-1 opacity-95">
                <div className="border-t border-primary/40 w-full flex justify-between"><span>25.0</span><span>—</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between"><span>15.0</span><span>—</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between font-bold text-primary"><span>{drone.speed}</span><span>&lt;</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between"><span>5.0</span><span>—</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between"><span>0.0</span><span>—</span></div>
              </div>
            </div>

            {/* Right HUD: Altitude Tape */}
            <div className="absolute right-6 top-1/2 -translate-y-1/2 w-16 h-48 bg-[rgba(10,20,10,0.7)] border border-[rgba(123,252,69,0.2)] rounded p-2 flex flex-col justify-between items-center text-[#7bfc45]">
              <div className="font-['DM_Mono'] text-[8px] text-muted-foreground uppercase">ALTITUDE</div>
              <div className="flex flex-col items-center">
                <div className="font-['Barlow_Condensed'] text-xl font-bold tracking-tight">{drone.altitude}</div>
                <div className="font-['DM_Mono'] text-[8px] text-muted-foreground">m</div>
              </div>
              <div className="w-full h-20 relative flex flex-col justify-between text-[7px] font-['DM_Mono'] py-1 opacity-95">
                <div className="border-t border-primary/40 w-full flex justify-between"><span>—</span><span>120</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between"><span>—</span><span>80</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between font-bold text-primary"><span>&gt;</span><span>{drone.altitude}</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between"><span>—</span><span>30</span></div>
                <div className="border-t border-primary/40 w-full flex justify-between"><span>—</span><span>0</span></div>
              </div>
            </div>

            {/* Center reticle */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-16 h-16 border border-dashed border-primary/80 rounded-full flex items-center justify-center transition-transform duration-100 ease-out"
                style={{
                  transform: `
                    translate(${joy1.x * 25}px, ${joy1.y * -25}px)
                    rotate(${joy2.x * 15}deg)
                  `
                }}
              >
                <div className="w-2 h-2 bg-primary rounded-full" />
                <div className="absolute w-8 h-[1px] bg-primary/90" />
                <div className="absolute h-8 w-[1px] bg-primary/90" />
                <div className="absolute top-0 w-2 h-[1px] bg-primary" />
                <div className="absolute bottom-0 w-2 h-[1px] bg-primary" />
                <div className="absolute left-0 h-2 w-[1px] bg-primary" />
                <div className="absolute right-0 h-2 w-[1px] bg-primary" />
              </div>
            </div>

            {/* Bottom HUD bar */}
            <div className="w-full flex justify-between items-end">
              <div className="bg-[rgba(10,20,10,0.75)] border border-[rgba(123,252,69,0.2)] rounded px-3 py-1.5 font-['DM_Mono'] text-[9px] text-[#7bfc45]/90 space-y-0.5">
                <div>TRẠNG THÁI GPS: KHÓA (3D)</div>
                <div>HDOP: 0.9m · VDOP: 1.1m</div>
              </div>

              {isSpraying && (
                <div className="bg-sky-950/70 border border-sky-500/40 rounded px-4 py-1.5 flex items-center gap-2 font-['Barlow_Condensed'] text-xs font-bold text-sky-400 animate-pulse tracking-wide uppercase">
                  <Droplets size={12} className="animate-bounce" /> ĐANG PHUN THUỐC (1.2 L/MIN)
                </div>
              )}

              <div className="bg-[rgba(10,20,10,0.75)] border border-[rgba(123,252,69,0.2)] rounded px-3 py-1.5 font-['DM_Mono'] text-[9px] text-right text-[#7bfc45]/90 space-y-0.5">
                <div>CÔNG SUẤT RF: 22dBm (100%)</div>
                <div>PHI CÔNG: ĐIỀU KHIỂN TỪ XA</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Control Buttons */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-3">
          <div className="bg-[rgba(15,30,15,0.45)] border border-[rgba(123,252,69,0.15)] rounded-lg p-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="font-['DM_Mono'] text-[9px] text-primary uppercase tracking-widest">BẢNG ĐIỀU KHIỂN CHỨC NĂNG</div>
              
              {/* PHUN THUỐC BUTTON */}
              <button
                onClick={onToggleSpray}
                disabled={drone.status !== "active" || drone.battery === 0 || (drone.tank ?? 0) === 0}
                className={`w-full flex flex-col items-center justify-center gap-1.5 py-4 rounded border font-['Barlow_Condensed'] font-bold tracking-wider text-sm transition-all duration-300 cursor-pointer ${
                  isSpraying
                    ? "bg-sky-500/20 border-sky-400 text-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.3)] animate-pulse"
                    : "bg-sky-950/10 border-sky-900/30 hover:border-sky-500/40 text-sky-300 hover:bg-sky-950/20"
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                <Droplets size={20} className={isSpraying ? "animate-bounce" : ""} />
                <span>{isSpraying ? "TẮT PHUN THUỐC (STOP SPRAYING)" : "BẬT PHUN THUỐC (START SPRAYING)"}</span>
              </button>

              {/* RECALL / RECHARGE */}
              <button
                onClick={onRecall}
                className="w-full flex items-center justify-center gap-2 py-4 bg-[rgba(123,252,69,0.06)] hover:bg-[rgba(123,252,69,0.12)] border border-[rgba(123,252,69,0.2)] rounded text-primary font-['Barlow_Condensed'] font-semibold tracking-wide text-xs transition-colors cursor-pointer min-h-[48px]"
              >
                <RefreshCw size={14} className="animate-spin-slow" />
                <span>RTH - TRỞ VỀ NƠI CẤT CÁNH (RETURN TO HOME)</span>
              </button>

              {/* AUTO LAND */}
              <button
                onClick={() => {
                  alert("Bắt đầu hạ cánh tự động tại vị trí hiện tại.");
                  addLog("Khởi động quy trình hạ cánh tự động tại vị trí hiện tại.");
                }}
                className="w-full flex items-center justify-center gap-2 py-4 bg-secondary hover:bg-secondary/80 border border-border rounded text-foreground font-['Barlow_Condensed'] font-semibold tracking-wide text-xs transition-colors cursor-pointer min-h-[48px]"
              >
                <LocateFixed size={14} />
                <span>HẠ CÁNH TỰ ĐỘNG (AUTO LAND)</span>
              </button>
            </div>

            {/* EMERGENCY KILL */}
            <button
              onClick={() => {
                const conf = window.confirm("CẢNH BÁO: Dừng động cơ khẩn cấp sẽ khiến drone rơi tự do ngay lập tức! Bạn có chắc chắn?");
                if (conf) {
                  alert("Động cơ đã dừng khẩn cấp!");
                  addLog("KHẨN CẤP: ĐÃ GỬI LỆNH NGẮT ĐỘNG CƠ KHẨN CẤP.");
                }
              }}
              className="w-full flex items-center justify-center gap-2 py-4 bg-red-950/25 hover:bg-red-950/40 border border-red-500/40 hover:border-red-500 rounded text-red-400 font-['Barlow_Condensed'] font-bold tracking-wider text-sm shadow-[0_0_10px_rgba(239,68,68,0.1)] hover:shadow-[0_0_15px_rgba(239,68,68,0.25)] transition-all cursor-pointer"
            >
              <AlertTriangle size={16} />
              <span>DỪNG KHẨN CẤP (EMERGENCY KILL)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Joysticks Bottom Control Bar */}
      <div className="flex-shrink-0 bg-secondary border-t border-border px-8 py-4 flex items-center justify-between gap-6">
        {/* Joystick 1: Direction */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <h4 className="font-['Barlow_Condensed'] font-bold text-sm text-primary tracking-wide">CẦN ĐIỀU KHIỂN 1</h4>
            <p className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase leading-tight">HƯỚNG DI CHUYỂN<br />(PITCH / ROLL)</p>
          </div>
          <Joystick
            onChange={handleJoy1Change}
            labelTop="TIẾN"
            labelBottom="LÙI"
            labelLeft="TRÁI"
            labelRight="PHẢI"
          />
        </div>

        {/* Diagnostics logs */}
        <div className="flex-1 max-w-xl h-28 bg-card/60 border border-border rounded p-2.5 font-['DM_Mono'] text-[10px] text-foreground overflow-y-auto space-y-1">
          <div className="text-muted-foreground border-b border-border pb-1 mb-1 flex justify-between">
            <span>HỆ THỐNG PHÂN TÍCH TELEMETRY - KHÔNG LƯU</span>
            <span className="text-primary animate-pulse">● TRỰC TIẾP</span>
          </div>
          {flightLogs.map((log, i) => (
            <div key={i} className="truncate">{log}</div>
          ))}
        </div>

        {/* Joystick 2: Altitude */}
        <div className="flex items-center gap-4">
          <Joystick
            onChange={handleJoy2Change}
            labelTop="BAY LÊN"
            labelBottom="HẠ XUỐNG"
            labelLeft="XOAY TRÁI"
            labelRight="XOAY PHẢI"
          />
          <div className="text-left">
            <h4 className="font-['Barlow_Condensed'] font-bold text-sm text-primary tracking-wide">CẦN ĐIỀU KHIỂN 2</h4>
            <p className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase leading-tight">ĐỘ CAO & GÓC QUAY<br />(ALTITUDE / YAW)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Nav items ────────────────────────────────────────────────────────────────

const navItems = [
  { id: "overview", label: "Tổng Quan Bay", icon: Map },
  { id: "fleet", label: "Đội Ngũ UAV", icon: Cpu },
  { id: "missions", label: "Nhiệm Vụ Bay", icon: Target },
  { id: "analytics", label: "Phân Tích Dữ Liệu", icon: BarChart3 },
  { id: "fields", label: "Bản Đồ Ruộng", icon: Layers },
];

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [theme, setTheme] = useState<"cream" | "dark">("cream");

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const [selectedDrone, setSelectedDrone] = useState<string | null>("AGD-04");
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [settingsDrone, setSettingsDrone] = useState<string | null>(null);
  const [controlModes, setControlModes] = useState<Record<string, "manual" | "auto">>({
    "AGD-01": "auto", "AGD-02": "auto", "AGD-03": "auto",
    "AGD-04": "auto", "AGD-05": "manual", "AGD-06": "auto",
  });
  const [confirmManualDroneId, setConfirmManualDroneId] = useState<string | null>(null);
  const [activeManualControlDroneId, setActiveManualControlDroneId] = useState<string | null>(null);

  const [takeoffDroneId, setTakeoffDroneId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    setCheckedSteps([false, false, false, false]);
  }, [takeoffDroneId]);

  const handleCheckStep = (index: number, val: boolean) => {
    setCheckedSteps(prev => {
      const next = [...prev];
      next[index] = val;
      if (!val) {
        for (let i = index + 1; i < next.length; i++) {
          next[i] = false;
        }
      }
      return next;
    });
  };

  const confirmTakeoff = () => {
    if (!takeoffDroneId) return;
    setDrones(prev =>
      prev.map(d =>
        d.id === takeoffDroneId
          ? { ...d, status: "active", mission: "Phun thuốc BVTV", battery: 100, tank: 100, altitude: 45, speed: 12.4, coverage: 0 }
          : d
      )
    );
    const dObj = drones.find(x => x.id === takeoffDroneId);
    if (dObj) {
      setAlertsState(prev => [
        {
          id: (prev.length + 1).toString(),
          type: "success",
          title: `UAV ${dObj.name} đã cất cánh`,
          time: "Vừa xong",
          desc: `Hoàn tất quy trình pha hóa chất tuyến tính. UAV ${dObj.id} đã cất cánh thực hiện nhiệm vụ.`
        },
        ...prev
      ]);
    }
    setTakeoffDroneId(null);
    setSettingsDrone(null);
  };

  const setMode = (id: string, m: "manual" | "auto") => {
    if (m === "manual") {
      setConfirmManualDroneId(id);
    } else {
      setControlModes(prev => ({ ...prev, [id]: m }));
      if (activeManualControlDroneId === id) {
        setActiveManualControlDroneId(null);
      }
    }
  };

  const confirmSwitchToManual = () => {
    if (confirmManualDroneId) {
      const droneId = confirmManualDroneId;
      setControlModes(prev => ({ ...prev, [droneId]: "manual" }));
      setActiveManualControlDroneId(droneId);
      
      setDrones(prev => prev.map(d => {
        if (d.id === droneId) {
          return { ...d, status: "active", mission: "Manual Flight" };
        }
        return d;
      }));

      const newAlert = {
        id: Date.now(),
        type: "warning" as const,
        drone: droneId,
        message: "Operator initiated manual override control.",
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };
      setAlertsState(prev => [newAlert, ...prev]);
      setConfirmManualDroneId(null);
    }
  };

  const cancelSwitchToManual = () => {
    setConfirmManualDroneId(null);
  };

  const handleDoubleJoystickChange = (id: string, joyType: "direction" | "altitude", x: number, y: number) => {
    setDrones(prev => prev.map(d => {
      if (d.id === id) {
        if (joyType === "direction") {
          const speedDelta = y * 0.5;
          const nextSpeed = Math.round(Math.max(0, Math.min(25, d.speed + speedDelta)) * 10) / 10;
          return { ...d, speed: nextSpeed };
        } else {
          const altitudeDelta = y * 1.5;
          const nextAltitude = Math.round(Math.max(0, Math.min(120, d.altitude + altitudeDelta)));
          return { ...d, altitude: nextAltitude };
        }
      }
      return d;
    }));
  };

  const handleRecallDrone = (id: string) => {
    setDrones(prev => prev.map(d => {
      if (d.id === id) {
        return {
          ...d,
          status: "returning",
          mission: "Returning",
          field: "Base Station",
          speed: 8.0,
          altitude: 20
        };
      }
      return d;
    }));

    const newAlert = {
      id: Date.now(),
      type: "info" as const,
      drone: id,
      message: `Recall command received. Returning to Base Station.`,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    };
    setAlertsState(prev => [newAlert, ...prev]);
  };

  const [drones, setDrones] = useState(initialDrones);
  const [alertsState, setAlertsState] = useState(initialAlerts);
  const [sprayingDrones, setSprayingDrones] = useState<Record<string, boolean>>({});
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  
  const [newDroneName, setNewDroneName] = useState("");
  const [newDroneId, setNewDroneId] = useState("AGD-07");
  const [newDroneStatus, setNewDroneStatus] = useState("active");
  const [newDroneField, setNewDroneField] = useState("Phân khu Bắc A (Điện Biên)");
  const [newDroneMission, setNewDroneMission] = useState("Quét bản đồ mùa vụ");
  const [newDroneError, setNewDroneError] = useState("");

  const getNextDroneId = (currentDrones: typeof initialDrones) => {
    let maxIdNum = 0;
    currentDrones.forEach(d => {
      const match = d.id.match(/AGD-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxIdNum) maxIdNum = num;
      }
    });
    const nextNum = maxIdNum + 1;
    return `AGD-${nextNum.toString().padStart(2, '0')}`;
  };

  const openRegisterModal = () => {
    setNewDroneId(getNextDroneId(drones));
    setIsRegisterOpen(true);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDroneName.trim()) {
      setNewDroneError("Drone name is required");
      return;
    }
    if (!newDroneId.trim()) {
      setNewDroneError("Drone ID is required");
      return;
    }
    if (drones.some(d => d.id.toLowerCase() === newDroneId.toLowerCase().trim())) {
      setNewDroneError("A drone with this ID already exists");
      return;
    }

    const newDroneObj = {
      id: newDroneId.toUpperCase().trim(),
      name: newDroneName.trim(),
      status: newDroneStatus as any,
      battery: newDroneStatus === "maintenance" ? 0 : 100,
      altitude: newDroneStatus === "active" ? 40 : 0,
      speed: newDroneStatus === "active" ? 10.0 : 0,
      coverage: 0,
      field: newDroneField,
      mission: newDroneMission,
      tank: 100,
    };

    setDrones(prev => [...prev, newDroneObj]);
    setControlModes(prev => ({ ...prev, [newDroneObj.id]: "auto" }));

    const newAlert = {
      id: Date.now(),
      type: "success" as const,
      drone: newDroneObj.id,
      message: `New drone ${newDroneObj.name} registered successfully.`,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    };
    setAlertsState(prev => [newAlert, ...prev]);

    setIsRegisterOpen(false);
    setNewDroneName("");
    setNewDroneError("");
  };

  const handleJoystickChange = (id: string, x: number, y: number) => {
    setDrones(prev => prev.map(d => {
      if (d.id === id) {
        const speedDelta = x * 0.4;
        const altitudeDelta = y * 1.2;

        const nextSpeed = Math.round(Math.max(0, Math.min(25, d.speed + speedDelta)) * 10) / 10;
        const nextAltitude = Math.round(Math.max(0, Math.min(120, d.altitude + altitudeDelta)));

        return {
          ...d,
          speed: nextSpeed,
          altitude: nextAltitude
        };
      }
      return d;
    }));
  };

  const handleToggleSpray = (id: string) => {
    setSprayingDrones(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  useEffect(() => {
    const activeSprays = Object.keys(sprayingDrones).filter(id => sprayingDrones[id]);
    if (activeSprays.length === 0) return;

    const interval = setInterval(() => {
      setDrones(prevDrones => {
        return prevDrones.map(d => {
          if (sprayingDrones[d.id] && d.status === "active" && d.battery > 0 && (d.tank ?? 0) > 0) {
            const nextBattery = Math.max(0, d.battery - 1);
            const nextTank = Math.max(0, (d.tank ?? 100) - 2);
            const nextCoverage = Math.min(100, d.coverage + 1);
            
            return {
              ...d,
              battery: nextBattery,
              tank: nextTank,
              coverage: nextCoverage,
              status: nextBattery === 0 ? "maintenance" : d.status,
              mission: (nextBattery === 0 || nextTank === 0) ? "Standby" : d.mission
            };
          }
          return d;
        });
      });

      setDrones(currentDrones => {
        const stopList: string[] = [];
        currentDrones.forEach(d => {
          if (sprayingDrones[d.id] && (d.battery === 0 || (d.tank ?? 0) === 0 || d.status !== "active")) {
            stopList.push(d.id);
          }
        });
        if (stopList.length > 0) {
          setSprayingDrones(prev => {
            const next = { ...prev };
            stopList.forEach(id => {
              next[id] = false;
            });
            return next;
          });
        }
        return currentDrones;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sprayingDrones]);

  // General physics and status simulation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setDrones(prevDrones => {
        return prevDrones.map(d => {
          // 1. Returning status simulation
          if (d.status === "returning") {
            const nextAltitude = Math.max(0, d.altitude - 4);
            const nextSpeed = nextAltitude === 0 ? 0 : Math.max(2, d.speed - 1);
            const isFinished = nextAltitude === 0;
            return {
              ...d,
              altitude: nextAltitude,
              speed: nextSpeed,
              status: isFinished ? "charging" : "returning",
              mission: isFinished ? "Standby" : "Returning",
              field: isFinished ? "Base Station" : d.field
            };
          }
          // 2. Charging status simulation
          if (d.status === "charging") {
            const nextBattery = Math.min(100, d.battery + 4);
            const nextTank = Math.min(100, (d.tank ?? 0) + 10);
            return {
              ...d,
              battery: nextBattery,
              tank: nextTank,
              mission: nextBattery === 100 ? "Standby" : "Charging"
            };
          }
          // 3. Slow battery consumption for active flying drones
          if (d.status === "active" && !sprayingDrones[d.id]) {
            const nextBattery = Math.max(0, d.battery - 0.1);
            const isDead = nextBattery === 0;
            return {
              ...d,
              battery: Math.round(nextBattery * 10) / 10,
              status: isDead ? "maintenance" : d.status,
              mission: isDead ? "Maintenance" : d.mission
            };
          }
          return d;
        });
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [sprayingDrones]);

  const activeDrones = drones.filter(d => d.status === "active").length;
  const avgBattery = Math.round(drones.reduce((s, d) => s + d.battery, 0) / drones.length);
  const selectedDroneData = drones.find(d => d.id === selectedDrone);

  if (activeManualControlDroneId) {
    const drone = drones.find(d => d.id === activeManualControlDroneId);
    if (drone) {
      return (
        <ManualControlCockpit
          drone={drone}
          isSpraying={!!sprayingDrones[drone.id]}
          onToggleSpray={() => handleToggleSpray(drone.id)}
          onJoystickChange={(joyType, x, y) => handleDoubleJoystickChange(drone.id, joyType, x, y)}
          onRecall={() => {
            handleRecallDrone(drone.id);
            setActiveManualControlDroneId(null);
          }}
          onExit={() => {
            setControlModes(prev => ({ ...prev, [drone.id]: "auto" }));
            setDrones(prev => prev.map(d => {
              if (d.id === drone.id) {
                return { ...d, mission: d.tank && d.tank > 0 ? "Crop Scanning" : "Standby" };
              }
              return d;
            }));
            setActiveManualControlDroneId(null);
          }}
        />
      );
    }
  }

  return (
    <div
      className="h-screen w-screen flex overflow-hidden bg-background text-foreground"
      style={{ fontFamily: "'Outfit', sans-serif" }}
    >
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r border-border bg-sidebar">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <Navigation size={16} className="text-primary-foreground" />
            </div>
            <div>
              <div className="font-['Barlow_Condensed'] font-bold text-base text-foreground tracking-wide leading-none">AGRIDRONE</div>
              <div className="font-['DM_Mono'] text-[10px] text-muted-foreground leading-none mt-0.5">CONTROL CENTER</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-all ${
                activeTab === id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <Icon size={15} />
              <span className="font-['Barlow_Condensed'] font-semibold tracking-wide">{label}</span>
              {activeTab === id && <ChevronRight size={12} className="ml-auto" />}
            </button>
          ))}
        </nav>

        {/* Weather strip */}
        <div className="px-4 py-4 border-t border-border space-y-2">
          <div className="font-['DM_Mono'] text-xs text-muted-foreground uppercase tracking-widest mb-2">Field Weather</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: Thermometer, val: "24°C", label: "Temp" },
              { icon: Wind, val: "11 km/h", label: "Wind" },
              { icon: Droplets, val: "61%", label: "Humidity" },
              { icon: Eye, val: "8.2 km", label: "Visibility" },
            ].map(({ icon: Icon, val, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Icon size={11} className="text-muted-foreground flex-shrink-0" />
                <div>
                  <div className="font-['DM_Mono'] text-[10px] text-foreground">{val}</div>
                  <div className="font-['DM_Mono'] text-[9px] text-muted-foreground">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="mx-3 mb-3 flex items-center gap-2 px-3 py-2 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors text-sm">
          <Settings size={14} />
          <span className="font-['Barlow_Condensed'] font-semibold tracking-wide">Cài Đặt Hệ Thống</span>
        </button>
      </aside>

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="flex-shrink-0 h-14 border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-['Barlow_Condensed'] text-lg font-bold text-foreground tracking-wide leading-none capitalize">
                {activeTab === "overview" ? "Tổng Quan Nhiệm Vụ" : activeTab === "fleet" ? "Đội Ngũ UAV" : activeTab === "missions" ? "Nhiệm Vụ Bay" : activeTab === "analytics" ? "Phân Tích Dữ Liệu" : "Bản Đồ Ruộng"}
              </h1>
              <div className="font-['DM_Mono'] text-xs text-muted-foreground">
                Nông trường Điện Biên - Lâm Đồng · 302 ha · <span className="text-primary">{activeDrones} UAV hoạt động</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded border border-border">
              <Search size={13} className="text-muted-foreground" />
              <input
                placeholder="Tìm kiếm UAV..."
                className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-36 font-['Outfit']"
              />
            </div>
            <button
              onClick={() => setTheme(prev => prev === "cream" ? "dark" : "cream")}
              className="w-9 h-9 flex items-center justify-center rounded border border-border bg-secondary hover:border-primary/40 transition-colors"
              title={theme === "cream" ? "Chuyển sang Chế độ Tối" : "Chuyển sang Chế độ Kem"}
            >
              {theme === "cream" ? (
                <Moon size={15} className="text-muted-foreground" />
              ) : (
                <Sun size={15} className="text-muted-foreground" />
              )}
            </button>
            <button className="relative w-9 h-9 flex items-center justify-center rounded border border-border bg-secondary hover:border-primary/40 transition-colors">
              <Bell size={15} className="text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/25 rounded">
              <Radio size={12} className="text-primary animate-pulse" />
              <span className="font-['DM_Mono'] text-xs text-primary">LIVE</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-hidden flex flex-col">
          {activeTab === "overview" && (
            <div className="flex-1 overflow-auto p-5 space-y-4">

              {/* KPI Strip */}
              <div className="grid grid-cols-4 gap-3">
                <KpiCard label="UAV Đang Hoạt Động" value={`${activeDrones}/6`} sub="3 nhiệm vụ được giao" icon={Navigation} accent />
                <KpiCard label="Diện Tích Đã Phủ" value="89%" sub="267 trên 302 ha hoàn thành" icon={Layers} />
                <KpiCard label="Dung Lượng Pin TB" value={`${avgBattery}%`} sub="2 UAV dưới 35% pin" icon={Battery} />
                <KpiCard label="Cảnh Báo Hệ Thống" value="2" sub="1 khẩn cấp, 1 thông tin" icon={AlertTriangle} />
              </div>

              {/* Mid row: NDVI Map + Drone Panel */}
              <div className="grid gap-3" style={{ gridTemplateColumns: "1fr 340px" }}>

                {/* NDVI Field Map */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <div>
                      <div className="font-['Barlow_Condensed'] font-bold text-base text-foreground tracking-wide">BẢN ĐỒ CHỈ SỐ NDVI</div>
                      <div className="font-['DM_Mono'] text-xs text-muted-foreground">Chỉ số thực vật NDVI · Tổng hợp thời gian thực</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary border border-border rounded font-['DM_Mono'] text-xs text-muted-foreground hover:text-foreground transition-colors">
                        <RefreshCw size={11} /> Làm mới
                      </button>
                    </div>
                  </div>

                  <div className="p-4">
                    {/* Grid map */}
                    <div
                      className="w-full rounded overflow-hidden"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(10, 1fr)",
                        gap: "2px",
                        background: "#0e1a0e",
                        padding: "4px",
                        aspectRatio: "10/8",
                      }}
                    >
                      {ndviGrid.map((val, i) => (
                        <div
                          key={i}
                          onMouseEnter={() => setHoveredCell(i)}
                          onMouseLeave={() => setHoveredCell(null)}
                          title={`NDVI: ${val.toFixed(2)}`}
                          className="rounded-sm transition-all duration-150 cursor-crosshair"
                          style={{
                            background: ndviColor(val),
                            opacity: hoveredCell === i ? 1 : 0.85,
                            transform: hoveredCell === i ? "scale(1.1)" : "scale(1)",
                          }}
                        />
                      ))}
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-4 mt-3">
                      <span className="font-['DM_Mono'] text-xs text-muted-foreground">NDVI:</span>
                      {[
                        { color: "#4ade80", label: "Rất tốt ≥0.75" },
                        { color: "#86efac", label: "Tốt ≥0.65" },
                        { color: "#fbbf24", label: "Trung bình ≥0.55" },
                        { color: "#fb923c", label: "Yếu/Sâu bệnh ≥0.45" },
                        { color: "#f87171", label: "Kém <0.45" },
                      ].map(({ color, label }) => (
                        <div key={label} className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: color }} />
                          <span className="font-['DM_Mono'] text-[10px] text-muted-foreground">{label}</span>
                        </div>
                      ))}
                    </div>

                    {/* Drone position indicators */}
                    <div className="mt-3 flex items-center gap-3 flex-wrap">
                      <span className="font-['DM_Mono'] text-xs text-muted-foreground">Vị trí hoạt động:</span>
                      {drones.filter(d => d.status === "active").map(d => (
                        <div key={d.id} className="flex items-center gap-1.5 px-2 py-0.5 bg-[rgba(123,252,69,0.08)] border border-[rgba(123,252,69,0.15)] rounded">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                          <span className="font-['DM_Mono'] text-[10px] text-primary">{d.id}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Drone Fleet Panel */}
                <div className="bg-card border border-border rounded-lg overflow-hidden flex flex-col">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
                    <div className="font-['Barlow_Condensed'] font-bold text-base text-foreground tracking-wide">TRẠNG THÁI ĐỘI UAV</div>
                    <button className="flex items-center gap-1 text-primary font-['DM_Mono'] text-xs hover:opacity-80 transition-opacity">
                      <Plus size={11} /> Thêm UAV
                    </button>
                  </div>

                  <div className="flex-1 overflow-auto">
                    {drones.map(d => (
                      <DroneRow
                        key={d.id}
                        drone={d}
                        selected={selectedDrone === d.id}
                        onClick={() => setSelectedDrone(selectedDrone === d.id ? null : d.id)}
                      />
                    ))}
                  </div>

                  {selectedDroneData && (
                    <div className="border-t border-border bg-secondary flex-shrink-0">
                      <DroneDetail
                        drone={selectedDroneData}
                        controlMode={controlModes[selectedDroneData.id]}
                        onModeChange={(m) => setMode(selectedDroneData.id, m)}
                        isSpraying={!!sprayingDrones[selectedDroneData.id]}
                        onToggleSpray={handleToggleSpray}
                        onJoystickChange={handleJoystickChange}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom row: Coverage chart + NDVI zones + Alerts */}
              <div className="grid grid-cols-3 gap-3">

                {/* Coverage Timeline */}
                <div className="col-span-1 bg-card border border-border rounded-lg p-4">
                  <div className="font-['Barlow_Condensed'] font-bold text-sm text-foreground tracking-wide mb-1">COVERAGE PROGRESS</div>
                  <div className="font-['DM_Mono'] text-xs text-muted-foreground mb-3">Daily field coverage %</div>
                  <ResponsiveContainer width="100%" height={140}>
                    <AreaChart data={coverageData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                      <defs>
                        <linearGradient id="covGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="time" tick={{ fill: "var(--muted-foreground)", fontSize: 9, fontFamily: "DM Mono" }} />
                      <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 9, fontFamily: "DM Mono" }} unit="%" />
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 11, fontFamily: "DM Mono" }}
                        labelStyle={{ color: "var(--foreground)" }}
                        itemStyle={{ color: "var(--primary)" }}
                      />
                      <Area type="monotone" dataKey="coverage" stroke="var(--primary)" strokeWidth={2} fill="url(#covGrad)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* NDVI by Zone */}
                <div className="col-span-1 bg-card border border-border rounded-lg p-4">
                  <div className="font-['Barlow_Condensed'] font-bold text-sm text-foreground tracking-wide mb-1">NDVI BY ZONE</div>
                  <div className="font-['DM_Mono'] text-xs text-muted-foreground mb-3">Vegetation index per field sector</div>
                  <ResponsiveContainer width="100%" height={140}>
                    <BarChart data={ndviZones} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="zone" tick={{ fill: "var(--muted-foreground)", fontSize: 9, fontFamily: "DM Mono" }} />
                      <YAxis domain={[0, 1]} tick={{ fill: "var(--muted-foreground)", fontSize: 9, fontFamily: "DM Mono" }} />
                      <Tooltip
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 11, fontFamily: "DM Mono" }}
                        labelStyle={{ color: "var(--foreground)" }}
                        itemStyle={{ color: "var(--primary)" }}
                      />
                      <Bar dataKey="ndvi" fill="var(--primary)" radius={[2, 2, 0, 0]} opacity={0.85} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Alerts */}
                <div className="col-span-1 bg-card border border-border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <div className="font-['Barlow_Condensed'] font-bold text-sm text-foreground tracking-wide">SYSTEM ALERTS</div>
                    <span className="font-['DM_Mono'] text-xs text-muted-foreground">{alertsState.length} events</span>
                  </div>
                  <div className="divide-y divide-border">
                    {alertsState.map(a => (
                      <div key={a.id} className="px-4 py-2.5 flex items-start gap-2.5 hover:bg-secondary transition-colors">
                        <div className="flex-shrink-0 mt-0.5">
                          {a.type === "warning" && <AlertTriangle size={13} className="text-[#fbbf24]" />}
                          {a.type === "success" && <CheckCircle size={13} className="text-primary" />}
                          {a.type === "info" && <TrendingUp size={13} className="text-[#38bdf8]" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-['DM_Mono'] text-[10px] text-primary mb-0.5">{a.drone}</div>
                          <div className="text-xs text-foreground leading-snug">{a.message}</div>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-1">
                          <Clock size={10} className="text-muted-foreground" />
                          <span className="font-['DM_Mono'] text-[10px] text-muted-foreground">{a.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "fleet" && (
            <div className="flex h-full overflow-hidden">
              {/* Fleet grid */}
              <div className="flex-1 overflow-auto p-5 min-w-0">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground tracking-wide">ĐỘI NGŨ UAV</h2>
                    <p className="font-['DM_Mono'] text-xs text-muted-foreground">{drones.length} thiết bị đã đăng ký · {drones.filter(d => d.status === "active" && d.mission !== "Đang chờ lệnh (Sạc pin)").length} nhiệm vụ đang bay</p>
                  </div>
                  <button
                    onClick={openRegisterModal}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-['Barlow_Condensed'] font-semibold tracking-wide hover:opacity-90 transition-opacity"
                  >
                    <Plus size={14} /> Đăng Ký UAV
                  </button>
                </div>
                <div className={`grid gap-3 ${settingsDrone ? "grid-cols-2" : "grid-cols-3"}`}>
                  {drones.map(d => {
                    const isSelected = settingsDrone === d.id;
                    return (
                      <button
                        key={d.id}
                        onClick={() => setSettingsDrone(isSelected ? null : d.id)}
                        className={`text-left bg-card border rounded-lg overflow-hidden transition-all duration-200 hover:border-[rgba(123,252,69,0.35)] ${
                          isSelected
                            ? "border-[#7bfc45] shadow-[0_0_0_1px_rgba(123,252,69,0.2)]"
                            : "border-border"
                        }`}
                      >
                        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${statusDot(d.status)}`} />
                            <span className="font-['Barlow_Condensed'] font-bold text-foreground tracking-wide">{d.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-['DM_Mono'] text-xs text-muted-foreground">{d.id}</span>
                            {/* Mode badge */}
                            <span className={`font-['DM_Mono'] text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider ${
                              controlModes[d.id] === "manual"
                                ? "bg-[rgba(251,191,36,0.12)] text-[#fbbf24]"
                                : "bg-[rgba(123,252,69,0.1)] text-primary"
                            }`}>
                              {controlModes[d.id] === "manual" ? "Bằng tay" : "Tự động"}
                            </span>
                          </div>
                        </div>
                        <div className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className={`font-['DM_Mono'] text-xs capitalize ${statusColor(d.status)}`}>{d.status}</span>
                            <span className="font-['DM_Mono'] text-xs text-muted-foreground">{d.mission}</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="bg-secondary rounded p-2 flex flex-col justify-between">
                              <div>
                                <div className="font-['DM_Mono'] text-[9px] text-muted-foreground leading-tight">Phần trăm Pin</div>
                                <div className="font-['Barlow_Condensed'] text-base font-bold mt-0.5" style={{ color: batteryColor(d.battery) }}>{d.battery}%</div>
                              </div>
                              <div className="w-full bg-muted rounded-full h-1 mt-1.5">
                                <div className="h-1 rounded-full transition-all" style={{ width: `${d.battery}%`, background: batteryColor(d.battery) }} />
                              </div>
                            </div>
                            <div className="bg-secondary rounded p-2 flex flex-col justify-between">
                              <div>
                                <div className="font-['DM_Mono'] text-[9px] text-muted-foreground leading-tight">Lượng thuốc</div>
                                <div className="font-['Barlow_Condensed'] text-base font-bold text-sky-400 mt-0.5">{d.tank !== undefined ? `${d.tank}%` : "—"}</div>
                              </div>
                              {d.tank !== undefined && (
                                <div className="w-full bg-muted rounded-full h-1 mt-1.5">
                                  <div className="h-1 rounded-full transition-all bg-sky-400" style={{ width: `${d.tank}%` }} />
                                </div>
                              )}
                            </div>
                            <div className="bg-secondary rounded p-2 flex flex-col justify-between">
                              <div>
                                <div className="font-['DM_Mono'] text-[9px] text-muted-foreground leading-tight">Diện tích phủ</div>
                                <div className="font-['Barlow_Condensed'] text-base font-bold text-foreground mt-0.5">{d.coverage ? `${d.coverage}%` : "—"}</div>
                              </div>
                            </div>
                          </div>
                          <div className="font-['DM_Mono'] text-xs text-muted-foreground">{d.field}</div>
                        </div>
                        {isSelected && (
                          <div className="px-4 py-2 bg-[rgba(123,252,69,0.06)] border-t border-[rgba(123,252,69,0.15)]">
                            <span className="font-['DM_Mono'] text-[10px] text-primary">Cấu hình hệ thống UAV đang mở ↗</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Settings panel — slide in from right */}
              <div
                className="flex-shrink-0 overflow-hidden transition-all duration-300"
                style={{ width: settingsDrone ? 360 : 0 }}
              >
                {settingsDrone && (() => {
                  const d = drones.find(x => x.id === settingsDrone);
                  if (!d) return null;
                  return (
                    <DroneSettingsPanel
                      drone={d}
                      controlMode={controlModes[d.id]}
                      onModeChange={(m) => setMode(d.id, m)}
                      onClose={() => setSettingsDrone(null)}
                      isSpraying={!!sprayingDrones[d.id]}
                      onToggleSpray={handleToggleSpray}
                      onJoystickChange={handleJoystickChange}
                      onTakeoffRequest={(id) => setTakeoffDroneId(id)}
                    />
                  );
                })()}
              </div>
            </div>
          )}

          {activeTab === "missions" && (
            <div className="flex-1 overflow-auto p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground tracking-wide">NHIỆM VỤ ĐANG HOẠT ĐỘNG</h2>
                  <p className="font-['DM_Mono'] text-xs text-muted-foreground">Hôm nay · 07/07/2026</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-['Barlow_Condensed'] font-semibold tracking-wide hover:opacity-90 transition-opacity">
                  <Plus size={14} /> Lập Kế Hoạch Bay
                </button>
              </div>
              <div className="space-y-2">
                {[
                  { id: "M-2024", name: "Khảo sát sức khỏe cây trồng — Cánh đồng Bắc A (Lâm Đồng)", drone: "AGD-01", progress: 34, eta: "16:20", type: "Quét NDVI", priority: "high" },
                  { id: "M-2025", name: "Phun thuốc BVTV — Cánh đồng Nam B (Điện Biên)", drone: "AGD-02", progress: 21, eta: "17:45", type: "Phun thuốc", priority: "critical" },
                  { id: "M-2026", name: "Khảo sát toàn bộ NDVI — Đồi Chè Đông (Lâm Đồng)", drone: "AGD-04", progress: 67, eta: "15:30", type: "Quét NDVI", priority: "normal" },
                  { id: "M-2023", name: "Kiểm tra hệ thống tưới — Ruộng Bậc Thang Tây (Điện Biên)", drone: "AGD-06", progress: 89, eta: "14:55", type: "Kiểm tra", priority: "normal" },
                  { id: "M-2022", name: "Khảo sát gieo hạt — Phân khu phía Nam", drone: "—", progress: 0, eta: "Ngày mai", type: "Bản đồ", priority: "planned" },
                ].map(m => (
                  <div key={m.id} className="bg-card border border-border rounded-lg px-5 py-4 flex items-center gap-4 hover:border-[rgba(123,252,69,0.2)] transition-colors">
                    <div className="w-12 text-center">
                      <div className="font-['DM_Mono'] text-[10px] text-muted-foreground">{m.id}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-['Barlow_Condensed'] font-semibold text-foreground tracking-wide">{m.name}</div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="font-['DM_Mono'] text-xs text-muted-foreground">{m.type}</span>
                        <span className="font-['DM_Mono'] text-xs text-primary">{m.drone}</span>
                      </div>
                    </div>
                    <div className="w-32">
                      <div className="flex justify-between mb-1">
                        <span className="font-['DM_Mono'] text-xs text-muted-foreground">Progress</span>
                        <span className="font-['DM_Mono'] text-xs text-foreground">{m.progress}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full"
                          style={{ width: `${m.progress}%`, background: m.progress > 0 ? "#7bfc45" : "transparent" }}
                        />
                      </div>
                    </div>
                    <div className="w-20 text-right">
                      <div className="font-['DM_Mono'] text-xs text-muted-foreground">ETA</div>
                      <div className="font-['DM_Mono'] text-sm text-foreground">{m.eta}</div>
                    </div>
                    <div className={`px-2 py-0.5 rounded font-['DM_Mono'] text-[10px] uppercase tracking-wider ${
                      m.priority === "critical" ? "bg-[rgba(239,68,68,0.12)] text-[#f87171]" :
                      m.priority === "high" ? "bg-[rgba(245,158,11,0.12)] text-[#fbbf24]" :
                      m.priority === "planned" ? "bg-secondary text-muted-foreground" :
                      "bg-[rgba(123,252,69,0.1)] text-primary"
                    }`}>{m.priority}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="flex-1 overflow-auto p-5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground tracking-wide uppercase">PHÂN TÍCH HIỆU SUẤT ĐỘI BAY</h2>
                  <p className="font-['DM_Mono'] text-xs text-muted-foreground">Báo cáo hiệu suất vận hành, phun thuốc bảo vệ thực vật & sức khỏe cây trồng</p>
                </div>
                <button
                  onClick={() => alert("Hệ thống đang chuẩn bị dữ liệu và xuất báo cáo PDF cho phân khu...")}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-['Barlow_Condensed'] font-semibold tracking-wide hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Xuất Báo Cáo (PDF)
                </button>
              </div>

              {/* Header metrics */}
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-wider">Tổng Lượng Thuốc Đã Phun</div>
                  <div className="font-['Barlow_Condensed'] text-2xl font-bold text-primary mt-1">1,245 L</div>
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground mt-1">~4.1 L/ha trung bình</div>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-wider">Tổng Giờ Bay Tích Lũy</div>
                  <div className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground mt-1">148.5 giờ</div>
                  <div className="font-['DM_Mono'] text-[10px] text-[#7bfc45] mt-1">Hoàn thành 98% kế hoạch</div>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-wider">Hiệu Suất Sử Dụng Pin</div>
                  <div className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground mt-1">94.2%</div>
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground mt-1">124 chu kỳ sạc trung bình</div>
                </div>
                <div className="bg-card border border-border rounded-lg p-4">
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-wider">Tốc Độ Phun Trung Bình</div>
                  <div className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground mt-1">1.8 L/phút</div>
                  <div className="font-['DM_Mono'] text-[10px] text-muted-foreground mt-1">Độ lệch tiêu chuẩn ±0.15</div>
                </div>
              </div>

              {/* Charts grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Area Chart: Coverage over time */}
                <div className="bg-card border border-border rounded-lg p-4 space-y-3">
                  <div>
                    <h3 className="font-['Barlow_Condensed'] text-base font-bold text-foreground tracking-wide uppercase">TIẾN ĐỘ PHỦ DIỆN TÍCH (06:00 - NAY)</h3>
                    <p className="font-['DM_Mono'] text-[10px] text-muted-foreground">Diện tích phủ lũy kế (ha) & số lượng UAV vận hành</p>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={coverageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="coverageGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="time" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} />
                        <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "4px" }}
                          labelStyle={{ color: "var(--primary)", fontFamily: "DM Mono", fontSize: "10px" }}
                          itemStyle={{ color: "var(--foreground)", fontFamily: "DM Mono", fontSize: "10px" }}
                        />
                        <Area type="monotone" dataKey="coverage" stroke="var(--primary)" fillOpacity={1} fill="url(#coverageGradient)" name="Diện tích phủ (%)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Bar Chart: NDVI comparison */}
                <div className="bg-card border border-border rounded-lg p-4 space-y-3">
                  <div>
                    <h3 className="font-['Barlow_Condensed'] text-base font-bold text-foreground tracking-wide uppercase">CHỈ SỐ SỨC KHỎE NDVI THEO PHÂN KHU</h3>
                    <p className="font-['DM_Mono'] text-[10px] text-muted-foreground">Chỉ số NDVI trung bình hiện tại của các phân khu nông nghiệp</p>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ndviZones} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="zone" stroke="var(--muted-foreground)" fontSize={9} tickLine={false} tickFormatter={(v) => v.split(" ")[0]} />
                        <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} domain={[0, 1]} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: "4px" }}
                          labelStyle={{ color: "var(--primary)", fontFamily: "DM Mono", fontSize: "10px" }}
                          itemStyle={{ color: "var(--foreground)", fontFamily: "DM Mono", fontSize: "10px" }}
                        />
                        <Bar dataKey="ndvi" fill="var(--primary)" radius={[4, 4, 0, 0]} name="Chỉ số NDVI">
                          {ndviZones.map((entry, index) => {
                            let color = "#fb923c"; // stress
                            if (entry.ndvi >= 0.75) color = "#4ade80"; // excellent
                            else if (entry.ndvi >= 0.65) color = "#86efac"; // good
                            else if (entry.ndvi >= 0.55) color = "#fbbf24"; // fair
                            else if (entry.ndvi < 0.45) color = "#f87171"; // poor
                            return <cell key={`cell-${index}`} fill={color} />;
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "fields" && (
            <div className="flex-1 overflow-auto p-5 space-y-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-['Barlow_Condensed'] text-2xl font-bold text-foreground tracking-wide uppercase">DANH SÁCH PHÂN KHU CANH TÁC</h2>
                  <p className="font-['DM_Mono'] text-xs text-muted-foreground">Tổng diện tích: 302 ha · 6 phân khu quản lý · 2 tỉnh thành chính</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded font-['Barlow_Condensed'] font-semibold tracking-wide hover:opacity-90 transition-opacity">
                  <Plus size={14} /> Thêm Phân Khu
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {fieldsData.map(f => {
                  let ndviColorClass = "text-amber-400 bg-amber-500/10";
                  if (f.ndvi >= 0.75) ndviColorClass = "text-green-400 bg-green-500/10";
                  else if (f.ndvi >= 0.65) ndviColorClass = "text-emerald-300 bg-emerald-400/10";
                  else if (f.ndvi < 0.45) ndviColorClass = "text-red-400 bg-red-500/10";

                  let statusBorderClass = "border-border";
                  if (f.status === "Cần phun thuốc") statusBorderClass = "border-amber-500/30 hover:border-amber-500/60";

                  return (
                    <div key={f.id} className={`bg-card border rounded-lg p-4 flex flex-col justify-between space-y-4 hover:border-primary/25 transition-all duration-200 ${statusBorderClass}`}>
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-['DM_Mono'] text-[9px] text-muted-foreground uppercase tracking-widest bg-secondary px-1.5 py-0.5 rounded">{f.id}</span>
                            <h3 className="font-['Barlow_Condensed'] text-lg font-bold text-foreground mt-1.5 tracking-wide">{f.name}</h3>
                          </div>
                          <span className={`font-['DM_Mono'] text-[9px] px-2 py-0.5 rounded-full uppercase font-bold ${ndviColorClass}`}>
                            NDVI {f.ndvi.toFixed(2)}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs font-['Outfit']">
                          <div className="flex justify-between text-muted-foreground">
                            <span>Địa bàn:</span>
                            <span className="text-foreground font-semibold">{f.location}</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Cây trồng:</span>
                            <span className="text-foreground">{f.crop}</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Diện tích:</span>
                            <span className="text-primary font-bold">{f.area}</span>
                          </div>
                          <div className="flex justify-between text-muted-foreground">
                            <span>Trạng thái:</span>
                            <span className={f.status === "Cần phun thuốc" ? "text-amber-400 font-bold" : "text-foreground"}>{f.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-border/60 space-y-2 text-[10px] font-['DM_Mono'] text-muted-foreground">
                        <div className="flex justify-between">
                          <span>Phun cuối: {f.lastService}</span>
                          <span>UAV: <span className="text-primary font-bold">{f.uav}</span></span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <button
                            onClick={() => alert(`Đã lập kế hoạch phun thuốc cho ${f.name} (${f.crop})`)}
                            className="w-full py-2 bg-secondary hover:bg-secondary/80 border border-border hover:border-primary/30 rounded text-center text-foreground font-['Barlow_Condensed'] font-semibold tracking-wide text-xs transition-colors cursor-pointer"
                          >
                            Lập Lịch Phun
                          </button>
                          <button
                            onClick={() => alert(`Bắt đầu lệnh quét bản đồ chỉ số NDVI khẩn cấp cho phân khu ${f.name}`)}
                            className="w-full py-2 bg-[rgba(123,252,69,0.06)] hover:bg-[rgba(123,252,69,0.12)] border border-[rgba(123,252,69,0.2)] rounded text-center text-primary font-['Barlow_Condensed'] font-semibold tracking-wide text-xs transition-colors cursor-pointer"
                          >
                            Quét NDVI
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── Register Drone Modal ────────────────────────────────────────────────── */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-card border border-border p-6 rounded-lg w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-['Barlow_Condensed'] text-xl font-bold text-foreground">ĐĂNG KÝ UAV MỚI</h3>
              <button
                onClick={() => {
                  setIsRegisterOpen(false);
                  setNewDroneError("");
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">Tên Thiết Bị UAV</label>
                <input
                  type="text"
                  required
                  placeholder="ví dụ: Đại Bàng 1"
                  value={newDroneName}
                  onChange={(e) => setNewDroneName(e.target.value)}
                  className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">Mã Thiết Bị (ID)</label>
                  <input
                    type="text"
                    required
                    placeholder="ví dụ: AGD-07"
                    value={newDroneId}
                    onChange={(e) => setNewDroneId(e.target.value)}
                    className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">Trạng Thái Ban Đầu</label>
                  <select
                    value={newDroneStatus}
                    onChange={(e) => setNewDroneStatus(e.target.value)}
                    className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                  >
                    <option value="active">Đang hoạt động</option>
                    <option value="charging">Đang sạc pin</option>
                    <option value="maintenance">Bảo dưỡng</option>
                    <option value="returning">Đang bay về</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">Cánh đồng / Phân khu</label>
                  <select
                    value={newDroneField}
                    onChange={(e) => setNewDroneField(e.target.value)}
                    className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                  >
                    <option value="Phân khu Bắc A (Điện Biên)">Phân khu Bắc A (Điện Biên)</option>
                    <option value="Phân khu Nam B (Điện Biên)">Phân khu Nam B (Điện Biên)</option>
                    <option value="Đồi Chè Phía Đông (Lâm Đồng)">Đồi Chè Phía Đông (Lâm Đồng)</option>
                    <option value="Ruộng Bậc Thang Tây (Lâm Đồng)">Ruộng Bậc Thang Tây (Lâm Đồng)</option>
                    <option value="Trạm Sạc Chính">Trạm Sạc Chính</option>
                    <option value="Xưởng Bảo Trì">Xưởng Bảo Trì</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="font-['DM_Mono'] text-[10px] text-muted-foreground uppercase tracking-widest">Nhiệm Vụ Chỉ Định</label>
                  <select
                    value={newDroneMission}
                    onChange={(e) => setNewDroneMission(e.target.value)}
                    className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
                  >
                    <option value="Quét bản đồ mùa vụ">Quét bản đồ mùa vụ</option>
                    <option value="Phun thuốc BVTV">Phun thuốc BVTV</option>
                    <option value="Khảo sát chỉ số NDVI">Khảo sát chỉ số NDVI</option>
                    <option value="Đang chờ lệnh (Sạc pin)">Đang chờ lệnh (Sạc pin)</option>
                    <option value="Bảo dưỡng định kỳ">Bảo dưỡng định kỳ</option>
                    <option value="Đang bay trở về">Đang bay trở về</option>
                  </select>
                </div>
              </div>

              {newDroneError && (
                <div className="text-red-400 text-xs font-['DM_Mono']">{newDroneError}</div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterOpen(false);
                    setNewDroneError("");
                  }}
                  className="flex-1 px-4 py-2 border border-border rounded text-sm font-['Barlow_Condensed'] font-semibold tracking-wide hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                >
                  HỦY BỎ
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-['Barlow_Condensed'] font-semibold tracking-wide hover:opacity-90 transition-opacity"
                >
                  ĐĂNG KÝ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmManualDroneId && (() => {
        const drone = drones.find(d => d.id === confirmManualDroneId);
        if (!drone) return null;
        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="bg-card border border-[#fbbf24] p-6 rounded-lg w-full max-w-md shadow-[0_0_25px_rgba(251,191,36,0.2)] space-y-4">
              <div className="flex items-center gap-3 text-[#fbbf24] border-b border-border pb-3">
                <AlertTriangle className="animate-pulse flex-shrink-0" size={20} />
                <h3 className="font-['Barlow_Condensed'] text-xl font-bold tracking-wide uppercase">Xác nhận chuyển chế độ</h3>
              </div>
              <div className="space-y-2 py-2">
                <p className="font-['Outfit'] text-sm text-foreground leading-relaxed">
                  Bạn có muốn chuyển drone <strong className="text-[#fbbf24]">{drone.name}</strong> ({drone.id}) qua chế độ điều khiển bằng tay?
                </p>
                <p className="font-['DM_Mono'] text-xs text-muted-foreground bg-secondary/50 p-2.5 rounded border border-border leading-relaxed font-sans">
                  Cảnh báo: Người vận hành cần phải trực tiếp giám sát hành trình bay của thiết bị ở chế độ này.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={cancelSwitchToManual}
                  className="flex-1 px-4 py-2 border border-border rounded text-sm font-['Barlow_Condensed'] font-semibold tracking-wide hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  HỦY BỎ
                </button>
                <button
                  type="button"
                  onClick={confirmSwitchToManual}
                  className="flex-1 px-4 py-2 bg-[#fbbf24] hover:bg-[#fbbf24]/90 text-[#1a0e00] rounded text-sm font-['Barlow_Condensed'] font-semibold tracking-wide shadow-[0_0_12px_rgba(251,191,36,0.3)] transition-all cursor-pointer font-bold"
                >
                  ĐỒNG Ý (MANUAL)
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {takeoffDroneId && (() => {
        const drone = drones.find(d => d.id === takeoffDroneId);
        if (!drone) return null;

        const steps = [
          { label: "Bước 1: Hòa tan dạng Bột (Powder Formulation)", desc: "Hòa tan hoàn toàn hóa chất dạng bột vào nước trước tiên để tránh lắng cặn." },
          { label: "Bước 2: Cho dạng Rắn/Hạt (Solid/Granule Formulation)", desc: "Khuấy đều cho tan hết các chế phẩm dạng rắn hoặc hạt." },
          { label: "Bước 3: Thêm dạng Sệt/Huyền phù (Suspension/Paste)", desc: "Đổ chế phẩm dạng sệt hoặc dạng huyền phù vào bình chứa." },
          { label: "Bước 4: Bổ sung dạng Lỏng (Liquid Solution)", desc: "Cho dung dịch dạng lỏng vào cuối cùng và định mức nước để hoàn tất hỗn hợp." }
        ];

        const isTakeoffEnabled = checkedSteps.every(Boolean);

        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="bg-card border border-border p-6 rounded-lg w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-primary" />
                  <h3 className="font-['Barlow_Condensed'] text-xl font-bold text-foreground">QUY TRÌNH PHA TRỘN HÓA CHẤT TUYẾN TÍNH</h3>
                </div>
                <button
                  onClick={() => setTakeoffDroneId(null)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-3 bg-accent/10 border border-accent/30 rounded text-accent text-xs font-sans leading-relaxed">
                <strong>QUY ĐỊNH AN TOÀN BAY:</strong> Để mở khóa nút <strong>Cất cánh</strong>, phi công bắt buộc phải xác nhận quy trình pha hóa chất theo đúng trình tự tuyến tính nghiêm ngặt. Hệ thống khóa cứng các bước tiếp theo cho đến khi bước trước đó được xác nhận.
              </div>

              <div className="space-y-4 py-2 relative">
                {steps.map((step, index) => {
                  const isEnabled = index === 0 || checkedSteps[index - 1];
                  const isChecked = checkedSteps[index];

                  return (
                    <div
                      key={index}
                      className={`flex gap-3 p-3 rounded border transition-all ${
                        isChecked
                          ? "bg-primary/5 border-primary/45"
                          : isEnabled
                          ? "bg-secondary/30 border-border"
                          : "bg-secondary/10 border-border/30 opacity-40 pointer-events-none"
                      }`}
                    >
                      <input
                        type="checkbox"
                        id={`step-${index}`}
                        checked={isChecked}
                        disabled={!isEnabled}
                        onChange={(e) => handleCheckStep(index, e.target.checked)}
                        className="w-5 h-5 mt-0.5 rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary"
                      />
                      <label htmlFor={`step-${index}`} className="flex-1 cursor-pointer select-none">
                        <div className={`font-['Barlow_Condensed'] text-sm font-bold tracking-wide ${isChecked ? "text-primary" : "text-foreground"}`}>
                          {step.label}
                        </div>
                        <div className="font-['Outfit'] text-xs text-muted-foreground mt-0.5 leading-relaxed">
                          {step.desc}
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTakeoffDroneId(null)}
                  className="flex-1 px-4 py-2.5 border border-border rounded text-sm font-['Barlow_Condensed'] font-semibold tracking-wide hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  HỦY BỎ
                </button>
                <button
                  type="button"
                  disabled={!isTakeoffEnabled}
                  onClick={confirmTakeoff}
                  className={`flex-1 px-4 py-2.5 rounded text-sm font-['Barlow_Condensed'] font-bold tracking-wide transition-all cursor-pointer ${
                    isTakeoffEnabled
                      ? "bg-primary text-primary-foreground shadow-[0_0_12px_rgba(21,128,61,0.3)] hover:opacity-90 font-bold"
                      : "bg-muted text-muted-foreground border border-border cursor-not-allowed opacity-50"
                  }`}
                >
                  XÁC NHẬN CẤT CÁNH
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
