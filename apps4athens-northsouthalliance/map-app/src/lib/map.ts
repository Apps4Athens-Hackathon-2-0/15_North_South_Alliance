import { Map, TargetFeature } from "mapbox-gl";
import { NavigateOptions } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { RefObject } from "react";
import { debounce } from "./utils";

export type ScoreType =
    | "average"
    | "trash"
    | "vehicle"
    | "sidewalk"
    | "greenCover";

const getScoreProperty = (scoreType: ScoreType): ["get", string] => {
    switch (scoreType) {
        case "trash":
            return ["get", "avgTrashScore"];
        case "vehicle":
            return ["get", "avgVehicleScore"];
        case "sidewalk":
            return ["get", "avgSidewalkScore"];
        case "greenCover":
            return ["get", "avgGreenCoverScore"];
        case "average":
        default:
            return ["get", "score"];
    }
};

export const updateLayerScoreType = (
    mapInstance: Map,
    scoreType: ScoreType
) => {
    const scoreProperty = getScoreProperty(scoreType);

    // Use Mapbox expression syntax - spread the scoreProperty array into the match expression
    mapInstance.setPaintProperty("road-segments", "line-color", [
        "match",
        scoreProperty, // ["get", "propertyName"] 
        1,
        "#ef4444", // red for score 1
        2,
        "#eab308", // yellow for score 2
        3,
        "#22c55e", // green for score 3
        "#9ca3af", // gray as default
    ] as any); // eslint-disable-line @typescript-eslint/no-explicit-any
};

export const addMapSources = (mapInstance: Map) => {
    // Add source for road segments - load directly from public file
    mapInstance.addSource("road-segments-source", {
        type: "geojson",
        data: "/roads.json",
        generateId: true
    });
}

export const addMapLayers = (
    mapInstance: Map,
    scoreType: ScoreType = "average"
) => {
    const scoreProperty = getScoreProperty(scoreType);

    if (mapInstance.getLayer("road-segments")) mapInstance.removeLayer("road-segments")
    if (mapInstance.getLayer("road-segment-buffers")) mapInstance.removeLayer("road-segment-buffers")

    mapInstance.addLayer({
        id: "road-segments",
        type: "line",
        source: "road-segments-source",
        paint: {
            "line-color": [
                "match",
                scoreProperty,
                1,
                "#ef4444", // red for score 1
                2,
                "#eab308", // yellow for score 2
                3,
                "#22c55e", // green for score 3
                "#9ca3af", // gray as default
            ],
            "line-width": [
                "interpolate",
                ["linear"],
                ["zoom"],
                12,
                ["case", ["boolean", ["feature-state", "hover"], false], 8, 2],
                16,
                ["case", ["boolean", ["feature-state", "hover"], false], 16, 4],
                20,
                ["case", ["boolean", ["feature-state", "hover"], false], 32, 8]
            ],
            "line-opacity": [
                "case",
                ["boolean", ["feature-state", "hover"], false],
                1,
                0.8
            ]
        },
        layout: {
            "line-join": "round",
            "line-cap": "round"
        },
        slot: "top"
    });

    // Add transparent buffer layer for easier interaction
    mapInstance.addLayer({
        id: "road-segment-buffers",
        type: "line",
        source: "road-segments-source",
        paint: {
            "line-color": "#000000",
            "line-width": [
                "interpolate",
                ["linear"],
                ["zoom"],
                12,
                20,
                16,
                40,
                20,
                80,
            ],
            "line-opacity": 0, // Completely transparent
        },
    });
}


export const removeMapInteractions = (mapInstance: Map) => {
    mapInstance.removeInteraction("buffer-enter");
    mapInstance.removeInteraction("buffer-leave");
    mapInstance.removeInteraction("buffer-click");
    mapInstance.removeInteraction("background-click");
}


export const addMapInteractions = (mapInstance: Map,
    hoveredSegmentId: RefObject<string | number | null>,
    routePushFn: (href: string, options?: NavigateOptions | undefined) => void
) => {
    removeMapInteractions(mapInstance)

    // Handle mouse move for hover effect
    const handleMouseMove = ({
        feature,
    }: {
        feature?: TargetFeature | undefined;
    }) => {
        if (hoveredSegmentId.current) {
            mapInstance.setFeatureState(
                { source: "road-segments-source", id: hoveredSegmentId.current },
                { hover: false }
            );
        }

        if (feature?.id) {
            mapInstance.getCanvas().style.cursor = "pointer";

            hoveredSegmentId.current = feature.id;
            mapInstance.setFeatureState(
                { source: "road-segments-source", id: hoveredSegmentId.current },
                { hover: true }
            );
        }
    };

    // Handle mouse leave
    const handleMouseLeave = debounce(
        ({ feature }: { feature?: TargetFeature | undefined }) => {
            const candidateId = hoveredSegmentId.current;

            setTimeout(() => {
                if (feature?.id && candidateId === feature.id) {
                    mapInstance.setFeatureState(
                        { source: "road-segments-source", id: feature.id },
                        { hover: false }
                    );
                    hoveredSegmentId.current = null;
                    mapInstance.getCanvas().style.cursor = "";
                }
            }, 500);
        },
        500
    );

    // Handle click on road segment
    const handleClick = ({
        feature,
    }: {
        feature?: TargetFeature | undefined;
    }) => {
        if (feature) {
            const segmentId = feature.properties?.fid;
            if (segmentId) {
                routePushFn(`/road-segment/${segmentId}`);
            }
        }
    };

    // Handle click on map background
    const handleBackgroundClick = () => {
        routePushFn(`/`);
    };

    mapInstance.addInteraction("buffer-enter", {
        target: {
            layerId: "road-segment-buffers",
        },
        type: "mouseenter",
        handler: handleMouseMove,
    });
    mapInstance.addInteraction("buffer-leave", {
        target: {
            layerId: "road-segment-buffers",
        },
        type: "mouseleave",
        handler: handleMouseLeave,
    });
    mapInstance.addInteraction("buffer-click", {
        target: {
            layerId: "road-segment-buffers",
        },
        type: "click",
        handler: handleClick,
    });
    mapInstance.addInteraction('background-click', {
        type: 'click',
        handler: handleBackgroundClick
    });



    return () => { removeMapInteractions(mapInstance) }
}