import os
import re
from pathlib import Path

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Find pattern: onValueChange={(v) => setFormData({ ...formData, some_key: v })}
    # and replace `some_key: v` with `some_key: v || ""`
    pattern = r'(onValueChange=\{\(v\) => setFormData\(\{ \.\.\.formData, (\w+): v \}\)\})'
    
    def replacer(match):
        sig = match.group(0)
        key = match.group(2)
        return f'onValueChange={{(v) => setFormData({{ ...formData, {key}: v || "" }})}}'

    content2 = re.sub(pattern, replacer, content)

    if content != content2:
        with open(filepath, 'w') as f:
            f.write(content2)
        print(f"Fixed Select {filepath}")

api_dir = Path('/home/samdev652/Desktop/Planwise360/planwise_frontend/src/components')
for root, _, files in os.walk(api_dir):
    for f in files:
        if f.endswith('.tsx'):
            process_file(os.path.join(root, f))
