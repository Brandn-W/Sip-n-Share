import os
import sys
import subprocess

def main():
    # Get the root directory (where .pre-commit-config.yaml is)
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    # Get the list of files to lint
    files = sys.argv[1:]

    if not files:
        sys.exit(0)

    # Run eslint from root directory
    cmd = ["npx", "eslint", "--fix"] + files

    try:
        result = subprocess.run(
            cmd,
            cwd=root_dir,
            check=False,
            capture_output=True,
            text=True
        )
    except FileNotFoundError:
        print("Error: npx not found. Please install Node.js and run 'npm install' in the root directory.", file=sys.stderr)
        sys.exit(1)

    if result.stdout:
        print(result.stdout)
    if result.stderr:
        print(result.stderr, file=sys.stderr)

    sys.exit(result.returncode)

if __name__ == "__main__":
    main()
