import os
import subprocess
import sys

def main():
    # Get the root directory (where .pre-commit-config.yaml is)
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    frontend_dir = os.path.join(root_dir, "frontend")

    # Get the list of files to format
    files = sys.argv[1:]

    if not files:
        sys.exit(0)

    # Filter files to only those in frontend/ and make paths relative to frontend/
    frontend_files = []
    for file in files:
        if file.startswith("frontend/"):
            # Strip the "frontend/" prefix
            frontend_files.append(file[len("frontend/"):])

    if not frontend_files:
        sys.exit(0)

    # Run prettier from the frontend directory
    cmd = ["npx", "prettier", "--write"] + frontend_files

    try:
        result = subprocess.run(
            cmd,
            cwd=frontend_dir,
            check=False,
            capture_output=True,
            text=True
        )

        if result.stdout:
            print(result.stdout)
        if result.stderr:
            print(result.stderr, file=sys.stderr)

        sys.exit(result.returncode)
    except FileNotFoundError:
        print("Error: npx not found. Please install Node.js and run 'npm install' in the frontend directory.", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
