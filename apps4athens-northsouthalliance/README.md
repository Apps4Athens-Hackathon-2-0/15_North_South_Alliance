# North-South Alliance: Walkability Analysis in Athens

## Overview
The **North-South Alliance** project uses street-level imagery to assess walkability in Athens. Our AI system analyzes images from Mapillary, extracting key urban attributes to evaluate pedestrian infrastructure, safety, and environmental quality.

## Features
- Detects parked cars and illegal parking  
- Identifies obstacles on sidewalks  
- Rates trash, graffiti, and greenery levels  
- Assesses sidewalk condition and pedestrian space width  
- Evaluates street cleanliness, lighting, and general safety feel  
- Stores metadata such as latitude, longitude, timestamp, and sequence ID  

## Output
Data is output as structured JSON with attribute values and ratings (1–3, where 1 = poor/low, 3 = good/high/ideal), enabling quantitative walkability analysis.

## Data Source
- Street-level imagery sourced from [Mapillary](https://www.mapillary.com/)  
- Images include location and sequence metadata  

## Usage
1. Place street-level images in the project folder.  
2. Run the AI analysis script using the provided prompt (`prompt_09112025.txt`).  
3. Collect JSON outputs for walkability scoring and visualization.

## Goal
Provide actionable insights into pedestrian infrastructure and urban planning in Athens, helping improve walkability, accessibility, and safety.
