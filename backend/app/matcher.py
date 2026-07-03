import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.skills_data import SKILLS_DB


def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9+#.\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_skills(text: str) -> set:
    """Simple but effective: check which known skills appear in the text."""
    cleaned = clean_text(text)
    found = set()
    for skill in SKILLS_DB:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, cleaned):
            found.add(skill)
    return found


def compute_similarity(resume_text: str, jd_text: str) -> float:
    """TF-IDF cosine similarity between resume and JD (0-100 scale)."""
    vectorizer = TfidfVectorizer(stop_words="english")
    tfidf = vectorizer.fit_transform([resume_text, jd_text])
    score = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
    return round(score * 100, 2)


def match_resume_to_jd(resume_text: str, jd_text: str) -> dict:
    resume_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)

    matched = sorted(resume_skills & jd_skills)
    missing = sorted(jd_skills - resume_skills)
    extra = sorted(resume_skills - jd_skills)

    keyword_score = (
        round(len(matched) / len(jd_skills) * 100, 2) if jd_skills else 0.0
    )
    similarity_score = compute_similarity(resume_text, jd_text)

    # Blend: keyword overlap weighted higher since it's more interpretable
    final_score = round(0.6 * keyword_score + 0.4 * similarity_score, 2)

    return {
        "final_score": final_score,
        "keyword_score": keyword_score,
        "similarity_score": similarity_score,
        "matched_skills": matched,
        "missing_skills": missing,
        "extra_skills": extra,
    }
