import pandas as pd

def xlsx_to_csv(xlsx_path, csv_path):
    # Load the XLSX file
    data = pd.read_excel(xlsx_path)
    
    # Save the dataframe to CSV
    data.to_csv(csv_path, index=False)
    print(f"File has been converted and saved as: {csv_path}")

# Usage
xlsx_path = 'research_data/LabeledText.xlsx'  # Replace with your XLSX file path
csv_path = 'converted_labeledtext.csv'     # Replace with your desired CSV file name
xlsx_to_csv(xlsx_path, csv_path)
