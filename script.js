// Global data structure
let resumeData = {
    personalInfo: {},
    summary: '',
    experience: [],
    education: [],
    skills: [],
    certifications: []
};

// Current mode
let currentMode = 'create';

// API base URL (change this if running backend on different server)
const API_URL = 'http://localhost:8000';
const SKILL_KEYWORDS = new Set([
    'python', 'java', 'c++', 'c#', 'javascript', 'typescript', 'sql',
    'html', 'css', 'react', 'angular', 'vue', 'node', 'express', 'django',
    'flask', 'spring', 'fastapi', 'aws', 'azure', 'gcp', 'docker',
    'kubernetes', 'machine learning', 'data analysis', 'api', 'rest',
    'graphql', 'mongodb', 'postgresql', 'mysql', 'redis', 'git',
    'agile', 'scrum', 'devops', 'ci/cd', 'jenkins', 'terraform',
    'tensorflow', 'pytorch', 'pandas', 'numpy', 'linux', 'windows'
]);

function isBackendAvailable() {
    return fetch(`${API_URL}/`).then(res => res.ok).catch(() => false);
}

function localCheckAtsFriendly(resumeText) {
    const checks = {
        has_contact_info: false,
        has_sections: false,
        keyword_count: 0,
        readability_score: 0,
        formatting_issues: [],
        ats_score: 0
    };

    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
    const phonePattern = /\b(?:\+?1[-.]?)?(?:\(?\d{3}\)?[-.]?)?\d{3}[-.]?\d{4}\b/;

    checks.has_contact_info = emailPattern.test(resumeText) || phonePattern.test(resumeText);

    const standardSections = ['experience', 'education', 'skills', 'summary', 'certification'];
    const foundSections = standardSections.filter(section => resumeText.toLowerCase().includes(section)).length;
    checks.has_sections = foundSections >= 2;

    const tokens = resumeText
        .toLowerCase()
        .split(/\W+/)
        .filter(word => word && !['the','and','for','with','that','from','this','were','years','year'].includes(word));

    const foundKeywords = new Set(tokens.filter(word => SKILL_KEYWORDS.has(word)));
    checks.keyword_count = foundKeywords.size;

    if (resumeText.includes('@') && resumeText.includes('***')) {
        checks.formatting_issues.push('Contains special characters that may not be ATS-friendly');
    }
    if (resumeText.split('\n').length > 50) {
        checks.formatting_issues.push('Resume might be too long (ideal: 1-2 pages)');
    }
    if (resumeText.length < 100) {
        checks.formatting_issues.push('Resume seems too short');
    }

    const words = tokens.length;
    const sentences = Math.max(1, resumeText.split(/[.!?]+/).filter(Boolean).length);
    checks.readability_score = Math.min(100, Math.round((words / sentences) * 5));

    const contactScore = checks.has_contact_info ? 25 : 0;
    const sectionsScore = checks.has_sections ? 25 : 10;
    const keywordsScore = Math.min(25, checks.keyword_count * 2);
    const formattingScore = 25 - (checks.formatting_issues.length * 5);
    checks.ats_score = Math.max(0, Math.min(100, contactScore + sectionsScore + keywordsScore + formattingScore));

    return checks;
}

function localAnalyzeResume(resumeText, jobDescription) {
    const jobKeywords = new Set(
        jobDescription
            .toLowerCase()
            .split(/\W+/)
            .filter(word => SKILL_KEYWORDS.has(word))
    );
    const resumeKeywords = new Set(
        resumeText
            .toLowerCase()
            .split(/\W+/)
            .filter(word => SKILL_KEYWORDS.has(word))
    );

    const matchedKeywords = [...jobKeywords].filter(word => resumeKeywords.has(word));
    const missingKeywords = [...jobKeywords].filter(word => !resumeKeywords.has(word));
    const score = jobKeywords.size ? Math.round((matchedKeywords.length / jobKeywords.size) * 100) : 0;

    return {
        score,
        matched_keywords: matchedKeywords,
        missing_keywords: missingKeywords,
        total_job_keywords: jobKeywords.size,
        total_matched: matchedKeywords.length
    };
}

// Toast Notification System
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, duration);
}

