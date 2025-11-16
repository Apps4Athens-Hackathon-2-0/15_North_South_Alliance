import json
import time
import pandas as pd
from tqdm import tqdm
from openai import OpenAI
from prompts.image_analysis_prompts.prompt_15112025 import PROMPT
from dotenv import load_dotenv
import os
load_dotenv()


api_key = os.getenv("OPENAI_API_KEY")

client = OpenAI()

# Fields we expect from the model
TARGET_FIELDS = [
    "trashScore",
    "trashDescription",
    "vehicleScore",
    "vehicleDescription",
    "sidewalkScore",
    "sidewalkDescription",
    "greenCoverScore",
    "greenCoverDescription",
    "generalDescription",
    "detailedDescription",
]


def analyze_image(url: str) -> dict:
    """
    Calls GPT with the prompt and the image URL.
    Returns a dictionary with the expected fields.
    """

    try:
        response = client.responses.create(
            model="gpt-4.1-mini",
            input=[{
                "role": "user",
                "content": [
                    {"type": "input_text", "text": PROMPT},
                    {"type": "input_image", "image_url": url},
                ],
            }],
        )
        
        raw_text = response.output_text.strip()

        # Parse JSON safely
        result = json.loads(raw_text)

        # Ensure all expected fields exist
        for key in TARGET_FIELDS:
            result.setdefault(key, None)

        return result

    except Exception as e:
        print(f"[ERROR] Could not process {url}: {e}")
        return {key: None for key in TARGET_FIELDS}


def process_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """
    Iterates over DF rows, calls GPT for each image,
    and returns an updated DataFrame with prediction columns added.
    """

    results = []

    # tqdm progress bar — shows progress clearly
    for _, row in tqdm(df.iterrows(), total=len(df), desc="Processing images"):
        url = row.get("photoUrl1024")

        analysis = analyze_image(url)
        results.append(analysis)

        time.sleep(0.5)  # small delay to avoid rate limits

    results_df = pd.DataFrame(results)
    df_output = pd.concat([df.reset_index(drop=True), results_df], axis=1)

    return df_output


def main():
    # Load your DataFrame
    input_path = "data/detections_cleaned.csv"
    output_path = "data/detections_and_descriptions.csv"

    print(f"Loading DataFrame from {input_path}...")
    df = pd.read_csv(input_path)

    print("Starting analysis...")
    df_result = process_dataframe(df)

    print(f"Saving output to {output_path}...")
    df_result.to_csv(output_path, index=False)

    print("Done!")


if __name__ == "__main__":
    main()
