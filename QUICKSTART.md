# ATS Resume Generator - Quick Start Guide

## Files Overview

- **index.html** - Main application interface with mode selector
- **styles.css** - Styling and layout (ATS-optimized resume format)
- **script.js** - JavaScript logic for both modes
- **backend.py** - FastAPI backend for advanced analysis
- **requirements.txt** - Python dependencies
- **README.md** - Detailed documentation and best practices
- **BACKEND_SETUP.md** - Backend installation and setup guide
- **QUICKSTART.md** - This file

## Getting Started (Quick Version)

### Step 1: Set Up Backend (Optional but Recommended)

To use the ATS checking feature, you need to run the backend:

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Download language model
python -m spacy download en_core_web_sm

# 3. Start the backend
python backend.py
```

Keep the backend running in a terminal window while using the application.

### Step 2: Open the Application
- Double-click `index.html` or open it in your browser
- No additional setup needed for create mode!

### Step 3: Choose Your Task

#### **Option 1: Create a Resume** (No backend needed)
1. Click "📝 Create Resume" button
2. Fill in your information
3. Click "Generate Resume"
4. Download as PDF or HTML

#### **Option 2: Check ATS Friendliness** (Backend required)
1. Click "✅ Check ATS Friendly" button
2. Choose input method:
   - **Paste Resume**: Copy and paste your resume text
   - **Upload PDF**: Select a PDF file
3. (Optional) Paste a job description to compare keywords
4. Click "Analyze Resume"
5. Review your ATS score and recommendations

## Feature Highlights

### Create Mode
- Dynamic form sections (Add/remove entries)
- Live preview updates
- Download as PDF or HTML
- ATS-optimized formatting
- No backend required

### Check ATS Mode (NEW!)
- **Paste or Upload**: Two input methods
- **PDF Support**: Extract text from PDF files
- **ATS Score**: Get a 0-100 compatibility score
- **Structure Analysis**: Check for missing elements
- **Keyword Detection**: Find industry keywords
- **Job Matching**: Compare against job descriptions
- **Detailed Recommendations**: Get specific suggestions

## Step-by-Step: Create a Resume

1. **Personal Information**
   - Enter name, email, phone
   - Add location, website, LinkedIn (optional)

2. **Professional Summary** (Optional)
   - Brief 2-3 sentence overview
   - Highlight key strengths

3. **Add Work Experience**
   - Company, job title, location, dates
   - Add responsibilities (one per line)
   - Click "+ Add Experience" for more jobs

4. **Add Education**
   - School name, degree, field of study
   - Graduation date and GPA (optional)
   - Click "+ Add Education" for more degrees

5. **Add Skills**
   - Enter comma-separated skills
   - Example: "Python, JavaScript, Project Management"

6. **Add Certifications** (Optional)
   - Certification name, organization, date
   - Click "+ Add Certification" for more

7. **Generate & Download**
   - Click "Generate Resume"
   - View preview on the right
   - Download as PDF or HTML

## Step-by-Step: Check ATS Friendliness

### Method 1: Paste Resume
1. Click "✅ Check ATS Friendly"
2. Make sure "Paste Resume" tab is selected
3. Copy your resume from Word/Google Docs
4. Paste into the text area
5. (Optional) Paste job description
6. Click "Analyze Resume"

### Method 2: Upload PDF
1. Click "✅ Check ATS Friendly"
2. Click "Upload PDF" tab
3. Click file input and select your resume.pdf
4. Text will automatically extract
5. (Optional) Paste job description
6. Click "Analyze Resume"

### Understanding Your Results

**ATS Score Ranges:**
- 🟢 80-100: Excellent - Ready to submit!
- 🔵 60-79: Good - Minor improvements recommended
- 🟠 40-59: Fair - Several improvements needed
- 🔴 Below 40: Poor - Major overhaul recommended

**Key Metrics:**
- **Contact Info**: Email and phone detected
- **Sections**: Standard resume sections found
- **Keywords**: Industry-relevant terms identified
- **Match Score**: How well resume matches job (if provided)

**Color-Coded Suggestions:**
- ✅ Green: Positive findings
- ⚠️ Yellow: Warnings/issues to address
- ✗ Red: Critical issues to fix

## Common Questions

### Q: Do I need the backend to create a resume?
**A:** No! The Create mode works completely offline. Backend is only for ATS checking.

### Q: Where should I place the files?
**A:** All files should be in the same folder: `c:\Users\hp\OneDrive\Desktop\myFolder\test\`

### Q: Can I edit a downloaded resume?
**A:** 
- **PDF**: Most PDF editors can open it
- **HTML**: Open in any text editor and modify

### Q: What if I don't want to use ATS checking?
**A:** Just use the Create Resume mode - it works standalone!

### Q: How accurate is the ATS score?
**A:** The score is based on industry best practices. It's a good indicator but not 100% guarantee.

## Tips & Tricks

### Resume Creation
- Use action verbs: "Managed", "Developed", "Implemented"
- Include numbers/metrics: "Increased revenue by 25%"
- Keep it concise: 1-2 pages maximum
- Tailor to each job posting

### ATS Checking
- Copy from Word/Google Docs for best results
- Include keywords from job description
- Use standard section names
- Avoid special formatting

### Combining Both
1. Create your resume in Create mode
2. Download as HTML
3. Copy the preview text
4. Paste into Check mode to verify ATS compatibility
5. Make improvements if needed

## Troubleshooting

**Backend not connecting?**
- Make sure you ran `python backend.py`
- Check that Python terminal is still open
- Try refreshing the browser (F5)

**Can't download files?**
- Check browser download settings
- Try a different browser
- Ensure you have write permissions

**Resume preview looks wrong?**
- Click "Generate Resume" button
- Try different browsers (Chrome, Firefox, Safari)

**PDF upload fails?**
- File must be under 10 MB
- Use text-based PDFs (not scanned images)
- Try copying text instead

## System Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3.8+ (for backend, optional)
- Internet connection (not required after initial load)

## File Sizes

- HTML application: ~25 KB
- CSS styling: ~12 KB
- JavaScript logic: ~25 KB
- Backend: ~15 KB
- **Total: ~80 KB** - Very lightweight!

## Privacy & Security

✅ **All data stays on your computer**
✅ **No cloud storage or uploading**
✅ **No tracking or analytics**
✅ **Completely free**
✅ **No account required**

## Next Steps

1. **Create your first resume** - Use Create mode
2. **Set up backend** - Follow BACKEND_SETUP.md for ATS checking
3. **Analyze your resume** - Use Check ATS Friendly mode
4. **Make improvements** - Follow recommendations
5. **Download and submit** - Share your ATS-friendly resume!

---

**Ready to create your ATS-friendly resume? Open index.html now!**

For more details, see:
- README.md - Comprehensive guide
- BACKEND_SETUP.md - Backend setup instructions
