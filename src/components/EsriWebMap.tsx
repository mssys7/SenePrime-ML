import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Compass } from 'lucide-react';
import { GpsProject } from './GpsTerrainMap';
import { CADASTRE_DATA } from '../data/cadastreData';

function generateParcelPolygon(centerLat: number, centerLng: number, sizeHectares = 80): Array<{ lat: number; lng: number }> {
  const sideMeters = Math.sqrt(sizeHectares * 10000);
  const dLat = sideMeters / 111000 / 2;
  const dLng = sideMeters / (111000 * Math.cos((centerLat * Math.PI) / 180)) / 2;
  return [
    { lat: centerLat - dLat * 0.85, lng: centerLng - dLng * 0.95 },
    { lat: centerLat + dLat * 0.95, lng: centerLng - dLng * 0.75 },
    { lat: centerLat + dLat * 1.05, lng: centerLng + dLng * 0.85 },
    { lat: centerLat - dLat * 0.75, lng: centerLng + dLng * 1.05 },
  ];
}

interface EsriWebMapProps {
  projects: GpsProject[];
  investedProjectIds: Set<string>;
  selectedProjectId: string | null;
  mapType: 'hybrid' | 'roadmap' | 'terrain';
  panTarget: { lat: number; lng: number } | null;
  targetZoom: number;
  onSelectProject: (project: GpsProject) => void;
  onResetMali: () => void;
  onZoomSelected: () => void;
}

const TILE_BASE_PX = 256;

function lngToNormX(lng: number): number {
  return (lng + 180) / 360;
}

function latToNormY(lat: number): number {
  const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const rad = (clamped * Math.PI) / 180;
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
}

function normYToLat(normY: number): number {
  const clamped = Math.max(0, Math.min(1, normY));
  return (Math.atan(Math.sinh(Math.PI * (1 - 2 * clamped))) * 180) / Math.PI;
}

function layersForType(mapType: 'hybrid' | 'roadmap' | 'terrain'): string[] {
  if (mapType === 'terrain') return ['topo'];
  if (mapType === 'roadmap') return ['street'];
  return ['imagery', 'trans', 'labels'];
}

function esriTileUrl(layer: string, z: number, x: number, y: number): string {
  switch (layer) {
    case 'trans':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/${z}/${y}/${x}`;
    case 'labels':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`;
    case 'topo':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${y}/${x}`;
    case 'street':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`;
    default:
      return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }
}

