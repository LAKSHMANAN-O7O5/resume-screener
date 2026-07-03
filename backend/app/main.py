import pdfplumber
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.matcher import match_resume_to_jd

app = FastAPI(title="Resume Screener API")

# Allow the React dev server to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def extract_pdf_text(file_bytes: bytes) -> str:
    text = ""
    with pdfplumber.open(file_bytes) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text


@app.get("/")
def health_check():
    return {"status": "ok", "message": "Resume Screener API running"}


@app.post("/match")
async def match_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
):
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF resumes are supported right now")

    import io
    file_bytes = io.BytesIO(await resume.read())

    try:
        resume_text = extract_pdf_text(file_bytes)
    except Exception as e:
        raise HTTPException(400, f"Could not read PDF: {e}")

    if not resume_text.strip():
        raise HTTPException(400, "No extractable text found in PDF (is it scanned/image-based?)")

    result = match_resume_to_jd(resume_text, job_description)
    return result
