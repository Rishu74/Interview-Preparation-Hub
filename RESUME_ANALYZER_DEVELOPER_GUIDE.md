# Resume Analyzer Module - Developer Reference Guide

## Quick Reference for Developers

### File Locations

**Backend:**
```
server/models/Resume.js           - Database schema
server/controllers/resumeController.js    - Business logic
server/routes/resumeRoutes.js     - API endpoints
```

**Frontend:**
```
client/src/pages/ResumeAnalyzer.jsx        - Main component
client/src/styles/ResumeAnalyzer.css       - Styles
```

**Configuration:**
```
server/server.js                  - Express app setup
client/src/App.jsx                - Routing
client/src/pages/Dashboard.jsx    - Navigation integration
```

---

## API Endpoints Reference

### POST /api/resume/analyze
**Purpose:** Analyze a resume PDF
```javascript
// Request
POST /api/resume/analyze
Content-Type: multipart/form-data
Authorization: Bearer <token>
Body: { resume: File }

// Response
{
  "success": true,
  "message": "Resume analyzed successfully",
  "data": {
    "resumeId": "...",
    "fileName": "resume.pdf",
    "uploadedAt": "2024-01-15T...",
    "analysis": {
      "score": 78,
      "strengths": [...],
      "weaknesses": [...],
      "missingSkills": [...],
      "suggestions": [...]
    }
  }
}
```

### GET /api/resume/history
**Purpose:** Get all resumes for authenticated user
```javascript
// Request
GET /api/resume/history
Authorization: Bearer <token>

// Response
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "fileName": "resume.pdf",
      "analysis": {...},
      "uploadedAt": "..."
    }
  ]
}
```

### GET /api/resume/:id
**Purpose:** Get specific resume details
```javascript
// Request
GET /api/resume/64f8e9a1...
Authorization: Bearer <token>

// Response
{
  "success": true,
  "data": {
    "_id": "64f8e9a1...",
    "userId": "...",
    "fileName": "resume.pdf",
    "fileSize": 245000,
    "analysis": {...},
    "rawText": "...",
    "uploadedAt": "..."
  }
}
```

### DELETE /api/resume/:id
**Purpose:** Delete a resume
```javascript
// Request
DELETE /api/resume/64f8e9a1...
Authorization: Bearer <token>

// Response
{
  "success": true,
  "message": "Resume deleted successfully"
}
```

---

## Frontend Component API

### ResumeAnalyzer Component
```jsx
import ResumeAnalyzer from '../pages/ResumeAnalyzer';

<ResumeAnalyzer />  // No props needed - uses React Router & localStorage for auth
```

**State Management:**
```javascript
const [file, setFile] = useState(null);                    // Current file
const [fileName, setFileName] = useState('');              // File name display
const [loading, setLoading] = useState(false);             // Loading state
const [error, setError] = useState('');                    // Error messages
const [success, setSuccess] = useState('');                // Success messages
const [analysisResult, setAnalysisResult] = useState(null); // Current analysis
const [resumeHistory, setResumeHistory] = useState([]);    // Historical analyses
const [showHistory, setShowHistory] = useState(false);     // Toggle history view
const [historyLoading, setHistoryLoading] = useState(false); // History loading
```

**Key Functions:**
```javascript
handleFileChange(e)              // Process file selection
handleAnalyze(e)                 // Send to API
handleViewDetails(resumeId)      // Load specific resume
handleDeleteResume(resumeId)     // Delete resume with confirmation
fetchResumeHistory()             // Load all user resumes
```

---

## Common Code Patterns

### Backend - Error Handling
```javascript
try {
  // Main logic
  console.log("✅ [SUCCESS]", message);
  res.status(200).json({ success: true, data: result });
} catch (error) {
  console.error("❌ [ERROR]", error.message);
  res.status(500).json({ success: false, error: error.message });
}
```

### Backend - File Upload Validation
```javascript
if (!req.file) {
  return res.status(400).json({ success: false, error: "No file provided" });
}

if (req.file.mimetype !== "application/pdf") {
  return res.status(400).json({ success: false, error: "Only PDF files allowed" });
}

const maxSize = 5 * 1024 * 1024;
if (req.file.size > maxSize) {
  return res.status(400).json({ success: false, error: "File too large" });
}
```

### Backend - User Ownership Check
```javascript
if (resume.userId.toString() !== req.user.id) {
  return res.status(403).json({ success: false, error: "Unauthorized" });
}
```

### Frontend - API Call with Auth
```javascript
const response = await api.post('/resume/analyze', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});

// api.js automatically adds Bearer token to Authorization header
```

### Frontend - Error Display
```javascript
if (error) {
  return <div className="error-message">{error}</div>;
}
```

---

## Styling Guide

### CSS Classes Structure
```css
/* Wrapper & Container */
.resume-analyzer-wrapper        /* Full page wrapper */
.resume-analyzer-container      /* Max-width container */

/* Header */
.ra-header                      /* Page header */

/* Content Grid */
.ra-content                     /* Two-column grid */
.ra-upload-section              /* Left column */
.ra-results-section             /* Right column */

/* Upload Section */
.upload-card                    /* Card component */
.file-upload-area               /* Upload area */
.file-label                     /* Draggable zone */
.file-preview                   /* Selected file display */
.analyze-btn                    /* Action button */

/* Results Section */
.analysis-result                /* Main results container */
.score-section                  /* Score display */
.score-circle                   /* Circular score display */
.analysis-section               /* Each analysis category */
.analysis-list                  /* Item list */

/* History */
.history-card                   /* History container */
.history-item                   /* Individual resume item */

/* Utilities */
.error-message                  /* Error display */
.success-message                /* Success display */
.spinner                        /* Loading spinner */
.empty-state                    /* No data state */
```

