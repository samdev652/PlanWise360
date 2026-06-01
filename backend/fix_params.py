import os
import re
from pathlib import Path

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()

    # Revert everything
    content = content.replace('const resolvedParams = await params;', '')
    content = content.replace('resolvedParams.id', 'params.id')
    content = content.replace('resolvedParams.action', 'params.action')
    # Revert Promise<{id: string}> to {id: string}
    content = re.sub(r'Promise<\{([^}]+)\}>', r'{\1}', content)

    # Now correctly apply ONLY to signatures that HAVE params
    pattern = r'(export async function \w+\(request:\s*Request,\s*\{\s*params\s*\}:\s*\{\s*params:\s*\{([^}]+)\}\s*\}\))'
    
    def replacer(match):
        sig = match.group(0)
        inner = match.group(2)
        new_sig = sig.replace(f'{{ params: {{{inner}}} }}', f'{{ params: Promise<{{{inner}}}> }}')
        return new_sig

    content2 = re.sub(pattern, replacer, content)

    # For any export async function that has `params:` in it, insert the const
    def inject_await(match):
        sig = match.group(0)
        return sig + '\n    const resolvedParams = await params;'

    pattern2 = r'(export async function \w+\(request:\s*Request,\s*\{\s*params\s*\}:\s*\{[^}]+\}\s*\)\s*\{)'
    content3 = re.sub(pattern2, inject_await, content2)

    # Replace params.id with resolvedParams.id but ONLY inside functions that have resolvedParams
    if 'resolvedParams' in content3:
        content3 = content3.replace('params.id', 'resolvedParams.id')
        content3 = content3.replace('params.action', 'resolvedParams.action')

    # Remove double empty lines if any
    content3 = content3.replace('\n\n    const resolvedParams', '\n    const resolvedParams')

    with open(filepath, 'w') as f:
        f.write(content3)
    print(f"Refixed {filepath}")

api_dir = Path('/home/samdev652/Desktop/Planwise360/planwise_frontend/src/app/api')
for root, _, files in os.walk(api_dir):
    for f in files:
        if f.endswith('.ts'):
            process_file(os.path.join(root, f))
