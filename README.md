# Resume Screener

Upload a resume (PDF) + paste a job description → get a match score, matched skills, and missing skills.

## Tech Stack
- Backend: Python, FastAPI, pdfplumber, scikit-learn (TF-IDF + cosine similarity)
- Frontend: React (Vite)

## How it works
1. Extracts text from the uploaded resume PDF
2. Matches known tech skills (from `skills_data.py`) present in both resume and JD
3. Computes a keyword overlap score AND a TF-IDF cosine similarity score
4. Blends both into a final match percentage
5. Returns matched / missing / extra skills

## Setup

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend runs at http://localhost:8000
API docs auto-generated at http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at http://localhost:5173

## Next steps / ideas to extend (good for resume + interview talking points)
- [ ] Support multiple resumes → rank them against one JD
- [ ] Swap keyword matching for spaCy NER for smarter skill extraction
- [ ] Add sentence-transformers embeddings instead of plain TF-IDF for better semantic matching
- [ ] Store results in SQLite so users can see match history
- [ ] Deploy backend on Render/Railway, frontend on Vercel
- [ ] Add DOCX resume support (not just PDF)

## Project structure
```
resume-screener/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI routes
│   │   ├── matcher.py       # Core matching logic
│   │   └── skills_data.py   # Skills dictionary
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx           # Main UI
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```
