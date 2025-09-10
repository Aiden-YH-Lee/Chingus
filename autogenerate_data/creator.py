import pandas as pd
import numpy as np
import json
import os, random, string
from datetime import datetime
from tqdm import tqdm
os.environ["OPENAI_API_KEY"] = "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"
from openai import OpenAI
client_openai = OpenAI()

def chatgpt_respond(user_prompt):
    response = None
    while response is None:
        try:
            completion = client_openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "user", "content": f"{user_prompt}"},
                    {"role": "assistant", "content": 'Revised:'}
                ],
                timeout=15,
            )
            response = completion.choices[0].message.content
        except KeyboardInterrupt:
            sys.exit()
        except Exception as error:
            print(error)
    return response

def chatgpt_respond_item(user_prompt, item):
    response = None
    while response is None:
        try:
            completion = client_openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "user", "content": f"{user_prompt}"},
                    {"role": "assistant", "content": f'Randomly generated {item} is '}
                ],
                timeout=15,
            )
            response = completion.choices[0].message.content
        except KeyboardInterrupt:
            sys.exit()
        except Exception as error:
            print(error)
    return response

def chatgpt_respond_hash(user_prompt):
    response = None
    while response is None:
        try:
            completion = client_openai.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "user", "content": f"{user_prompt}"},
                    {"role": "assistant", "content": '#'}
                ],
                timeout=15,
            )
            response = completion.choices[0].message.content
        except KeyboardInterrupt:
            sys.exit()
        except Exception as error:
            print(error)
    return response

def chatgpt_respond_json(user_prompt):
    response = None
    while response is None:
        try:
            completion = client_openai.chat.completions.create(
                model="gpt-3.5-turbo",
                response_format={ "type": "json_object" },
                messages=[
                    {"role": "user", "content": f"{user_prompt}"},
                ],
                timeout=15,
            )
            response = completion.choices[0].message.content
        except KeyboardInterrupt:
            sys.exit()
        except Exception as error:
            print(error)
    return response

def call_openai_for_text(caption):
    user_prompt = f"write a human-like caption based off on this, don't use hastags (#) or mentions (@), just plain text. no unicode or emojis \n\nOriginal:{caption}"
    revised = chatgpt_respond(user_prompt)
    return revised

def call_openai_for_comments(caption_enhanced):
    comment_list = []
    starter = 'write one human-like comment on the caption in this json format {"userID": username, "text": comment}. username should be a six random alphabet. comment is just plain plain plain plain text. no unicode no emoji. write a unique comment not in this list:'
    user_prompt = f'{starter}Existing comments:{comment_list} \n\nCaption:{caption_enhanced}'
    for i in range (0, 3):
        comment_list.append(json.loads(chatgpt_respond_json(user_prompt)))
    return comment_list

def call_openai_for_hashtags(caption_enhanced):
    hash_list = []
    starter = f'write one human-like hashtag on this caption. do not generate duplicate ones. existing: {" ".join(hash_list)} start with #'
    user_prompt = f'{starter} \n\nCaption:{caption_enhanced}'
    for i in range (0, 5):
        result = "#" +chatgpt_respond_hash(user_prompt).strip()
        if result[0:1] == "##":
            result = result[1:]
        hash_list.append(result)
    return hash_list

def generate_user_details(user_id):
    first_name = chatgpt_respond_item(f"Generate a random first name for the user ID: {user_id}", "first_name")
    last_name = chatgpt_respond_item(f"Generate a random last name for the user ID: {user_id}", "last_name")
    email = f"{first_name.lower()}.{last_name.lower()}@example.com"
    password = ''.join(random.choices(string.ascii_letters + string.digits, k=10))
    affiliation = chatgpt_respond_item(f"Generate a random affiliation for the user ID: {user_id}", "affiliation")
    birthday = datetime(random.randint(1950, 2005), random.randint(1, 12), random.randint(1, 28)).strftime("%Y-%m-%d")
    profile_photo = f"autogenerate_data/profile.jpg"
    hashtags = call_openai_for_hashtags(f"{first_name} {last_name} from {affiliation}, born in {birthday}'s profile. some hobbies?")
    
    return {
        "userID": user_id,
        "firstName": first_name,
        "lastName": last_name,
        "email": email,
        "password": password,
        "affiliation": affiliation,
        "birthday": birthday,
        "profilePhoto": profile_photo,
        "hashtags": hashtags
    }


def main(csv_file, output_json, people_json):
    # Read the CSV file
    data = pd.read_csv(csv_file)
    
    # Randomly sample 50 rows from the dataframe
    sampled_data = data.sample(n=25, random_state=1)
    
    # Prepare JSON data
    json_data = []
    user_details = []
    i = 1
    # Process each row in the sampled data
    for _, row in sampled_data.iterrows():
        print(f"step {i}")
        i += 1
        # Construct image path based on label
        label = row['LABEL'].lower()
        file_name = row['File Name'].split('.')[0]  # assuming file name format is `1.txt`
        image_path = f"autogenerate_data/research_data/Images/Images/{label}/{file_name}.jpg"
        
        # Simulate API call for enhanced text
        caption_enhanced = call_openai_for_text(row['Caption'])
        
        # Extract hashtags
        hashtags = call_openai_for_hashtags(caption_enhanced)
        
        # Simulate API call for comments
        comments = call_openai_for_comments(caption_enhanced)
        
        # Generate user details for each comment's userID
        for comment in comments:
            user_id = comment['userID']
            user_detail = generate_user_details(user_id)
            user_details.append(user_detail)

        # Append to JSON structure
        post = {
            "post": caption_enhanced + " " + " ".join(hashtags),
            "image_url": image_path,
            "hashtags": hashtags,
            "comments": comments
        }
        json_data.append(post)
    
    # Write data to JSON file
    with open(output_json, 'w') as f:
        json.dump(json_data, f, indent=4)

    # Write user details to separate JSON file
    with open(people_json, 'w') as f:
        json.dump(user_details, f, indent=4)
    
    print(f"Data successfully written to {output_json}")

if __name__ == "__main__":
    csv_file = 'converted_labeledtext.csv'
    output_json = 'social_media_posts.json'
    people_json = 'social_media_people.json'
    main(csv_file, output_json, people_json)
