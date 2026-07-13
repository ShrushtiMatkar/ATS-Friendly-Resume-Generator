# ATS Resume Generator - Backend Setup Guide

## Overview

The ATS Resume Generator now includes a FastAPI backend for advanced resume analysis features:
- **Check ATS Friendliness** - Analyze your resume against ATS criteria
- **Keyword Matching** - Compare your resume against job descriptions
- **PDF Extraction** - Upload PDF resumes for analysis

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## Installation Steps

### Step 1: Install Python Dependencies

Navigate to the project directory and install required packages:

```bash
cd c:\Users\hp\OneDrive\Desktop\myFolder\test
pip install -r requirements.txt
```

This installs:
- **FastAPI** - Web framework for the backend
- **Uvicorn** - ASGI server to run FastAPI
- **Spacy** - NLP library for text analysis
- **ReportLab** - PDF generation
- **PyPDF2** - PDF text extraction

### Step 2: Download Spacy Language Model

The spacy library needs a language model for NLP processing:

```bash
python -m spacy download en_core_web_sm
```

This downloads the English language model (~40 MB).

### Step 3: Start the Backend Server

Run the FastAPI backend:

```bash
python backend.py
```

You should see output similar to:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

**Important**: Keep this terminal/command window open while using the application.

### Step 4: Open the Web Interface

1. Open a web browser
2. Navigate to the project folder
3. Double-click `index.html` or open it directly in your browser
4. The application will now have full functionality including ATS checking

## Features

### Create Resume Mode
- Build resume from scratch
- Preview in real-time
- Download as PDF or HTML
- ATS-optimized formatting

### Check ATS Friendly Mode

**Two input options:**

1. **Paste Resume** - Copy and paste your resume text
   - Works with plain text from any document
   - Supports text copied from Word, Google Docs, etc.

2. **Upload PDF** - Upload a PDF resume directly
   - Extracts text automatically
   - Preserves formatting information

**Analysis Features:**

- **ATS Score (0-100)** - Overall compatibility rating
  - 80+: Excellent
  - 60-79: Good
  - 40-59: Fair
  - Below 40: Poor

- **Structure Checks**
  - Contact information detection
  - Standard section detection
  - Keyword extraction
  - Readability scoring

- **Formatting Issues**
  - Identifies formatting problems
  - Suggests improvements
  - Flags length and structure issues

- **Keyword Matching** (with job description)
  - Compare resume against job posting
  - Shows matched keywords
  - Highlights missing keywords to add
  - Provides match percentage

## Troubleshooting

### Backend Won't Start

**Error: "ModuleNotFoundError"**
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

**Error: "Port already in use"**
```bash
# The default port 8000 is taken. You can change it in backend.py
# Or kill the process using port 8000 (Windows):
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Spacy Model Issues

**Error: "Can't find model"**
```bash
# Download the model again
python -m spacy download en_core_web_sm
```

### ATS Checking Not Working

1. **Check backend is running**
   - The terminal should show "Uvicorn running on http://127.0.0.1:8000"
   - If not, run: `python backend.py`

2. **Check browser console for errors**
   - Press F12 in your browser
   - Go to "Console" tab
   - Look for error messages

3. **CORS Issues**
   - The backend has CORS enabled for all origins
   - If still having issues, check browser console

### PDF Upload Not Working

1. **Make sure PyPDF2 is installed**
   ```bash
   pip install PyPDF2 --upgrade
   ```

2. **File size limits**
   - Large PDFs may take longer to process
   - Recommended: Under 10 MB

3. **Supported PDF types**
   - Text-based PDFs work best
   - Image-based/scanned PDFs won't work

## API Endpoints

If you want to use the backend independently:

### Analyze Resume vs Job Description
```
POST /analyze
Body: {
  "resume": "resume text",
  "job_description": "job description text"
}
```

### Check ATS Friendliness
```
POST /check_ats_friendly
Body: {
  "resume": "resume text"
}
```

### Upload PDF
```
POST /upload_pdf
Body: multipart/form-data with file
```

### Generate PDF Resume
```
POST /generate_resume
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "(123) 456-7890",
  "skills": ["Python", "JavaScript"],
  "experience": ["Managed team of 5"],
  "education": ["BS Computer Science"]
}
```

## Performance Tips

1. **Keep resumes concise** - 1-2 pages work best
2. **Use standard formatting** - Plain text performs better than fancy formatting
3. **Include keywords** - The more relevant keywords, the higher your score
4. **Use standard section names** - Experience, Education, Skills, etc.

## Running on Different Machine

To access the backend from another computer:

1. Find your computer's IP address:
   ```bash
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```

2. Start backend with public access:
   ```bash
   python -c "import uvicorn; uvicorn.run('backend:app', host='0.0.0.0', port=8000)"
   ```

3. Update `script.js` on line with API_URL:
   ```javascript
   const API_URL = 'http://192.168.1.100:8000';
   ```

## Deployment

For production deployment, consider:

1. **Hosting options**
   - Heroku (free tier available)
   - AWS Lambda
   - Google Cloud Run
   - DigitalOcean

2. **Security**
   - Enable HTTPS only
   - Restrict CORS origins
   - Add rate limiting
   - Implement authentication if needed

## File Descriptions

- **backend.py** - FastAPI application with all endpoints
- **requirements.txt** - Python dependencies
- **index.html** - Frontend with mode selector
- **script.js** - Updated JavaScript with backend integration
- **styles.css** - UI styling

## Support

For issues:
1. Check error messages in browser console (F12)
2. Review backend console for server errors
3. Verify all dependencies are installed
4. Try restarting the backend

---

**Now you're ready to create and analyze ATS-friendly resumes!**
