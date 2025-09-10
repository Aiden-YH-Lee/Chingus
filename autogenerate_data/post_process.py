import json

def process_json_file(input_file, output_file):
    with open(input_file, 'r') as file:
        data = json.load(file)

    processed_data = []

    for item in data:
        processed_item = {}
        for key, value in item.items():
            if isinstance(value, str):
                value = value.replace('##', '#')
                value = value.encode('ascii', 'ignore').decode('ascii')
                value = value.replace('"', '')
            elif isinstance(value, list):
                value_new = []
                for v in value:
                    if isinstance(v, str):
                        v = v.replace('##', '#')
                        v = v.encode('ascii', 'ignore').decode('ascii')
                        v = v.replace('"', '')
                    if isinstance(v, dict):
                        v['text'] = v['text'].replace('##', '#')
                        v['text'] = v['text'].encode('ascii', 'ignore').decode('ascii')
                        v['text'] = v['text'].replace('"', '')
                    value_new.append(v)
                value = value_new
            processed_item[key] = value
        processed_data.append(processed_item)

    with open(output_file, 'w') as file:
        json.dump(processed_data, file, indent=4)

    print(f"Processed data written to {output_file}")

# Process social_media_posts.json
process_json_file('social_media_posts.json', 'processed_social_media_posts.json')

# Process social_media_people.json
process_json_file('social_media_people.json', 'processed_social_media_people.json')