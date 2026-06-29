const Resume = require("../models/Resume");
const geminiModel = require("../config/gemini");
const pdfParse = require("pdf-parse");

/**
 * Analyzes uploaded resume using Gemini API
 * @route POST /api/resume/analyze
 * @param {Object} req - Express request object with file and user info
 * @param {Object} res - Express response object
 */
async function analyzeResume(req, res) {
  try {
    console.log("\n📄 [analyzeResume] Starting resume analysis...");

    // Validate file upload
    if (!req.file) {
      console.log("❌ [VALIDATION] No file provided");
      return res.status(400).json({
        success: false,
        error: "No file provided. Please upload a PDF resume.",
      });
    }

    // Validate file type
    if (req.file.mimetype !== "application/pdf") {
      console.log(`❌ [VALIDATION] Invalid file type: ${req.file.mimetype}`);
      return res.status(400).json({
        success: false,
        error: "Invalid file type. Please upload a PDF resume.",
      });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (req.file.size > maxSize) {
      console.log(`❌ [VALIDATION] File too large: ${req.file.size} bytes`);
      return res.status(400).json({
        success: false,
        error: "File size exceeds maximum limit of 5MB.",
      });
    }

    console.log(`✅ [VALIDATION] File validated: ${req.file.originalname}`);
    console.log(`📊 [FILE INFO] Size: ${req.file.size} bytes`);

    // Extract text from PDF
    console.log("🔄 [PDF PARSING] Extracting text from PDF...");
    console.log(`📥 [PDF PARSING] PDF buffer received: ${req.file.buffer.length} bytes`);
    console.log(`📥 [PDF PARSING] pdf-parse function type: ${typeof pdfParse}`);
    let resumeText;
    try {
      console.log("🔄 [PDF PARSING] Starting pdf-parse processing...");
      const data = await pdfParse(req.file.buffer);
      
      console.log("✅ [PDF PARSING] PDF parsing completed successfully");
      console.log(`📊 [PDF PARSING] Response type: ${typeof data}`);
      console.log(`📊 [PDF PARSING] Pages extracted: ${data.numpages || 'N/A'}`);
      
      resumeText = data.text;
      console.log(`📊 [PDF PARSING] Raw text length: ${resumeText?.length || 0} characters`);

      if (!resumeText || resumeText.trim().length === 0) {
        console.log("❌ [PDF PARSING] No text extracted from PDF");
        return res.status(400).json({
          success: false,
          error: "No readable text found in the PDF. Please ensure your resume is a valid PDF with text content.",
        });
      }

      console.log(`✅ [PDF PARSING] Text extracted successfully (${resumeText.length} characters)`);
      console.log(`📄 [PDF PARSING] First 100 chars: ${resumeText.substring(0, 100)}...`);
    } catch (pdfError) {
      console.error("❌ [PDF PARSING ERROR] Error occurred during parsing");
      console.error(`❌ [PDF PARSING ERROR] Error type: ${pdfError.constructor.name}`);
      console.error(`❌ [PDF PARSING ERROR] Error message: ${pdfError.message}`);
      console.error(`❌ [PDF PARSING ERROR] Error stack: ${pdfError.stack}`);
      console.error(`❌ [PDF PARSING ERROR] pdfParse function: ${typeof pdfParse}`);
      
      return res.status(400).json({
        success: false,
        error: "Failed to extract text from PDF. Please ensure it's a valid, readable PDF.",
        details: pdfError.message,
      });
    }

    // Check if Gemini model is available
    if (!geminiModel) {
      console.log("❌ [GEMINI] Model not initialized");
      return res.status(503).json({
        success: false,
        error: "AI service is currently unavailable. Please try again later.",
      });
    }

    // Prepare Gemini prompt
    const prompt = `Analyze the following resume for a fresher MCA/BCA candidate and provide a detailed analysis in JSON format.

RESUME TEXT:
${resumeText}

Please analyze this resume and provide:
1. Resume Score (0-100): A numerical score representing overall resume quality
2. Strengths: List of 3-5 key strengths of the resume
3. Weaknesses: List of 3-5 areas that need improvement
4. Missing Skills: List of important technical skills that should be added
5. Suggestions: List of 3-5 actionable improvement suggestions

Return ONLY a valid JSON object with this exact structure (no markdown, no extra text):
{
  "score": <number 0-100>,
  "strengths": [<string>, <string>, ...],
  "weaknesses": [<string>, <string>, ...],
  "missingSkills": [<string>, <string>, ...],
  "suggestions": [<string>, <string>, ...]
}

Ensure all array items are non-empty strings. Be specific and constructive in your feedback.`;

    console.log("📋 [PROMPT] Sending resume to Gemini for analysis...");

    // Call Gemini API
    console.log("🔄 [GEMINI] Calling generateContent API...");
    const apiStartTime = Date.now();

    let response;
    try {
      response = await geminiModel.generateContent(prompt);
      const apiDuration = Date.now() - apiStartTime;
      console.log(`✅ [GEMINI] API call successful (${apiDuration}ms)`);
    } catch (apiError) {
      const apiDuration = Date.now() - apiStartTime;
      console.error(`❌ [GEMINI API ERROR] Failed after ${apiDuration}ms`);
      console.error(`❌ [GEMINI API ERROR] Error: ${apiError.message}`);
      return res.status(503).json({
        success: false,
        error: "AI analysis service failed. Please try again later.",
      });
    }

    // Extract and parse response
    let analysisData;
    try {
      const responseText = response.response.text();
      console.log("📝 [RESPONSE] Raw response received");

      // Try to parse JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }

      analysisData = JSON.parse(jsonMatch[0]);
      console.log("✅ [PARSING] Response parsed successfully");

      // Validate response structure
      if (
        typeof analysisData.score !== "number" ||
        !Array.isArray(analysisData.strengths) ||
        !Array.isArray(analysisData.weaknesses) ||
        !Array.isArray(analysisData.missingSkills) ||
        !Array.isArray(analysisData.suggestions)
      ) {
        throw new Error("Invalid response structure");
      }

      // Ensure score is within bounds
      analysisData.score = Math.max(0, Math.min(100, Math.round(analysisData.score)));

      console.log(`✅ [VALIDATION] Analysis data validated (Score: ${analysisData.score})`);
    } catch (parseError) {
      console.error("❌ [PARSING ERROR]", parseError.message);
      console.error("Response text:", response.response.text());
      return res.status(500).json({
        success: false,
        error: "Failed to parse AI analysis response.",
      });
    }

    // Save resume and analysis to database
    console.log("💾 [DATABASE] Saving resume and analysis...");
    try {
      const resume = await Resume.create({
        userId: req.user.id,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        rawText: resumeText,
        analysis: analysisData,
      });

      console.log(`✅ [DATABASE] Resume saved successfully (ID: ${resume._id})`);

      res.status(200).json({
        success: true,
        message: "Resume analyzed successfully",
        data: {
          resumeId: resume._id,
          fileName: resume.fileName,
          uploadedAt: resume.uploadedAt,
          analysis: analysisData,
        },
      });
    } catch (dbError) {
      console.error("❌ [DATABASE ERROR]", dbError.message);
      return res.status(500).json({
        success: false,
        error: "Failed to save resume analysis.",
      });
    }
  } catch (error) {
    console.error("❌ [UNEXPECTED ERROR]", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "An unexpected error occurred.",
    });
  }
}

