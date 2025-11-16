import requests
import os
from dotenv import load_dotenv
load_dotenv()

TOKEN = os.getenv("MAPILLARY_TOKEN")
BBOX = "23.7130,37.9680,23.7430,37.9920"

url = "https://graph.mapillary.com/images"
params = {
    "bbox": BBOX,
    "fields": "id",
    "limit": 1000,
}
headers = {"Authorization": f"OAuth {TOKEN}"}

count = 0
while True:
    r = requests.get(url, params=params, headers=headers).json()
    data = r.get("data", [])
    count += len(data)

    print(f"Fetched: {len(data)}, Total so far: {count}")

    # check pagination
    next_page = r.get("paging", {}).get("next")
    if not next_page:
        break
    url = next_page
    params = {}  # `next` URL already contains params

print("\nFinal image count:", count)
