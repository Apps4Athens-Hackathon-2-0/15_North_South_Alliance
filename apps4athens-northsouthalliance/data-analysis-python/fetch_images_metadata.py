import os
import requests
import pandas as pd
from dotenv import load_dotenv
from time import sleep

# -----------------------------
# Load Mapillary token
# -----------------------------
load_dotenv()
TOKEN = os.getenv("MAPILLARY_TOKEN")
if not TOKEN:
    raise ValueError("Please set your MAPILLARY_TOKEN in .env file")

# -----------------------------
# Central Athens bbox
# -----------------------------
BBOX = "23.7130,37.9680,23.7430,37.9920"

# -----------------------------
# Fields to fetch
# -----------------------------
FIELDS = ",".join([
    "id",
    "captured_at",
    "computed_geometry",
    "compass_angle",
    "sequence",
    "thumb_2048_url",
    "pano"  # field to detect panoramic images
])

BASE_URL = "https://graph.mapillary.com/images"
HEADERS = {"Authorization": f"OAuth {TOKEN}"}
PARAMS = {"bbox": BBOX, "fields": FIELDS, "limit": 1000}

IMAGES_FOLDER = "images"
os.makedirs(IMAGES_FOLDER, exist_ok=True)
all_data = []

url = BASE_URL
while len(all_data) < 20:  # stop when we have 20 images
    resp = requests.get(url, headers=HEADERS, params=PARAMS).json()
    data = resp.get("data", [])

    # filter out panoramic images
    data = [img for img in data if not img.get("pano", False)]

    for img in data:
        if len(all_data) >= 20:
            break  # stop if we already have 20

        img_id = img["id"]
        url_img = img.get("thumb_2048_url")
        file_path = os.path.join(IMAGES_FOLDER, f"{img_id}.jpg")
        img["file_path"] = file_path  # connect metadata to image

        if url_img:
            try:
                r = requests.get(url_img, timeout=15)
                if r.status_code == 200:
                    with open(file_path, "wb") as f:
                        f.write(r.content)
                else:
                    print(f"Failed to download {img_id}: HTTP {r.status_code}")
            except Exception as e:
                print(f"Error downloading {img_id}: {e}")
            sleep(0.1)

        all_data.append(img)

    # pagination
    next_page = resp.get("paging", {}).get("next")
    if not next_page:
        break
    url = next_page
    PARAMS = {}

# -----------------------------
# Convert to DataFrame
# -----------------------------
df = pd.DataFrame(all_data)

# Separate lat/lon
df["lon"] = df["computed_geometry"].apply(lambda g: g["coordinates"][0] if g else None)
df["lat"] = df["computed_geometry"].apply(lambda g: g["coordinates"][1] if g else None)
df = df.drop(columns=["computed_geometry"])

# -----------------------------
# Save metadata CSV
# -----------------------------
output_file = "central_athens_mapillary_limited.csv"
df.to_csv(output_file, index=False)
print(f"\nSaved {len(df)} records and images to '{IMAGES_FOLDER}' folder")
