import json
from uuid import uuid4

# Load the JSON data
with open('/Users/bruce/nets2120/project-netschingus/autogenerate_data/processed_social_media_people.json', 'r') as f:
    people_data = json.load(f)

with open('/Users/bruce/nets2120/project-netschingus/autogenerate_data/processed_social_media_posts.json', 'r') as f:
    posts_data = json.load(f)

# Create a set to store all userIDs and postIDs
all_user_ids = set()
all_post_ids = set()

# Function to generate a new unique userID
def generate_unique_user_id():
    while True:
        new_id = str(uuid4().hex[:6].upper())
        if new_id not in all_user_ids:
            all_user_ids.add(new_id)
            return new_id

# Function to generate a new unique postID
def generate_unique_post_id():
    while True:
        new_id = str(uuid4().hex[:6].upper())
        if new_id not in all_post_ids:
            all_post_ids.add(new_id)
            return new_id

# Update people data with unique userIDs
for person in people_data:
    if person['userID'] in all_user_ids:
        person['userID'] = generate_unique_user_id()
    all_user_ids.add(person['userID'])

# Update posts data with unique userIDs in comments and unique postIDs
for i, post in enumerate(posts_data):
    post['postID'] = generate_unique_post_id()
    for comment in post['comments']:
        if comment['userID'] in all_user_ids:
            comment['userID'] = generate_unique_user_id()
        all_user_ids.add(comment['userID'])

# Save the updated data to new JSON files
with open('processed_social_media_people_unique_ids.json', 'w') as f:
    json.dump(people_data, f, indent=2)

with open('processed_social_media_posts_unique_ids.json', 'w') as f:
    json.dump(posts_data, f, indent=2)

print("JSON data with unique userIDs and postIDs has been saved to 'processed_social_media_people_unique_ids.json' and 'processed_social_media_posts_unique_ids.json'.")