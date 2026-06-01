import os
import re
from pathlib import Path

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Revert all occurrences of const resolvedParams = await params;
    content = content.replace('const resolvedParams = await params;', '')
    content = content.replace('    \n', '')
    
    # We want to find the signature and inject `const resolvedParams = await params;` right after the opening brace.
    # And replace all `params.` with `resolvedParams.` inside the function body.
    
    if 'Promise<' not in content:
        # Meaning my previous script might have failed to insert Promise<...>, wait, the previous script inserted Promise.
        pass

    # Find the function body, we'll just replace `params.id` and `params.action` with `resolvedParams.id` etc.
    if '{ params }: { params: Promise<' in content:
        # It has the Promise signature. We just need to make sure `const resolvedParams = await params;` is there.
        if 'const resolvedParams = await params;' not in content:
            # Insert it after `{` of the function definition
            pattern = r'(export async function \w+\(request:\s*Request,\s*\{\s*params\s*\}:\s*\{\s*params:\s*Promise<[^>]+>\s*\}\)\s*\{)'
            
            def inject(match):
                return match.group(1) + '\n    const resolvedParams = await params;'
                
            content = re.sub(pattern, inject, content)
            
        content = content.replace('params.id', 'resolvedParams.id')
        content = content.replace('params.action', 'resolvedParams.action')
        
    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Refixed 2 {filepath}")

api_dir = Path('/home/samdev652/Desktop/Planwise360/planwise_frontend/src/app/api')
for root, _, files in os.walk(api_dir):
    for f in files:
        if f.endswith('.ts'):
            process_file(os.path.join(root, f))
