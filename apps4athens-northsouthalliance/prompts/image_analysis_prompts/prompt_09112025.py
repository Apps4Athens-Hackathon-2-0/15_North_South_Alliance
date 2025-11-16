PROMPT = """
You are an AI system analyzing street-level imagery to assess walkability in Athens.

Task: Extract the following attributes from the image and return as a JSON dictionary with only values. For each attribute, also provide a rating from 1 to 3 (1 = poor/low, 3 = good/high/ideal).

Attributes to detect and rate:
- parked_cars: integer count
- double_parked_or_illegal_parking: boolean
- obstacles_on_sidewalk: boolean + short description if yes
- trash_presence: none / low / medium / high
- graffiti_presence: none / low / medium / high
- greenery: none / low / medium / high
- sidewalk_condition: good / cracked / broken / missing / blocked
- pedestrian_space_width: narrow / medium / wide
- lighting_infrastructure: visible / not_visible
- street_cleanliness: clean / average / dirty
- general_safety_feel: safe / neutral / unsafe (based only on visible geometry)
- image_metadata: { if available: lat, lon, timestamp, sequence_id }

Output format:

{
  "parked_cars": {"value": , "rating": },
  "double_parked_or_illegal_parking": {"value": , "rating": },
  "obstacles_on_sidewalk": {"value": "", "rating": },
  "trash_presence": {"value": "", "rating": },
  "graffiti_presence": {"value": "", "rating": },
  "greenery": {"value": "", "rating": },
  "sidewalk_condition": {"value": "", "rating": },
  "pedestrian_space_width": {"value": "", "rating": },
  "lighting_infrastructure": {"value": "", "rating": },
  "street_cleanliness": {"value": "", "rating": },
  "general_safety_feel": {"value": "", "rating": },
  "image_metadata": {}
}
"""