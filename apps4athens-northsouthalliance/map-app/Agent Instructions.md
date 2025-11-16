## App summary

This is a mobile-friendly web app that visualizes urban analytics data in the city of Athens, Greece. Data is sourced from a dedicated mongodb database

## Frontend description

The frontend is a single view website featuring a map and an overlay filters panel that controls map content. There are also two small buttons "About" and "Share" that open dialogs with more information. When a sement feature is selected on the map (see below), the path /road-segment/..fid.. is activated, displaying as a popup on top of the filters panel (see below). So, the map should be in the root layout, not in a page.

### Map

The map uses the Mapbox GL-JS v3 Standard Style in a faded theme style that allows thematic data to be highlighted. The map element extends fullscreen below everything else. Beyond the background basemap, the map features a map linestring layer called "road-segments" which represents urban quality scores aggregated to street level geometries. For "score" property values 1-2-3, the road segments turn red-yellow-green. Road segment widths are the same width as the underlying style roads, depending on road type. When cursor hovers over a segment, the segment turns wider. Upon click, the app is routed to subpage /road-segment/..fid.. that provides more information about the segment, wihtout losing view of the map.

The map's thematic layer "road-segments" is connected to a source "road-segments-source". The source is populated using the geojson public file at /map-app/public/roads.json.

### Search parameters

Once the map loads, road segment analytic data is downloaded using a server action "getRoadSegmentAnalytics". This server action calls the mongodb database, aggregating observation data per road segment (different score averages). The server action takes some client-side query params as arguments (all are optional), that restrict the set of observations used in aggregating road segment scores:

- fromTimestamp (filter observations by minimum timestamp)
- toTimestamp (filter observations by minimum timestamp)
- datasetId (filter observations)

### Filters panel

The filters panel is a top-level container the includes a list of input controls for the "getRoadSegmentAnalytics" server action arguments. It has a primary "Apply" button and a secondary clear button, that control the site query params and refresh the map content by calling "getRoadSegmentAnalytics". The panel is minimizable using an icon button.

### Visualization bar

The Visualization bar is a top-level container in the center top of the screen, offering a choice between all the different types of scores that can be visualized for road segments, and "Average" as a fallback option. When selected, the road-segments layer color scale changes to reflect the value of each feature for the specific score. Check the /schemas/observations.json schema for score options.

### Road segment page

When a road segment is clicked on, a segment info box appears instead of the filters panel. There is an X at the top right of the segment info panel, going back to filters. The segment info box contains information about the road segment (id, length in meters, average scores), and a list of corresponding observations. The observations list is a list of cards, each detailing an observation that matches the road segment for the currently selected filters. Another server action ("getRoadSegmentObservations") taking the segment id and the applied filters as arguments, delivers the list of corresponding observation objects. Since observation database documents contain photoUrl links, the observation cards also feature an image preview.

### Architecture instructions

- The application in question lives under the /map-app folder. All other folders are contextual.
- Coding agent operates only within /map-app.
- The app uses node, pnpm, React, Next.js 16 (React Server Components as much as possible).
- Use Radix Themes as a design system, when building the UI.
- Use Lucide React icons for UI icons.
- Use Mapbox GL JS as mapping library. Do not use any utility libraries like react-map-gl or similar. Build map component as minimal as possible.
- You can find schemas of the mongodb database collections under /schemas folder.
- The "roads.json" file in /map-app/public is a GeoJSON FeatureCollection of LineString features. Please do not attempt to open it as it is huge. Just use in imports when needed.
- Environment variables can be found in /map-app/.env and include:
  - MONGODB_URI (mongodb connection string - use server-side only)
  - NEXT_PUBLIC_MAPBOX_TOKEN (mapbox api token - use client-side)

## Building steps

- [x] Create mongoose models.
- [x] Create map component, source and layer styles.
- [x] Create Next.js server actions to fetch data into map.
- [x] Use server actions to populate the map and info box when query params change.
- [x] Create Filters Panel component.
- [x] Create Road Segment Info Box component.
- [x] Add About and Share dialog buttons to the page. Populate with dummy text.
- [x] Ensure site is responsive to all screen sizes.
- [x] Add satellite button to map.
- [x] Make road segment selection easier.
- [x] Make visualization bar.
