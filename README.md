# Quick Notes

A small full-stack web app for saving short text notes. Type a note, click **Save**, and it appears in the list straight away (no page reload). Notes are stored in a SQLite database, so they are still there after the server restarts.

<!-- Add a screenshot: save it as docs/screenshot.png, then replace this line with: ![Screenshot](docs/screenshot.png) -->

## Built with
Python, Flask, SQLite, HTML, CSS, JavaScript (fetch)

## Features
- Save notes (up to 1000 characters; spaces at both ends are trimmed)
- Notes listed newest first
- Empty or invalid notes are refused with a clear message (HTTP 400)
- Data stored in `notes.db` (created automatically next to `app.py`)
- SQL uses `?` placeholders (no SQL injection); notes are shown with `textContent` (no HTML injection)

## Run it on your computer
Requirements: Python 3.10 or newer.

Windows (PowerShell):
```
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```
macOS / Linux:
```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```
Open http://127.0.0.1:5000 (if the port is busy, set `PORT=5001` before starting).

## API
| Method | Path | What it does |
|---|---|---|
| GET | `/notes` | All notes, newest first (200) |
| POST | `/notes` | Save a note: `{"text": "..."}` (201, or 400 with `{"error": "..."}`) |

Full details: [docs/api_contract.md](docs/api_contract.md). Timestamps (`created_at`) are stored by SQLite in **UTC** and shown as they are, labelled "(UTC)".

How a click on Save becomes a note on the page: [docs/request_flow.png](docs/request_flow.png)

## How I tested it
Start the server, then in another terminal:
```
python check_notes.py
```
Restart the server and run:
```
python check_notes.py --after-restart
```
Result:
```
PASS  GET /notes answers 200 with a JSON list
PASS  POST /notes with empty text is refused with 400
PASS  POST /notes with only spaces is refused with 400
PASS  POST /notes with no text field is refused with 400
PASS  POST /notes with a number instead of text is refused with 400
PASS  POST /notes with a body that is not JSON is refused with 400
PASS  POST /notes with text is accepted (200 or 201)
PASS  POST /notes replies 201 with the saved note (api_contract.md)
PASS  both new notes are in GET /notes
PASS  newest first: the second note comes before the first
PASS  every note has id, text and created_at

PASS  the note saved before the restart is still there
```
Manual curl / PowerShell tests are in [docs/curl_tests.md](docs/curl_tests.md).

## Project structure
```
app.py             Flask server and API routes
requirements.txt   Python dependency (Flask)
check_notes.py     Test script for the running server
static/            index.html, app.js, style.css
docs/              API contract, curl tests, request flow diagram
```

## What I learned
- Building a REST API with Flask and returning the right status codes (201, 400)
- Using SQLite safely with parameterised queries and committing changes
- Calling an API from the browser with `fetch()` and updating the page without reloading
- Validating input on the server, not only in the browser

## Credits
Starter files, API contract and checker script by VirtualWorks (internship practice material).
