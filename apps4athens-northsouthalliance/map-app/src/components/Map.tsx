"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useRouter, useSearchParams } from "next/navigation";
import { useRoadSegmentData } from "@/hooks/useRoadSegmentData";
import { Satellite, Building2 } from "lucide-react";
import { IconButton } from "@radix-ui/themes";
import {
  addMapLayers,
  updateLayerScoreType,
  ScoreType,
  addMapInteractions,
  addMapSources,
} from "@/lib/map";

// Set Mapbox access token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

const mapConfig = {
  basemap: {
    showPointOfInterestLabels: false,
    showRoadLabels: true,
    showTransitLabels: false,
    showLandmarkIconLabels: false,
    colorRoadLabels: "#757575",
    theme: "faded",
  },
};

interface RoadFeature {
  type: "Feature";
  geometry: {
    type: "LineString";
    coordinates: number[][];
  };
  properties: {
    fid: number;
    score?: number | null;
    observationCount?: number;
    avgTrashScore?: number;
    avgVehicleScore?: number;
    avgSidewalkScore?: number;
    avgGreenCoverScore?: number;
  };
}

interface RoadFeatureCollection {
  type: "FeatureCollection";
  features: RoadFeature[];
}

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [isSatellite, setIsSatellite] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const scoreType = (searchParams.get("scoreType") as ScoreType) || "average";
  const { data: analyticsData, isLoading } = useRoadSegmentData();

  const hoveredSegmentId = useRef<string | number | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Initialize map
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/standard",
      bounds: [23.687, 37.948, 23.799, 38.033],
      zoom: 12,
      attributionControl: false,
      config: mapConfig,
    });

    map.current.once("style.load", () => {
      addMapSources(map.current!);
      setMapLoaded(true);
    });

    // Cleanup
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Add layers when map loads
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    addMapLayers(map.current, scoreType);
    const cleanUp = addMapInteractions(
      map.current,
      hoveredSegmentId,
      router.push
    );

    // Cleanup event listeners
    return () => {
      if (map.current) {
        cleanUp();
      }
    };
  }, [mapLoaded, router, scoreType]);

  // Handle satellite toggle
  const toggleSatellite = () => {
    if (!map.current) return;

    setMapLoaded(false);

    const style = isSatellite
      ? "mapbox://styles/mapbox/standard"
      : "mapbox://styles/mapbox/standard-satellite";

    map.current.setStyle(style, {
      config: mapConfig,
      localFontFamily: undefined,
      localIdeographFontFamily: undefined,
    });

    map.current.once("style.load", () => {
      setIsSatellite(!isSatellite);
      setMapLoaded(true);
    });
  };

  // Update layer colors when score type changes
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const layer = map.current.getLayer("road-segments");
    if (layer) {
      updateLayerScoreType(map.current, scoreType);
    }
  }, [scoreType, mapLoaded]);

  // Update map data when analytics data changes
  useEffect(() => {
    if (!map.current || !mapLoaded || isLoading) return;

    const source = map.current.getSource(
      "road-segments-source"
    ) as mapboxgl.GeoJSONSource;
    if (!source) return;

    // Fetch roads.json and merge with analytics data
    fetch("/roads.json")
      .then((res) => res.json())
      .then((roadsGeoJSON: RoadFeatureCollection) => {
        // Create a lookup table of referenceRoadId to analytics data
        const analyticsLookup: Record<number, (typeof analyticsData)[number]> =
          {};
        analyticsData.forEach((item) => {
          analyticsLookup[item.referenceRoadId] = item;
        });

        // console.log({ analyticsData });

        // Merge analytics data with road features
        const updatedFeatures: RoadFeature[] = roadsGeoJSON.features.map(
          (feature: RoadFeature) => {
            const segmentId = feature.properties.fid;
            const analytics = analyticsLookup[segmentId];

            return {
              ...feature,
              properties: {
                ...feature.properties,
                score: analytics?.overallScore
                  ? Math.round(analytics.overallScore)
                  : null,
                observationCount: analytics?.observationCount || 0,
                avgTrashScore: analytics?.avgTrashScore,
                avgVehicleScore: analytics?.avgVehicleScore,
                avgSidewalkScore: analytics?.avgSidewalkScore,
                avgGreenCoverScore: analytics?.avgGreenCoverScore,
              },
            };
          }
        );

        // Update the map source with merged data
        source.setData({
          type: "FeatureCollection",
          features: updatedFeatures,
        });
      })
      .catch((err) => console.error("Error loading roads.json:", err));
  }, [analyticsData, mapLoaded, isLoading]);

  return (
    <>
      <div
        ref={mapContainer}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
        }}
      />
      {/* Satellite toggle button */}
      <div
        className="satellite-button"
        style={{
          position: "fixed",
          top: "12px",
          right: "12px",
          zIndex: 10,
        }}
      >
        <IconButton
          size="3"
          variant="solid"
          onClick={toggleSatellite}
          title={isSatellite ? "Switch to Streets" : "Switch to Satellite"}
          style={{
            cursor: "pointer",
            backgroundColor: "white",
            color: "var(--gray-12)",
            boxShadow: "var(--shadow-5)",
          }}
        >
          {isSatellite ? <Building2 size={20} /> : <Satellite size={20} />}
        </IconButton>
      </div>
    </>
  );
}
