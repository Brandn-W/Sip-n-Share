# Pre-commit Setup Instructions

This project uses [pre-commit](https://pre-commit.com/) to automatically lint and format code before commits.

### 1. Install backend dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install the git hooks

```bash
pre-commit install
```

## Usage

### Automatic checks

pre-commit will **automatically run** on every `git commit`:

### Manual run

To manually run pre-commit:

```bash
pre-commit run --all-files
```

## Skipping hooks (not recommended)

In rare cases where you need to skip pre-commit:

```bash
git commit --no-verify -m "Your message"
```

## Updating hooks

```bash
pre-commit autoupdate
```
