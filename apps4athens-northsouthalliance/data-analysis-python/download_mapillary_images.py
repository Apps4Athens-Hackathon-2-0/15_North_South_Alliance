import requests
import os
from dotenv import load_dotenv

load_dotenv()
token = os.getenv("MAPILLARY_TOKEN")
image_id = "197430732097434"  # example

url = f"https://graph.mapillary.com/{image_id}"
params = {
    "access_token": token,
    "fields": "thumb_2048_url,thumb_original_url"
}
resp = requests.get(url, params=params)
data = resp.json()

download_url = data.get("thumb_2048_url") or data.get("thumb_original_url")
if download_url:
    img_resp = requests.get(download_url)
    with open(f"{image_id}.jpg", "wb") as f:
        f.write(img_resp.content)
else:
    print("No download URL for image:", image_id)