// Show Loading State
function setLoading(elementId, isLoading, text = '') {
    const element = document.getElementById(elementId);
    if (isLoading) {
        const originalText = element.textContent;
        element.setAttribute('data-original-text', originalText);
        element.disabled = true;
        element.innerHTML = `<span class="loader"></span>${text || 'Loading...'}`;
    } else {
        const originalText = element.getAttribute('data-original-text') || element.textContent;
        element.textContent = originalText;
        element.disabled = false;
    }
}

// Show Alert Message
function showAlert(elementId, message, type = 'info') {
    const container = document.getElementById(elementId);
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `<strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}`;
    
    // Remove existing alerts
    const existingAlerts = container.querySelectorAll('.alert');
    existingAlerts.forEach(a => a.remove());
    
    container.insertBefore(alert, container.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}

// Validate Form
function validateResumeForm() {
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    
    const errors = [];
    if (!fullName) errors.push('Full name is required');
    if (!email) errors.push('Email is required');
    if (email && !email.includes('@')) errors.push('Valid email is required');
    if (!phone) errors.push('Phone number is required');
    
    return errors;
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    addExperience();
    addEducation();
});

// Mode Switching
function switchMode(mode) {
    currentMode = mode;
    
    // Update buttons
    document.getElementById('createBtn').classList.toggle('active', mode === 'create');
    document.getElementById('checkBtn').classList.toggle('active', mode === 'check');
    
    // Update sections
    document.getElementById('createMode').classList.toggle('hidden', mode !== 'create');
    document.getElementById('checkMode').classList.toggle('hidden', mode !== 'check');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Input Method Switching
function switchInputMethod(method, event) {
    document.getElementById('pasteMethod').classList.toggle('hidden', method !== 'paste');
    document.getElementById('uploadMethod').classList.toggle('hidden', method !== 'upload');
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

// Handle PDF Upload
async function handlePDFUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Show loading state
    const resumeText = document.getElementById('resumeText');
    resumeText.value = 'Extracting text from PDF...';
    resumeText.disabled = true;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch(`${API_URL}/upload_pdf`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.error) {
            resumeText.value = `Error: ${result.error}`;
        } else {
            resumeText.value = result.text;
            switchInputMethod('paste'); // Switch to paste view
        }
    } catch (error) {
        resumeText.value = `Error uploading file: ${error.message}`;
    } finally {
        resumeText.disabled = false;
    }
}

