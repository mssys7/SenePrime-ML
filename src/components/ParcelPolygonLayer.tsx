import React, { useEffect, useRef } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import { CADASTRE_DATA } from '../data/cadastreData';

interface ParcelPolygonLayerProps {
  selectedProjectId: string | null;
  investedProjectIds: Set<string>;
  onSelectProject: (projectId: string) => void;
  showAllPolygons?: boolean;
}

export const ParcelPolygonLayer: React.FC<ParcelPolygonLayerProps> = ({
  selectedProjectId,
  investedProjectIds,
  onSelectProject,
  showAllPolygons = true
}) => {
  const map = useMap();
  const polygonsRef = useRef<Map<string, any>>(new Map());

  useEffect(() => {
    if (!map || !(window as any).google?.maps) return;

    const googleMaps = (window as any).google.maps;

    // Clean up previous polygons
    polygonsRef.current.forEach((polygon) => {
      polygon.setMap(null);
    });
    polygonsRef.current.clear();

    // Render polygons for each parcel in CADASTRE_DATA
    Object.entries(CADASTRE_DATA).forEach(([projectId, parcel]) => {
      const isSelected = selectedProjectId === projectId;
      const isInvested = investedProjectIds.has(projectId);

      // Determine colors based on selection and investment status
      let fillColor = '#10b981'; // emerald-500
      let strokeColor = '#059669'; // emerald-600
      let fillOpacity = 0.28;
      let strokeWeight = 2;

      if (isInvested) {
        fillColor = '#f59e0b'; // amber-500
        strokeColor = '#d97706'; // amber-600
        fillOpacity = 0.38;
        strokeWeight = 3;
      }

      if (isSelected) {
        fillColor = isInvested ? '#fbbf24' : '#34d399';
        strokeColor = isInvested ? '#b45309' : '#047857';
        fillOpacity = 0.52;
        strokeWeight = 4;
      }

      const polygon = new googleMaps.Polygon({
        paths: parcel.coordinates,
        strokeColor,
        strokeOpacity: 0.95,
        strokeWeight,
        fillColor,
        fillOpacity,
        clickable: true,
        zIndex: isSelected ? 40 : isInvested ? 30 : 10
      });

      polygon.setMap(map);

      // Interactive click to select project
      polygon.addListener('click', () => {
        onSelectProject(projectId);
      });

      // Hover effect
      polygon.addListener('mouseover', () => {
        polygon.setOptions({
          fillOpacity: 0.65,
          strokeWeight: strokeWeight + 1
        });
      });

      polygon.addListener('mouseout', () => {
        polygon.setOptions({
          fillOpacity,
          strokeWeight
        });
      });

      polygonsRef.current.set(projectId, polygon);
    });

    return () => {
      polygonsRef.current.forEach((polygon) => {
        polygon.setMap(null);
      });
      polygonsRef.current.clear();
    };
  }, [map, selectedProjectId, investedProjectIds, onSelectProject, showAllPolygons]);

  return null;
};