### Color Scheme
```css
Primary Gradient: #667eea → #764ba2
Success: #27ae60 (Strengths)
Error/Warning: #e74c3c (Weaknesses)
Info: #3498db (Missing Skills)
Warning: #f39c12 (Suggestions)
Background: #f5f7fa
Card: #ffffff
Text: #333333
Muted: #999999
```

---

## Gemini API Integration

### Current Model
```javascript
model: "gemini-2.5-flash"  // Fast, efficient model
```

### Prompt Template
```
Analyze the following resume for a fresher MCA/BCA candidate and provide:
1. Resume Score (0-100)
2. Strengths (3-5 items)
3. Weaknesses (3-5 items)
4. Missing Skills (3-5 items)
5. Suggestions (3-5 items)

Return ONLY valid JSON in specified format.
```

### Response Validation
```javascript
if (typeof analysisData.score !== "number" ||
    !Array.isArray(analysisData.strengths) ||
    !Array.isArray(analysisData.weaknesses) ||
    !Array.isArray(analysisData.missingSkills) ||
    !Array.isArray(analysisData.suggestions)) {
  throw new Error("Invalid response structure");
}
```

---

## Database Operations

### Create Resume
```javascript
const resume = await Resume.create({
  userId: req.user.id,
  fileName: req.file.originalname,
  fileSize: req.file.size,
  rawText: extractedText,
  analysis: analysisData
});
```

### Read Resume
```javascript
// Get all
const resumes = await Resume.find({ userId: req.user.id }).sort({ uploadedAt: -1 });

// Get one
const resume = await Resume.findById(id);
```

### Update Resume
```javascript
// Currently not implemented - design decision to keep analysis immutable
// Can be added if needed for version tracking
```

### Delete Resume
```javascript
await Resume.findByIdAndDelete(id);
```

---

## Environment Variables Required

```bash
# .env file (server)
MONGO_URI=mongodb://...
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
NODE_ENV=development
```

---

## Debugging Tips

### Server Console Logs
The controller includes detailed logging:
```
✅ [SUCCESS] - Green checkmarks for successful operations
❌ [ERROR] - Red X for errors
🔄 [PROCESSING] - Processing steps
📄 [PDF PARSING] - PDF extraction steps
🔐 [VALIDATION] - Input validation
💾 [DATABASE] - Database operations
```

### Frontend Debugging
```javascript
// Network tab - View API requests/responses
// Console tab - Check for errors
// Storage tab - Verify token in localStorage
// React DevTools - Check component state
```

### Common Issues & Solutions

**Issue: CORS error**
- Solution: Check server CORS configuration in server.js

**Issue: File upload fails with 413**
- Solution: Check multer limits configuration in resumeRoutes.js

**Issue: Gemini API returns 401**
- Solution: Verify GEMINI_API_KEY in .env

**Issue: MongoDB connection fails**
- Solution: Verify MONGO_URI and MongoDB is running

---

## Testing Endpoints with cURL

```bash
# Analyze Resume
curl -X POST http://localhost:5000/api/resume/analyze \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "resume=@path/to/resume.pdf"

# Get History
curl -X GET http://localhost:5000/api/resume/history \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get Specific Resume
curl -X GET http://localhost:5000/api/resume/RESUME_ID \
  -H "Authorization: Bearer YOUR_TOKEN"

# Delete Resume
curl -X DELETE http://localhost:5000/api/resume/RESUME_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Performance Tips

1. **File Uploads:**
   - Currently stores in memory (5MB limit)
   - For production, consider AWS S3 or cloud storage

2. **Database Queries:**
   - Add indexes on userId for faster history lookup
   - Consider pagination for large history lists

3. **API Calls:**
   - Gemini API calls take 5-10 seconds
   - Consider caching for repeated analyses
   - Implement rate limiting

4. **Frontend:**
   - Use React.memo for result components
   - Lazy load history only when needed

---

## Future Enhancement Ideas

- [ ] Resume versioning/comparison
- [ ] ATS score calculation
- [ ] Keyword extraction
- [ ] Resume templates
- [ ] Export analysis as PDF
- [ ] Skill gap analysis
- [ ] Industry recommendations
- [ ] Resume bulk upload
- [ ] Comparative analytics
- [ ] Email analysis reports
- [ ] Browser history feature
- [ ] Resume improvement tips

---

## Dependencies & Versions

```json
{
  "backend": {
    "express": "^5.2.1",
    "mongoose": "^9.6.3",
    "multer": "^2.2.0",
    "pdf-parse": "^2.4.5",
    "@google/generative-ai": "latest",
    "jsonwebtoken": "^9.0.3",
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2"
  },
  "frontend": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "react-router-dom": "^6.x",
    "axios": "^1.x"
  }
}
```

---

## Contributing Guidelines

When modifying this module:

1. **Follow existing patterns:**
   - Use same error handling structure
   - Follow naming conventions
   - Add console logs for debugging

2. **Update documentation:**
   - Update this guide if adding features
   - Add comments for complex logic
   - Update API docs if changing endpoints

3. **Test thoroughly:**
   - Test all code paths
   - Test error scenarios
   - Test on mobile

4. **Security:**
   - Always verify user ownership
   - Validate all inputs
   - Use JWT for authentication

---

## Support & Contact

For issues or questions about this module:
1. Check RESUME_ANALYZER_IMPLEMENTATION.md
2. Review RESUME_ANALYZER_TESTING.md
3. Check server console logs
4. Review browser console (F12)
5. Check Gemini API documentation

---

**Last Updated:** January 2024
**Module Status:** Production Ready
**Next Review:** Q2 2024