// Analyze Resume for ATS Friendliness
async function analyzeResume() {
    const resumeText = document.getElementById('resumeText').value.trim();
    const jobDescription = document.getElementById('jobDescription').value.trim();
    const resultsDiv = document.getElementById('analysisResults');
    
    if (!resumeText) {
        showToast('Please paste or upload your resume first', 'warning');
        return;
    }
    
    resultsDiv.innerHTML = '<p style="text-align: center; color: #999;"><span class="loader"></span>Analyzing your resume...</p>';
    
    try {
        // Check ATS friendliness
        const atsResponse = await fetch(`${API_URL}/check_ats_friendly`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ resume: resumeText })
        });
        
        if (!atsResponse.ok) {
            throw new Error('Backend response error');
        }
        const atsData = await atsResponse.json();
        
        let html = '<div class="ats-score-container">';
        
        // Add score circle
        let scoreClass = 'poor';
        if (atsData.ats_score >= 80) scoreClass = 'excellent';
        else if (atsData.ats_score >= 60) scoreClass = 'good';
        else if (atsData.ats_score >= 40) scoreClass = 'fair';
        
        html += `<div class="ats-score-circle ${scoreClass}">${atsData.ats_score}</div>`;
        html += `<div class="ats-score-label">ATS Friendliness Score</div>`;
        html += '</div>';
        
        // Add checks
        html += '<div class="analysis-section">';
        html += '<h4>Resume Structure Checks</h4>';
        
        html += `<div class="analysis-item ${atsData.has_contact_info ? '' : 'negative'}">`;
        html += `Contact Information: ${atsData.has_contact_info ? 'Found' : 'Missing'} (Email/Phone)`;
        html += '</div>';
        
        html += `<div class="analysis-item ${atsData.has_sections ? '' : 'negative'}">`;
        html += `Standard Sections: ${atsData.has_sections ? 'Found' : 'Missing'} (Experience, Education, Skills)`;
        html += '</div>';
        
        html += `<div class="analysis-item">Keywords Found: ${atsData.keyword_count}</div>`;
        html += `<div class="analysis-item">Readability Score: ${atsData.readability_score}/100</div>`;
        
        html += '</div>';
        
        // Formatting issues
        if (atsData.formatting_issues.length > 0) {
            html += '<div class="analysis-section">';
            html += '<h4>⚠️ Formatting Issues</h4>';
            atsData.formatting_issues.forEach(issue => {
                html += `<div class="analysis-item warning">${issue}</div>`;
            });
            html += '</div>';
        }
        
        // Job Description Analysis
        if (jobDescription) {
            let matchData;
            const matchResponse = await fetch(`${API_URL}/analyze`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    resume: resumeText,
                    job_description: jobDescription 
                })
            });

            if (!matchResponse.ok) {
                matchData = localAnalyzeResume(resumeText, jobDescription);
            } else {
                matchData = await matchResponse.json();
            }
            
            html += '<div class="analysis-section">';
            html += '<h4>Keyword Matching Results</h4>';
            html += `<div class="analysis-item">Overall Match Score: ${matchData.score}%</div>`;
            html += `<div class="analysis-item">Matched Keywords: ${matchData.total_matched} / ${matchData.total_job_keywords}</div>`;
            
            if (matchData.matched_keywords.length > 0) {
                html += '<div style="margin-top: 10px;"><strong>Matched Keywords:</strong><div class="keyword-list">';
                matchData.matched_keywords.forEach(keyword => {
                    html += `<span class="keyword-tag matched">${keyword}</span>`;
                });
                html += '</div></div>';
            }
            
            if (matchData.missing_keywords.length > 0) {
                html += '<div style="margin-top: 10px;"><strong>Missing Keywords (add these to improve match):</strong><div class="keyword-list">';
                matchData.missing_keywords.forEach(keyword => {
                    html += `<span class="keyword-tag missing">${keyword}</span>`;
                });
                html += '</div></div>';
            }
            
            html += '</div>';
        }
        
        // Recommendations
        html += '<div class="analysis-section">';
        html += '<h4>✅ Recommendations</h4>';
        
        const recommendations = [];
        if (!atsData.has_contact_info) recommendations.push('Add clear contact information (email and phone)');
        if (!atsData.has_sections) recommendations.push('Add standard sections like Experience, Education, and Skills');
        if (atsData.keyword_count < 5) recommendations.push('Include more industry-specific keywords');
        if (atsData.formatting_issues.length > 0) recommendations.push('Fix the formatting issues mentioned above');
        if (jobDescription && matchResponse.ok) recommendations.push('Try to incorporate more keywords from the job description');
        
        if (recommendations.length === 0) {
            recommendations.push('Your resume looks great! It should pass most ATS systems.');
        }
        
        recommendations.forEach(rec => {
            html += `<div class="analysis-item">${rec}</div>`;
        });
        
        html += '</div>';
        
        resultsDiv.innerHTML = html;
        showToast('Resume analysis completed!', 'success');
    } catch (error) {
        const fallbackData = localCheckAtsFriendly(resumeText);
        let html = '<div class="ats-score-container">';
        let scoreClass = 'poor';
        if (fallbackData.ats_score >= 80) scoreClass = 'excellent';
        else if (fallbackData.ats_score >= 60) scoreClass = 'good';
        else if (fallbackData.ats_score >= 40) scoreClass = 'fair';

        html += `<div class="ats-score-circle ${scoreClass}">${fallbackData.ats_score}</div>`;
        html += `<div class="ats-score-label">ATS Friendliness Score</div>`;
        html += '</div>';
        html += '<div class="analysis-section">';
        html += '<h4>Resume Structure Checks</h4>';
        html += `<div class="analysis-item ${fallbackData.has_contact_info ? '' : 'negative'}">Contact Information: ${fallbackData.has_contact_info ? 'Found' : 'Missing'} (Email/Phone)</div>`;
        html += `<div class="analysis-item ${fallbackData.has_sections ? '' : 'negative'}">Standard Sections: ${fallbackData.has_sections ? 'Found' : 'Missing'} (Experience, Education, Skills)</div>`;
        html += `<div class="analysis-item">Keywords Found: ${fallbackData.keyword_count}</div>`;
        html += `<div class="analysis-item">Readability Score: ${fallbackData.readability_score}/100</div>`;
        html += '</div>';

        if (fallbackData.formatting_issues.length > 0) {
            html += '<div class="analysis-section">';
            html += '<h4>⚠️ Formatting Issues</h4>';
            fallbackData.formatting_issues.forEach(issue => {
                html += `<div class="analysis-item warning">${issue}</div>`;
            });
            html += '</div>';
        }

        if (jobDescription) {
            const matchData = localAnalyzeResume(resumeText, jobDescription);
            html += '<div class="analysis-section">';
            html += '<h4>Keyword Matching Results</h4>';
            html += `<div class="analysis-item">Overall Match Score: ${matchData.score}%</div>`;
            html += `<div class="analysis-item">Matched Keywords: ${matchData.total_matched} / ${matchData.total_job_keywords}</div>`;
            if (matchData.matched_keywords.length > 0) {
                html += '<div style="margin-top: 10px;"><strong>Matched Keywords:</strong><div class="keyword-list">';
                matchData.matched_keywords.forEach(keyword => {
                    html += `<span class="keyword-tag matched">${keyword}</span>`;
                });
                html += '</div></div>';
            }
            if (matchData.missing_keywords.length > 0) {
                html += '<div style="margin-top: 10px;"><strong>Missing Keywords (add these to improve match):</strong><div class="keyword-list">';
                matchData.missing_keywords.forEach(keyword => {
                    html += `<span class="keyword-tag missing">${keyword}</span>`;
                });
                html += '</div></div>';
            }
            html += '</div>';
        }

        html += '<div class="analysis-section">';
        html += '<h4>✅ Recommendations</h4>';
        const recommendations = [];
        if (!fallbackData.has_contact_info) recommendations.push('Add clear contact information (email and phone)');
        if (!fallbackData.has_sections) recommendations.push('Add standard sections like Experience, Education, and Skills');
        if (fallbackData.keyword_count < 5) recommendations.push('Include more industry-specific keywords');
        if (fallbackData.formatting_issues.length > 0) recommendations.push('Fix the formatting issues mentioned above');
        if (jobDescription) recommendations.push('If you want richer matching, start the backend and try again');
        if (recommendations.length === 0) {
            recommendations.push('Your resume looks great! It should pass most ATS systems.');
        }
        recommendations.forEach(rec => {
            html += `<div class="analysis-item">${rec}</div>`;
        });
        html += '</div>';

        resultsDiv.innerHTML = html;
        showToast('Backend not available. Local analysis used instead.', 'warning');
    }
}

