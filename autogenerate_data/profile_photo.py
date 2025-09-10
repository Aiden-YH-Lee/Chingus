import os
import random
import shutil
import json

# Set the paths
json_file_path = "processed_social_media_people_unique_ids.json"
humans_dir_path = "Humans"
output_json_dir = ""
output_images_dir = "output_images"

# Create output directories if they don't exist
os.makedirs(output_json_dir, exist_ok=True)
os.makedirs(output_images_dir, exist_ok=True)

# Load the JSON data
with open(json_file_path, "r") as file:
    data = json.load(file)

# Get a list of JPG files in the Humans directory
jpg_files = [f for f in os.listdir(humans_dir_path) if f.endswith(".jpg")]

# Modify the JSON data by assigning random JPG files
for person in data:
    if "profilePhoto" in person:
        # Choose a random JPG file
        random_jpg = random.choice(jpg_files)
        
        # Update the profilePhoto field with the new file path
        person["profilePhoto"] = os.path.join(output_images_dir, random_jpg)
        
        # Copy the JPG file to the output_images directory
        src_path = os.path.join(humans_dir_path, random_jpg)
        dst_path = person["profilePhoto"]
        shutil.copy(src_path, dst_path)

# Save the updated JSON data
output_json_path = os.path.join(output_json_dir, "updated_data.json")
with open(output_json_path, "w") as file:
    json.dump(data, file, indent=2)

print(f"Updated JSON data saved to: {output_json_path}")
print(f"Assigned JPG files saved to: {output_images_dir}")