/**
 * Retrieves all resume analyses for the logged-in user
 * @route GET /api/resume/history
 * @param {Object} req - Express request object with user info
 * @param {Object} res - Express response object
 */
async function getResumeHistory(req, res) {
  try {
    console.log(`📚 [getResumeHistory] Fetching resume history for user: ${req.user.id}`);

    const resumes = await Resume.find({ userId: req.user.id }).sort({ uploadedAt: -1 });

    console.log(`✅ [DATABASE] Found ${resumes.length} resume(s)`);

    res.status(200).json({
      success: true,
      data: resumes,
    });
  } catch (error) {
    console.error("❌ [ERROR]", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to retrieve resume history.",
    });
  }
}

/**
 * Retrieves a specific resume analysis by ID
 * @route GET /api/resume/:id
 * @param {Object} req - Express request object with resume ID
 * @param {Object} res - Express response object
 */
async function getResumeById(req, res) {
  try {
    const { id } = req.params;

    console.log(`📄 [getResumeById] Fetching resume: ${id}`);

    const resume = await Resume.findById(id);

    if (!resume) {
      console.log("❌ [NOT FOUND] Resume not found");
      return res.status(404).json({
        success: false,
        error: "Resume not found.",
      });
    }

    // Verify ownership
    if (resume.userId.toString() !== req.user.id) {
      console.log("❌ [UNAUTHORIZED] User does not own this resume");
      return res.status(403).json({
        success: false,
        error: "You do not have permission to access this resume.",
      });
    }

    console.log(`✅ [FOUND] Resume retrieved successfully`);

    res.status(200).json({
      success: true,
      data: resume,
    });
  } catch (error) {
    console.error("❌ [ERROR]", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to retrieve resume.",
    });
  }
}

/**
 * Deletes a resume by ID
 * @route DELETE /api/resume/:id
 * @param {Object} req - Express request object with resume ID
 * @param {Object} res - Express response object
 */
async function deleteResume(req, res) {
  try {
    const { id } = req.params;

    console.log(`🗑️ [deleteResume] Attempting to delete resume: ${id}`);

    const resume = await Resume.findById(id);

    if (!resume) {
      console.log("❌ [NOT FOUND] Resume not found");
      return res.status(404).json({
        success: false,
        error: "Resume not found.",
      });
    }

    // Verify ownership
    if (resume.userId.toString() !== req.user.id) {
      console.log("❌ [UNAUTHORIZED] User does not own this resume");
      return res.status(403).json({
        success: false,
        error: "You do not have permission to delete this resume.",
      });
    }

    await Resume.findByIdAndDelete(id);

    console.log(`✅ [DELETED] Resume deleted successfully`);

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    console.error("❌ [ERROR]", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to delete resume.",
    });
  }
}

module.exports = {
  analyzeResume,
  getResumeHistory,
  getResumeById,
  deleteResume,
};
