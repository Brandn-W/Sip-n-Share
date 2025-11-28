# Pre-commit Setup Instructions

This project uses [pre-commit](https://pre-commit.com/) to automatically lint and format code before commits.

### 1. Install pre-commit

```bash
pip install pre-commit
```

### 2. Install the git hooks

```bash
pre-commit install
```

### 3. Install backend dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 4. Install frontend dependencies

The frontend hooks use the locally installed Prettier and ESLint from your node_modules:

```bash
cd frontend
npm install
```

This will install Prettier and ESLint along with your other frontend dependencies.

## Usage

### Automatic checks on commit

Once installed, pre-commit will **automatically run** on every `git commit`:

```bash
git add .
git commit -m "Your commit message"
```

### Manual run on all files

To manually run pre-commit on all files:

```bash
pre-commit run --all-files
```

### Manual run on specific files

```bash
pre-commit run --files path/to/file.py path/to/file.tsx
```

## What's included

### Backend (Python)

- **Black**: Code formatter (88 char line length)
- **isort**: Import statement organizer
- **Flake8**: Linting for code quality and style

### Frontend (TypeScript/Next.js)

- **Prettier**: Code formatter for TS/TSX/JS/JSX/JSON/CSS (runs from frontend/node_modules)
- **ESLint**: Linting with Next.js config (runs from frontend/node_modules)

## Skipping hooks (not recommended)

In rare cases where you need to skip pre-commit:

```bash
git commit --no-verify -m "Your message"
```

## Updating hooks

To update to the latest hook versions:

```bash
pre-commit autoupdate
```

## Troubleshooting

If hooks fail, read the error messages carefully. Common fixes:

- Let Black/Prettier auto-fix formatting issues
- Fix linting errors manually (Flake8/ESLint will point them out)
- Run `pre-commit run --all-files` to see all issues at once
