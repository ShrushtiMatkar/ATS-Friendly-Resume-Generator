from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import spacy
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from fastapi.responses import FileResponse, JSONResponse
import PyPDF2
import io

# ATS Friendly keywords and metrics
SKILL_KEYWORDS = {
    "python", "java", "c++", "c#", "javascript", "typescript", "sql",
    "html", "css", "react", "angular", "vue", "node", "express", "django",
    "flask", "spring", "fastapi", "aws", "azure", "gcp", "docker",
    "kubernetes", "machine learning", "data analysis", "api", "rest",
    "graphql", "mongodb", "postgresql", "mysql", "redis", "git",
    "agile", "scrum", "devops", "ci/cd", "jenkins", "terraform",
    "tensorflow", "pytorch", "pandas", "numpy", "linux", "windows"
}

# Load spacy model
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Downloading spacy model...")
    import subprocess
    subprocess.check_call(["python", "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "ATS-Friendly Resume Generator API is running"}

@app.post("/analyze")
def analyze(data: dict):
    """Analyze resume against job description for ATS compatibility"""
    resume_text = data.get("resume", "")
    job_desc = data.get("job_description", "")

    if not resume_text or not job_desc:
        return {"error": "Both resume and job description are required"}

    job_doc = nlp(job_desc)
    resume_doc = nlp(resume_text)

    # Extract keywords from job description
    job_keywords = {
        token.text.lower() 
        for token in job_doc 
        if token.is_alpha and not token.is_stop and token.text.lower() in SKILL_KEYWORDS
    }
    
    # Extract keywords from resume
    resume_keywords = {
        token.text.lower()
        for token in resume_doc
        if token.is_alpha and not token.is_stop and token.text.lower() in SKILL_KEYWORDS
    }
    
    matched = job_keywords.intersection(resume_keywords)
    missing = job_keywords - matched

    score = int((len(matched) / len(job_keywords)) * 100) if job_keywords else 0
    
    return {
        "score": score,
        "matched_keywords": list(matched),
        "missing_keywords": list(missing),
        "total_job_keywords": len(job_keywords),
        "total_matched": len(matched)
    }

@app.post("/check_ats_friendly")
def check_ats_friendly(data: dict):
    """Check if resume is ATS-friendly"""
    resume_text = data.get("resume", "")
    
    if not resume_text:
        return {"error": "Resume text is required"}
    
    # Initialize checks
    checks = {
        "has_contact_info": False,
        "has_sections": False,
        "keyword_count": 0,
        "readability_score": 0,
        "formatting_issues": [],
        "ats_score": 0
    }
    
    # Check for contact information
    import re
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    phone_pattern = r'\b(?:\+?1[-.]?)?(?:\(?\d{3}\)?[-.]?)?\d{3}[-.]?\d{4}\b'
    
    checks["has_contact_info"] = bool(re.search(email_pattern, resume_text)) or bool(re.search(phone_pattern, resume_text))
    
    # Check for standard sections
    standard_sections = ["experience", "education", "skills", "summary", "certification"]
    found_sections = sum(1 for section in standard_sections if section.lower() in resume_text.lower())
    checks["has_sections"] = found_sections >= 2
    
    # Count keywords
    doc = nlp(resume_text)
    found_keywords = {
        token.text.lower()
        for token in doc
        if token.is_alpha and not token.is_stop and token.text.lower() in SKILL_KEYWORDS
    }
    checks["keyword_count"] = len(found_keywords)
    
    # Check for formatting issues
    if "@" in resume_text and "***" in resume_text:
        checks["formatting_issues"].append("Contains special characters that may not be ATS-friendly")
    if len(resume_text.split('\n')) > 50:
        checks["formatting_issues"].append("Resume might be too long (ideal: 1-2 pages)")
    if len(resume_text) < 100:
        checks["formatting_issues"].append("Resume seems too short")
    
    # Calculate readability score (0-100)
    words = len(resume_text.split())
    sentences = len(re.split(r'[.!?]+', resume_text))
    checks["readability_score"] = min(100, int((words / max(sentences, 1)) * 5))
    
    # Calculate overall ATS score
    contact_score = 25 if checks["has_contact_info"] else 0
    sections_score = 25 if checks["has_sections"] else 10
    keywords_score = min(25, checks["keyword_count"] * 2)
    formatting_score = 25 - (len(checks["formatting_issues"]) * 5)
    
    checks["ats_score"] = contact_score + sections_score + keywords_score + formatting_score
    checks["ats_score"] = max(0, min(100, checks["ats_score"]))
    
    return checks

@app.post("/generate_resume")
def generate_resume(data: dict):
    """Generate a PDF resume"""
    name = data.get("name", "User")
    email = data.get("email", "")
    phone = data.get("phone", "")
    skills = data.get("skills", [])
    experience = data.get("experience", [])
    education = data.get("education", [])
    
    file_name = f"{name.replace(' ', '_')}_resume.pdf"
    
    c = canvas.Canvas(file_name, pagesize=letter)
    width, height = letter
    
    y = height - 50
    
    # Header
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y, name)
    
    y -= 15
    c.setFont("Helvetica", 10)
    contact_info = f"{email} | {phone}"
    c.drawString(50, y, contact_info)
    
    # Skills
    y -= 30
    c.setFont("Helvetica-Bold", 11)
    c.drawString(50, y, "SKILLS")
    
    y -= 15
    c.setFont("Helvetica", 10)
    for skill in skills:
        c.drawString(70, y, f"• {skill}")
        y -= 12
    
    # Experience
    y -= 15
    c.setFont("Helvetica-Bold", 11)
    c.drawString(50, y, "EXPERIENCE")
    
    y -= 15
    c.setFont("Helvetica", 10)
    for exp in experience:
        c.drawString(70, y, f"• {exp}")
        y -= 12
    
    # Education
    y -= 15
    c.setFont("Helvetica-Bold", 11)
    c.drawString(50, y, "EDUCATION")
    
    y -= 15
    c.setFont("Helvetica", 10)
    for edu in education:
        c.drawString(70, y, f"• {edu}")
        y -= 12
    
    c.save()
    
    return FileResponse(
        path=file_name, 
        media_type='application/pdf', 
        filename=file_name
    )

@app.post("/upload_pdf")
async def upload_pdf(file: UploadFile = File(...)):
    """Extract text from uploaded PDF"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(await file.read()))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        
        return {"text": text, "pages": len(pdf_reader.pages)}
    except Exception as e:
        return {"error": f"Failed to read PDF: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
