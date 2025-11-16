from openai import OpenAI
from prompts.image_analysis_prompts.prompt_13112025 import PROMPT
import os
from dotenv import load_dotenv
load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")
image_url = "https://scontent.fath3-4.fna.fbcdn.net/m1/v/t6/An9hwcYurzsplcK_nlrPyNS6Z8SJsAmD3c2roWwCeCvQODadCakbf_xRYARd39MjPGXpEYswQXC8Ox6yW6ykeEKpn4zTuy9NS7dHwzrESo6S235vcTe7Nex4uLL83llr5811d5GGU4R3Vfra4DROhqI?stp=s2048x1152&edm=AOnQwmMEAAAA&_nc_gid=-kRKd5ePquz8zXYCohKBwg&_nc_oc=AdmZKQ3C82bVYSSguBzXD6FmX4qjqMRog_NWAjkQkZ-eYzDbX6J-6_GiXnkDZdP8T7QhGw8lbbMJL3VlfqEARlOc&ccb=10-5&oh=00_AfghPXaVJryvxsq-oZlQpJvfMyA6vjZymjE2134bM1W3pQ&oe=69331E57&_nc_sid=201bca"

client = OpenAI(api_key=api_key)

response = client.responses.create(
    model="gpt-4.1-mini",
    input=[{
        "role": "user",
        "content": [
            {"type": "input_text", "text": PROMPT},
            {
                "type": "input_image",
                "image_url": image_url,
            },
        ],
    }],
)

print(response.output_text)