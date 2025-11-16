import csv
import os
import json
from datetime import datetime
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()
api_key = os.getenv("OPENAI_API_KEY")
client = OpenAI(api_key=api_key)

# Input CSV
input_csv = "data/images_metadata.csv"
# Output CSV
output_csv = "data/observations.csv"

# Prompt tailored to your schema
PROMPT = """
You are an AI system analyzing street-level imagery to assess urban environment quality in Athens.

Task: Extract the following attributes from the image and return as a JSON dictionary with only values. Provide ratings from 1 to 3 (1 = poor, 3 = good/ideal) where applicable.

Required output fields:
- trashScore (1-3) + trashDescription
- vehicleScore (1-3) + vehicleDescription
- sidewalkScore (1-3) + sidewalkDescription
- greenCoverScore (1-3) + greenCover
- snapLat, snapLon, referenceRoadId (if possible)
"""

# Output CSV headers (matching your MongoDB schema)
headers = [
    "observationId", "photoUrl", "trashScore", "trashDescription",
    "vehicleScore", "vehicleDescription", "sidewalkScore", "sidewalkDescription",
    "greenCoverScore", "greenCover", "datasetId", "timestamp", "lon", "lat",
    "snapLon", "snapLat", "referenceRoadId", "updated"
]

with open(input_csv, newline="", encoding="utf-8") as infile, \
     open(output_csv, "w", newline="", encoding="utf-8") as outfile:

    reader = csv.DictReader(infile)
    writer = csv.DictWriter(outfile, fieldnames=headers)
    writer.writeheader()

    for row in reader:
        image_url = row["thumb_2048_url"]
        observation_id = row["id"]
        dataset_id = "athens_dataset_001"
        timestamp = int(row["captured_at"])
        lon = float(row["lon"])
        lat = float(row["lat"])

        try:
            response = client.responses.create(
                model="gpt-4.1-mini",
                input=[{
                    "role": "user",
                    "content": [
                        {"type": "input_text", "text": PROMPT},
                        {"type": "input_image", "image_url": image_url},
                    ],
                }],
            )

            # Parse JSON safely
            try:
                obs = json.loads(response.output_text)
            except json.JSONDecodeError:
                print(f"Warning: Could not parse AI response for {observation_id}")
                obs = {}

            row_out = {
                "observationId": observation_id,
                "photoUrl": image_url,
                "trashScore": obs.get("trashScore", 1),
                "trashDescription": obs.get("trashDescription", ""),
                "vehicleScore": obs.get("vehicleScore", 1),
                "vehicleDescription": obs.get("vehicleDescription", ""),
                "sidewalkScore": obs.get("sidewalkScore", 1),
                "sidewalkDescription": obs.get("sidewalkDescription", ""),
                "greenCoverScore": obs.get("greenCoverScore", 1),
                "greenCover": obs.get("greenCover", ""),
                "datasetId": dataset_id,
                "timestamp": timestamp,
                "lon": lon,
                "lat": lat,
                "snapLon": obs.get("snapLon", ""),
                "snapLat": obs.get("snapLat", ""),
                "referenceRoadId": obs.get("referenceRoadId", ""),
                "updated": int(datetime.now().timestamp())
            }

            writer.writerow(row_out)

        except Exception as e:
            print(f"Error processing {observation_id}: {e}")

print(f"All observations saved to {output_csv}")