// Reset Check Form
function resetCheckForm() {
    if (confirm('Clear all content?')) {
        document.getElementById('resumeText').value = '';
        document.getElementById('jobDescription').value = '';
        document.getElementById('pdfFile').value = '';
        document.getElementById('analysisResults').innerHTML = '<p style="text-align: center; color: #999;">Analysis results will appear here</p>';
        showToast('Form cleared successfully', 'success');
    }
}

// Export Analysis Results
function exportAnalysisResults() {
    const resultsDiv = document.getElementById('analysisResults');
    const text = resultsDiv.innerText;
    
    if (!text || text.includes('Analysis results will appear')) {
        showToast('No results to export. Please analyze first.', 'warning');
        return;
    }
    
    const fileName = `ATS_Analysis_${new Date().toISOString().split('T')[0]}.txt`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Results exported successfully!', 'success');
}

// Add Experience Entry
function addExperience() {
    const container = document.getElementById('experienceContainer');
    const index = container.children.length;
    
    const html = `
        <div class="entry-block" id="exp-${index}">
            <button type="button" class="btn-remove" onclick="removeEntry('exp-${index}')">Remove</button>
            <div class="form-group">
                <label>Company Name</label>
                <input type="text" class="exp-company" placeholder="Company Name">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Job Title</label>
                    <input type="text" class="exp-title" placeholder="Job Title">
                </div>
                <div class="form-group">
                    <label>Location</label>
                    <input type="text" class="exp-location" placeholder="City, State">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="month" class="exp-start">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="month" class="exp-end">
                </div>
            </div>
            <div class="form-group">
                <label>Currently Working Here</label>
                <input type="checkbox" class="exp-current">
            </div>
            <div class="form-group">
                <label>Responsibilities (one per line)</label>
                <textarea class="exp-description" placeholder="Managed team of 5 developers&#10;Led project that increased revenue by 25%&#10;Implemented best practices for code quality"></textarea>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', html);
}

// Add Education Entry
function addEducation() {
    const container = document.getElementById('educationContainer');
    const index = container.children.length;
    
    const html = `
        <div class="entry-block" id="edu-${index}">
            <button type="button" class="btn-remove" onclick="removeEntry('edu-${index}')">Remove</button>
            <div class="form-group">
                <label>School/University</label>
                <input type="text" class="edu-school" placeholder="School Name">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Degree</label>
                    <input type="text" class="edu-degree" placeholder="Bachelor of Science">
                </div>
                <div class="form-group">
                    <label>Field of Study</label>
                    <input type="text" class="edu-field" placeholder="Computer Science">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Graduation Date</label>
                    <input type="month" class="edu-graduation">
                </div>
                <div class="form-group">
                    <label>GPA (Optional)</label>
                    <input type="text" class="edu-gpa" placeholder="3.8">
                </div>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', html);
}