export const EsriWebMap: React.FC<EsriWebMapProps> = ({
  projects,
  investedProjectIds,
  selectedProjectId,
  mapType,
  panTarget,
  targetZoom,
  onSelectProject,
  onResetMali,
  onZoomSelected,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tileCacheRef = useRef<Map<string, HTMLImageElement | 'loading' | 'error'>>(new Map());
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });

  const [camera, setCamera] = useState<{ lat: number; lng: number; zoom: number }>({
    lat: 12.88,
    lng: -6.2,
    zoom: 6.3,
  });
  const [drawNonce, setDrawNonce] = useState(0);

  useEffect(() => {
    if (panTarget) {
      setCamera({
        lat: panTarget.lat,
        lng: panTarget.lng,
        zoom: Math.max(5.2, Math.min(16.5, targetZoom || 14.5)),
      });
    }
  }, [panTarget, targetZoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth || 600;
      const h = parent.clientHeight || 560;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      setDrawNonce((n) => n + 1);
    };

    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(parent);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Offline / Pre-load backdrop
    ctx.fillStyle = mapType === 'terrain' ? '#e7efe3' : mapType === 'roadmap' ? '#f1f5f9' : '#0a2e23';
    ctx.fillRect(0, 0, w, h);

    const tileZ = Math.max(5, Math.min(16, Math.floor(camera.zoom)));
    const fracScale = Math.pow(2, camera.zoom - tileZ);
    const tileDrawPx = TILE_BASE_PX * fracScale * 0.85;
    const tilesCount = 1 << tileZ;
    const cTx = lngToNormX(camera.lng) * tilesCount;
    const cTy = latToNormY(camera.lat) * tilesCount;

    const halfX = w / 2 / tileDrawPx;
    const halfY = h / 2 / tileDrawPx;
    const minTx = Math.max(0, Math.floor(cTx - halfX));
    const maxTx = Math.min(tilesCount - 1, Math.floor(cTx + halfX));
    const minTy = Math.max(0, Math.floor(cTy - halfY));
    const maxTy = Math.min(tilesCount - 1, Math.floor(cTy + halfY));

    const layers = layersForType(mapType);
    const cache = tileCacheRef.current;

    const getOrFetchTile = (layer: string, z: number, x: number, y: number): HTMLImageElement | null => {
      const key = `${layer}_${z}_${x}_${y}`;
      const existing = cache.get(key);
      if (existing && existing !== 'loading' && existing !== 'error') {
        return existing;
      }
      if (!existing) {
        cache.set(key, 'loading');
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          cache.set(key, img);
          setDrawNonce((n) => n + 1);
        };
        img.onerror = () => {
          cache.set(key, 'error');
        };
        img.src = esriTileUrl(layer, z, x, y);
      }
      return null;
    };

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        const left = w / 2 + (tx - cTx) * tileDrawPx;
        const top = h / 2 + (ty - cTy) * tileDrawPx;
        const x0 = Math.floor(left);
        const y0 = Math.floor(top);
        const x1 = Math.ceil(left + tileDrawPx);
        const y1 = Math.ceil(top + tileDrawPx);
        const dw = Math.max(1, x1 - x0);
        const dh = Math.max(1, y1 - y0);

        for (const layer of layers) {
          const img = getOrFetchTile(layer, tileZ, tx, ty);
          if (img) {
            ctx.drawImage(img, x0, y0, dw, dh);
          }
        }
      }
    }

    const toScreen = (lat: number, lng: number) => ({
      x: w / 2 + (lngToNormX(lng) * tilesCount - cTx) * tileDrawPx,
      y: h / 2 + (latToNormY(lat) * tilesCount - cTy) * tileDrawPx,
    });

    const scaleBoost = camera.zoom < 11.5 ? Math.pow(2, Math.min(5, 11.5 - camera.zoom)) : 1;

    projects.forEach((proj) => {
      const cadastre = CADASTRE_DATA[proj.id];
      const poly = cadastre?.coordinates || generateParcelPolygon(proj.gpsCoords.lat, proj.gpsCoords.lng);
      const isInv = investedProjectIds.has(proj.id);
      const isSel = proj.id === selectedProjectId;

      ctx.beginPath();
      poly.forEach((pt: { lat: number; lng: number }, idx: number) => {
        const dLat = (pt.lat - proj.gpsCoords.lat) * scaleBoost;
        const dLng = (pt.lng - proj.gpsCoords.lng) * scaleBoost;
        const s = toScreen(proj.gpsCoords.lat + dLat, proj.gpsCoords.lng + dLng);
        if (idx === 0) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      });
      ctx.closePath();
      ctx.fillStyle = isInv ? 'rgba(251, 191, 36, 0.28)' : 'rgba(16, 185, 129, 0.28)';
      ctx.fill();
      ctx.lineWidth = isSel ? 3 : 2;
      ctx.strokeStyle = isSel ? '#ffffff' : isInv ? '#fbbf24' : '#10b981';
      ctx.stroke();

      const center = toScreen(proj.gpsCoords.lat, proj.gpsCoords.lng);
      if (isSel) {
        ctx.beginPath();
        ctx.arc(center.x, center.y, 18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.32)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(center.x, center.y, isSel ? 10 : 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(center.x, center.y, isSel ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = isInv ? '#f59e0b' : '#059669';
      ctx.fill();

      const shortLabel = proj.region.replace(/^Région de\s+/i, '').split(',')[0];
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = mapType === 'hybrid' ? 'rgba(2, 6, 23, 0.88)' : 'rgba(255, 255, 255, 0.9)';
      ctx.strokeText(shortLabel, center.x + 13, center.y + 4);
      ctx.fillStyle = mapType === 'hybrid' ? '#ffffff' : '#0f172a';
      ctx.fillText(shortLabel, center.x + 13, center.y + 4);
    });
  }, [camera, projects, investedProjectIds, selectedProjectId, mapType, drawNonce]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;

    const worldPx = Math.pow(2, camera.zoom) * TILE_BASE_PX * 0.85;
    const nextNormX = lngToNormX(camera.lng) - dx / worldPx;
    const nextNormY = latToNormY(camera.lat) - dy / worldPx;
    setCamera((prev) => ({
      ...prev,
      lng: Math.max(-16, Math.min(4, nextNormX * 360 - 180)),
      lat: Math.max(5.5, Math.min(22, normYToLat(nextNormY))),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const tapX = e.clientX - rect.left;
    const tapY = e.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    const tileZ = Math.max(5, Math.min(16, Math.floor(camera.zoom)));
    const fracScale = Math.pow(2, camera.zoom - tileZ);
    const tileDrawPx = TILE_BASE_PX * fracScale * 0.85;
    const tilesCount = 1 << tileZ;
    const cTx = lngToNormX(camera.lng) * tilesCount;
    const cTy = latToNormY(camera.lat) * tilesCount;

    let best: GpsProject | null = null;
    let bestDist = 26;
    for (const p of projects) {
      const px = w / 2 + (lngToNormX(p.gpsCoords.lng) * tilesCount - cTx) * tileDrawPx;
      const py = h / 2 + (latToNormY(p.gpsCoords.lat) * tilesCount - cTy) * tileDrawPx;
      const d = Math.hypot(tapX - px, tapY - py);
      if (d <= bestDist) {
        bestDist = d;
        best = p;
      }
    }
    if (best) onSelectProject(best);
  };

  return (
    <div className="relative w-full h-full select-none bg-slate-950">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.65 : -0.65;
          setCamera((prev) => ({
            ...prev,
            zoom: Math.max(5.2, Math.min(16.5, prev.zoom + delta)),
          }));
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => setCamera((c) => ({ ...c, zoom: Math.min(16.5, c.zoom + 1) }))}
          className="p-2 bg-slate-900/90 text-white rounded-xl border border-white/15 hover:bg-emerald-700 transition-colors cursor-pointer"
          title="Zoom +"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setCamera((c) => ({ ...c, zoom: Math.max(5.2, c.zoom - 1) }))}
          className="p-2 bg-slate-900/90 text-white rounded-xl border border-white/15 hover:bg-emerald-700 transition-colors cursor-pointer"
          title="Zoom -"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onZoomSelected}
          className="px-2.5 py-1.5 bg-emerald-700 text-white rounded-xl text-[10px] font-bold border border-emerald-400/30 hover:bg-emerald-600 transition-colors cursor-pointer"
          title="Zoom Parcelle"
        >
          Zoom Parcelle
        </button>
        <button
          type="button"
          onClick={onResetMali}
          className="px-2.5 py-1.5 bg-slate-900/90 text-white rounded-xl text-[10px] font-bold border border-white/15 hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
          title="Vue Mali"
        >
          <Compass className="w-3 h-3 text-emerald-300" /> Mali
        </button>
      </div>

      <div className="absolute bottom-3 right-3 z-10 px-2 py-0.5 rounded bg-slate-950/75 text-[10px] text-slate-200 pointer-events-none">
        Tiles © Esri — World Imagery & Hybrid
      </div>
    </div>
  );
};