// Add Certification Entry
function addCertification() {
    const container = document.getElementById('certificationContainer');
    const index = container.children.length;
    
    const html = `
        <div class="entry-block" id="cert-${index}">
            <button type="button" class="btn-remove" onclick="removeEntry('cert-${index}')">Remove</button>
            <div class="form-group">
                <label>Certification Name</label>
                <input type="text" class="cert-name" placeholder="AWS Certified Solutions Architect">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Issuing Organization</label>
                    <input type="text" class="cert-org" placeholder="Amazon Web Services">
                </div>
                <div class="form-group">
                    <label>Date Obtained</label>
                    <input type="month" class="cert-date">
                </div>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', html);
}

// Remove Entry
function removeEntry(id) {
    const element = document.getElementById(id);
    if (element) {
        element.remove();
    }
}

// Format Date
function formatDate(monthInput) {
    if (!monthInput) return '';
    const date = new Date(monthInput + '-01');
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
}

// Collect Form Data
function collectFormData() {
    // Personal Info
    resumeData.personalInfo = {
        fullName: document.getElementById('fullName').value || 'Your Name',
        email: document.getElementById('email').value || 'your.email@example.com',
        phone: document.getElementById('phone').value || '(123) 456-7890',
        location: document.getElementById('location').value || '',
        website: document.getElementById('website').value || '',
        linkedIn: document.getElementById('linkedIn').value || ''
    };

    // Summary
    resumeData.summary = document.getElementById('summary').value || '';

    // Experience
    resumeData.experience = [];
    document.querySelectorAll('#experienceContainer .entry-block').forEach(block => {
        const exp = {
            company: block.querySelector('.exp-company').value,
            title: block.querySelector('.exp-title').value,
            location: block.querySelector('.exp-location').value,
            start: block.querySelector('.exp-start').value,
            end: block.querySelector('.exp-end').value,
            current: block.querySelector('.exp-current').checked,
            description: block.querySelector('.exp-description').value
        };
        if (exp.company || exp.title) {
            resumeData.experience.push(exp);
        }
    });

    // Education
    resumeData.education = [];
    document.querySelectorAll('#educationContainer .entry-block').forEach(block => {
        const edu = {
            school: block.querySelector('.edu-school').value,
            degree: block.querySelector('.edu-degree').value,
            field: block.querySelector('.edu-field').value,
            graduation: block.querySelector('.edu-graduation').value,
            gpa: block.querySelector('.edu-gpa').value
        };
        if (edu.school || edu.degree) {
            resumeData.education.push(edu);
        }
    });

    // Skills
    const skillsText = document.getElementById('skills').value;
    resumeData.skills = skillsText ? skillsText.split(',').map(s => s.trim()).filter(s => s) : [];

    // Certifications
    resumeData.certifications = [];
    document.querySelectorAll('#certificationContainer .entry-block').forEach(block => {
        const cert = {
            name: block.querySelector('.cert-name').value,
            org: block.querySelector('.cert-org').value,
            date: block.querySelector('.cert-date').value
        };
        if (cert.name) {
            resumeData.certifications.push(cert);
        }
    });
}

// Generate Resume HTML
function generateResumeHTML() {
    collectFormData();
    const { personalInfo, summary, experience, education, skills, certifications } = resumeData;
    
    let html = '<div class="resume-header">';
    html += `<div class="resume-name">${personalInfo.fullName}</div>`;
    
    // Contact info
    let contactInfo = [];
    if (personalInfo.email) contactInfo.push(personalInfo.email);
    if (personalInfo.phone) contactInfo.push(personalInfo.phone);
    if (personalInfo.location) contactInfo.push(personalInfo.location);
    if (personalInfo.website) contactInfo.push(personalInfo.website);
    if (personalInfo.linkedIn) contactInfo.push(personalInfo.linkedIn);
    
    html += `<div class="resume-contact">${contactInfo.join(' | ')}</div>`;
    html += '</div>';

    // Professional Summary
    if (summary) {
        html += '<div class="resume-section">';
        html += '<div class="resume-section-title">Professional Summary</div>';
        html += `<div>${summary}</div>`;
        html += '</div>';
    }

    // Experience
    if (experience.length > 0) {
        html += '<div class="resume-section">';
        html += '<div class="resume-section-title">Work Experience</div>';
        
        experience.forEach(exp => {
            html += '<div class="resume-entry">';
            html += `<div class="resume-entry-header">${exp.title}${exp.company ? ' - ' + exp.company : ''}</div>`;
            
            let dateRange = '';
            if (exp.start) {
                dateRange = formatDate(exp.start);
                if (exp.current) {
                    dateRange += ' - Present';
                } else if (exp.end) {
                    dateRange += ' - ' + formatDate(exp.end);
                }
            }
            if (exp.location) dateRange += (dateRange ? ' | ' : '') + exp.location;
            
            if (dateRange) {
                html += `<div class="resume-entry-subheader">${dateRange}</div>`;
            }
            
            if (exp.description) {
                html += '<div class="resume-entry-description"><ul>';
                exp.description.split('\n').forEach(line => {
                    if (line.trim()) {
                        html += `<li>${line.trim()}</li>`;
                    }
                });
                html += '</ul></div>';
            }
            html += '</div>';
        });
        
        html += '</div>';
    }

    // Education
    if (education.length > 0) {
        html += '<div class="resume-section">';
        html += '<div class="resume-section-title">Education</div>';
        
        education.forEach(edu => {
            html += '<div class="resume-entry">';
            const degreeField = edu.degree ? (edu.field ? `${edu.degree} in ${edu.field}` : edu.degree) : edu.field;
            html += `<div class="resume-entry-header">${degreeField}${edu.school ? ' - ' + edu.school : ''}</div>`;
            
            let eduInfo = [];
            if (edu.graduation) eduInfo.push(formatDate(edu.graduation));
            if (edu.gpa) eduInfo.push(`GPA: ${edu.gpa}`);
            
            if (eduInfo.length > 0) {
                html += `<div class="resume-entry-subheader">${eduInfo.join(' | ')}</div>`;
            }
            html += '</div>';
        });
        
        html += '</div>';
    }

    // Skills
    if (skills.length > 0) {
        html += '<div class="resume-section">';
        html += '<div class="resume-section-title">Skills</div>';
        html += '<div class="skills-list">';
        html += skills.join(', ');
        html += '</div>';
        html += '</div>';
    }

    // Certifications
    if (certifications.length > 0) {
        html += '<div class="resume-section">';
        html += '<div class="resume-section-title">Certifications</div>';
        
        certifications.forEach(cert => {
            html += '<div class="resume-entry">';
            html += `<div class="resume-entry-header">${cert.name}</div>`;
            
            let certInfo = [];
            if (cert.org) certInfo.push(cert.org);
            if (cert.date) certInfo.push(formatDate(cert.date));
            
            if (certInfo.length > 0) {
                html += `<div class="resume-entry-subheader">${certInfo.join(' | ')}</div>`;
            }
            html += '</div>';
        });
        
        html += '</div>';
    }

    return html;
}

// Generate Resume
function generateResume() {
    const errors = validateResumeForm();
    
    if (errors.length > 0) {
        showToast(errors[0], 'error');
        return;
    }
    
    try {
        const resumeHTML = generateResumeHTML();
        document.getElementById('resumePreview').innerHTML = resumeHTML;
        showToast('Resume generated successfully!', 'success');
    } catch (error) {
        showToast('Error generating resume: ' + error.message, 'error');
    }
}

// Download PDF
function downloadPDF() {
    const errors = validateResumeForm();
    if (errors.length > 0) {
        showToast('Please complete all required resume fields before downloading PDF.', 'warning');
        return;
    }

    setLoading('btnPDF', true, 'Generating PDF...');

    setTimeout(() => {
        try {
            const resumeHTML = generateResumeHTML();
            const preview = document.getElementById('resumePreview');
            preview.innerHTML = resumeHTML;

            const opt = {
                margin: 10,
                filename: 'resume.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: { mode: ['css', 'legacy'] }
            };

            html2pdf().set(opt).from(preview).save().then(() => {
                showToast('PDF downloaded successfully!', 'success');
                setLoading('btnPDF', false);
            }).catch(error => {
                showToast('Error downloading PDF: ' + error.message, 'error');
                setLoading('btnPDF', false);
            });
        } catch (error) {
            showToast('Error downloading PDF: ' + error.message, 'error');
            setLoading('btnPDF', false);
        }
    }, 500);
}

// Download HTML
function downloadHTML() {
    const errors = validateResumeForm();
    if (errors.length > 0) {
        showToast('Please complete all required resume fields before downloading HTML.', 'warning');
        return;
    }

    try {
        const resumeHTML = generateResumeHTML();
        
        const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${resumeData.personalInfo.fullName} - Resume</title>
    <style>
        body {
            font-family: Calibri, Arial, sans-serif;
            line-height: 1.5;
            color: #333;
            max-width: 8.5in;
            margin: 0 auto;
            padding: 0.5in;
        }
        .resume-header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 1px solid #000;
            padding-bottom: 10px;
        }
        .resume-name {
            font-size: 16pt;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .resume-contact {
            font-size: 10pt;
            margin-bottom: 5px;
        }
        .resume-section {
            margin-bottom: 15px;
        }
        .resume-section-title {
            font-size: 12pt;
            font-weight: bold;
            margin-bottom: 10px;
            border-bottom: 1px solid #000;
            padding-bottom: 5px;
            text-transform: uppercase;
        }
        .resume-entry {
            margin-bottom: 12px;
        }
        .resume-entry-header {
            font-weight: bold;
            margin-bottom: 3px;
        }
        .resume-entry-subheader {
            font-style: italic;
            font-size: 10pt;
            margin-bottom: 3px;
            color: #555;
        }
        .resume-entry-description {
            font-size: 10pt;
            margin-left: 20px;
        }
        .resume-entry-description ul {
            margin: 5px 0 5px 20px;
            padding-left: 20px;
        }
        .resume-entry-description li {
            margin-bottom: 3px;
        }
        .skills-list {
            font-size: 10pt;
            line-height: 1.6;
        }
        @media print {
            body {
                margin: 0;
                padding: 0.5in;
            }
        }
    </style>
</head>
<body>
    ${resumeHTML}
</body>
</html>`;

    const blob = new Blob([fullHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
        a.download = resumeData.personalInfo.fullName.replace(/\s+/g, '_') + '_resume.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('HTML downloaded successfully!', 'success');
    } catch (error) {
        showToast('Error downloading HTML: ' + error.message, 'error');
    }
}

// Reset Form
function resetForm() {
    if (confirm('Are you sure you want to clear the form?')) {
        try {
            document.getElementById('fullName').value = '';
            document.getElementById('email').value = '';
            document.getElementById('phone').value = '';
            document.getElementById('location').value = '';
            document.getElementById('website').value = '';
            document.getElementById('linkedIn').value = '';
            document.getElementById('summary').value = '';
            document.getElementById('skills').value = '';
            
            // Clear all dynamic sections
            document.getElementById('experienceContainer').innerHTML = '';
            document.getElementById('educationContainer').innerHTML = '';
            document.getElementById('certificationContainer').innerHTML = '';
            
            // Re-initialize
            addExperience();
            addEducation();
            
            document.getElementById('resumePreview').innerHTML = '<p style="text-align: center; color: #999;">Your resume preview will appear here</p>';
            
            resumeData = {
                personalInfo: {},
                summary: '',
                experience: [],
                education: [],
                skills: [],
                certifications: []
            };
            
            showToast('Form cleared successfully!', 'success');
        } catch (error) {
            showToast('Error clearing form: ' + error.message, 'error');
        }
    }
}
