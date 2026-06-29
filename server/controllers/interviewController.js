const InterviewSession = require("../models/InterviewSession");
const geminiModel = require("../config/gemini");

/**
 * Generates interview questions for a given topic using Gemini AI
 * @route POST /api/interview/generate
 * @param {Object} req - Express request object
 * @param {string} req.body.topic - The topic for interview questions
 * @param {Object} res - Express response object
 * @returns {Object} JSON response with generated questions
 */
async function generateInterviewQuestions(req, res) {
  const startTime = Date.now();
  
  try {
    const { topic } = req.body;

    // ===== STEP 1: VALIDATE INPUT =====
    console.log("\n📝 [generateInterviewQuestions] Starting...");
    console.log(`📝 [INPUT] Topic received: "${topic}"`);

    if (!topic) {
      console.log("❌ [VALIDATION] Topic is missing");
      return res.status(400).json({
        success: false,
        error: "Topic is required. Please provide a topic for interview questions.",
      });
    }

    if (typeof topic !== "string" || topic.trim().length === 0) {
      console.log(`❌ [VALIDATION] Topic is not a valid string. Type: ${typeof topic}, Length: ${topic?.trim?.().length || 0}`);
      return res.status(400).json({
        success: false,
        error: "Topic must be a non-empty string.",
      });
    }

    const cleanTopic = topic.trim();
    console.log(`✅ [VALIDATION] Topic validated: "${cleanTopic}"`);

    // ===== STEP 2: CHECK GEMINI MODEL =====
    if (!geminiModel) {
      console.log("❌ [GEMINI] Model not initialized");
      return res.status(503).json({
        success: false,
        error: "Gemini AI service is not available. Please try again later.",
        details: "Gemini model failed to initialize on server startup",
      });
    }
    console.log("✅ [GEMINI] Model initialized and ready");

    // ===== STEP 3: PREPARE PROMPT =====
    const prompt = `Generate 5 technical interview questions for MCA/BCA students on the topic: "${cleanTopic}".

Requirements:
- Questions should be suitable for a technical interview
- Include questions for different difficulty levels (basic to advanced)
- Questions should test understanding and practical knowledge
- Format as a JSON array with objects containing "question" and "difficulty" fields

Return ONLY valid JSON in this format:
[
  {
    "question": "question text here",
    "difficulty": "easy|medium|hard"
  },
  ...
]

Ensure the JSON is properly formatted and can be parsed.`;

    console.log(`📋 [PROMPT] Generated prompt for topic: "${cleanTopic}"`);
    if (process.env.NODE_ENV === "development") {
      console.log(`📋 [PROMPT] Full prompt:\n${prompt.substring(0, 150)}...`);
    }

    // ===== STEP 4: CALL GEMINI API =====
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
      console.error(`❌ [GEMINI API ERROR] Error name: ${apiError.name}`);
      console.error(`❌ [GEMINI API ERROR] Error message: ${apiError.message}`);
      console.error(`❌ [GEMINI API ERROR] Error code: ${apiError.code || "N/A"}`);
      if (apiError.status) {
        console.error(`❌ [GEMINI API ERROR] HTTP status: ${apiError.status}`);
      }
      if (apiError.response) {
        console.error(`❌ [GEMINI API ERROR] Response:`, JSON.stringify(apiError.response, null, 2));
      }
      console.error(`❌ [GEMINI API ERROR] Stack trace:\n${apiError.stack}`);
      
      throw apiError;
    }

    // ===== STEP 5: VALIDATE API RESPONSE =====
    console.log("✅ [RESPONSE] Validating API response...");
    
    if (!response || !response.response) {
      const errorMsg = "No response received from Gemini API (response.response is missing)";
      console.error(`❌ [RESPONSE] ${errorMsg}`);
      throw new Error(errorMsg);
    }

    const responseText = response.response.text();
    console.log(`✅ [RESPONSE] Response text obtained (${responseText.length} characters)`);

    if (!responseText) {
      const errorMsg = "Empty response text from Gemini API";
      console.error(`❌ [RESPONSE] ${errorMsg}`);
      throw new Error(errorMsg);
    }

    if (process.env.NODE_ENV === "development") {
      console.log(`📝 [RESPONSE] Raw response preview:\n${responseText.substring(0, 300)}...`);
    }

    // ===== STEP 6: PARSE JSON RESPONSE =====
    console.log("🔍 [PARSING] Extracting JSON from response...");
    
    let questions;
    try {
      // Extract JSON from response (in case there's extra text)
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      
      if (!jsonMatch) {
        const errorMsg = "No JSON array found in response. Response must start with [ and end with ]";
        console.error(`❌ [PARSING] ${errorMsg}`);
        console.error(`❌ [PARSING] Raw response:\n${responseText}`);
        throw new Error(errorMsg);
      }

      console.log(`✅ [PARSING] JSON array found (${jsonMatch[0].length} characters)`);
      console.log(`📝 [PARSING] JSON preview:\n${jsonMatch[0].substring(0, 200)}...`);

      // ===== STEP 7: VALIDATE JSON =====
      console.log("🔍 [JSON] Parsing JSON string...");
      questions = JSON.parse(jsonMatch[0]);
      console.log(`✅ [JSON] JSON parsed successfully`);

      if (!Array.isArray(questions)) {
        const errorMsg = `Response is not an array. Received type: ${typeof questions}`;
        console.error(`❌ [JSON] ${errorMsg}`);
        throw new Error(errorMsg);
      }

      console.log(`✅ [JSON] Valid array with ${questions.length} questions`);

      // ===== STEP 8: TRANSFORM QUESTIONS =====
      console.log("🔄 [TRANSFORM] Transforming question objects...");
      
      questions = questions.map((q, index) => {
        if (!q.question) {
          console.warn(`⚠️  [TRANSFORM] Question ${index + 1} missing 'question' field`);
        }
        if (!q.difficulty) {
          console.warn(`⚠️  [TRANSFORM] Question ${index + 1} missing 'difficulty' field`);
        }
        return {
          id: index + 1,
          text: q.question || "N/A",
          difficulty: q.difficulty || "medium",
          topic: cleanTopic,
        };
      });

      console.log(`✅ [TRANSFORM] Transformed ${questions.length} questions`);

    } catch (parseError) {
      console.error(`❌ [PARSING ERROR] Error during JSON parsing`);
      console.error(`❌ [PARSING ERROR] Error name: ${parseError.name}`);
      console.error(`❌ [PARSING ERROR] Error message: ${parseError.message}`);
      console.error(`❌ [PARSING ERROR] Stack trace:\n${parseError.stack}`);
      
      const duration = Date.now() - startTime;
      console.log(`⏱️  [TIMING] Total request time: ${duration}ms\n`);
      
      return res.status(500).json({
        success: false,
        error: "Failed to parse interview questions. Please try again.",
        details: process.env.NODE_ENV === "development" ? {
          errorType: parseError.name,
          errorMessage: parseError.message,
          rawResponse: responseText.substring(0, 500),
        } : undefined,
      });
    }

    // ===== STEP 9: SUCCESS RESPONSE =====
    const duration = Date.now() - startTime;
    console.log(`✅ [SUCCESS] Generated ${questions.length} questions for topic: "${cleanTopic}"`);
    console.log(`⏱️  [TIMING] Total request time: ${duration}ms\n`);

    return res.status(200).json({
      success: true,
      topic: cleanTopic,
      questionCount: questions.length,
      questions: questions,
      generatedAt: new Date().toISOString(),
    });

  } catch (error) {
    const duration = Date.now() - startTime;
    
    console.error("\n❌ ========== CRITICAL ERROR ==========");
    console.error(`❌ [ERROR] Error type: ${error.constructor.name}`);
    console.error(`❌ [ERROR] Error message: ${error.message}`);
    console.error(`❌ [ERROR] Error code: ${error.code || "N/A"}`);
    
    if (error.response) {
      console.error(`❌ [ERROR] HTTP Status: ${error.response.status || "N/A"}`);
      console.error(`❌ [ERROR] Response data:`, JSON.stringify(error.response.data || {}, null, 2));
    }
    
    if (error.status) {
      console.error(`❌ [ERROR] Status code: ${error.status}`);
    }
    
    console.error(`❌ [ERROR] Stack trace:`);
    console.error(error.stack);
    console.error(`⏱️  [TIMING] Total request time: ${duration}ms`);
    console.error("❌ ====================================\n");

    // Determine error type and response status
    let statusCode = 500;
    let errorMessage = "Failed to generate interview questions. Please try again.";
    let errorDetails = undefined;

    // Check for API-specific errors
    if (error.message && error.message.includes("API")) {
      statusCode = 503;
      errorMessage = "Gemini API error. Please try again later.";
    } else if (error.message && error.message.includes("API key") || error.message.includes("GEMINI_API_KEY")) {
      statusCode = 503;
      errorMessage = "Gemini API key not configured. Contact administrator.";
    } else if (error.code === "ERR_INVALID_ARG_VALUE") {
      statusCode = 503;
      errorMessage = "Gemini API configuration error.";
    }

    if (process.env.NODE_ENV === "development") {
      errorDetails = {
        errorType: error.constructor.name,
        errorMessage: error.message,
        errorCode: error.code,
        httpStatus: error.status,
        timestamp: new Date().toISOString(),
      };
    }

    return res.status(statusCode).json({
      success: false,
      error: errorMessage,
      details: errorDetails,
    });
  }
}

// Mock AI response generator - Can be replaced with Gemini API later
const generateMockAIFeedback = (question, answer) => {
  // Mock feedback structure
  const feedbackOptions = [
    "Good answer! You covered the main concepts. Consider adding more examples.",
    "Your answer is comprehensive and well-structured. Excellent work!",
    "You have a solid understanding of this topic. Try to be more concise.",
    "Nice explanation! You could mention real-world applications.",
    "Correct fundamentals. Add more technical depth in your explanation.",
  ];

  const randomFeedback =
    feedbackOptions[Math.floor(Math.random() * feedbackOptions.length)];

  return {
    feedback: randomFeedback,
    strengths: [
      "Clear explanation",
      "Technical accuracy",
      "Structured approach",
    ],
    weaknesses: [
      "Could be more concise",
      "Missing examples",
      "Limited practical application",
    ],
  };
};

// Mock interview questions by category
const mockInterviewQuestions = {
  Java: [
    "Explain the concept of Object-Oriented Programming and its four pillars.",
    "What is the difference between checked and unchecked exceptions in Java?",
    "Describe the Java Memory Model and explain how garbage collection works.",
    "What are the differences between ArrayList and HashMap? When would you use each?",
    "Explain the concept of threads in Java and how do you implement multithreading?",
  ],
  DBMS: [
    "Explain the ACID properties in database transactions.",
    "What are the different types of joins in SQL? Provide examples.",
    "Describe normalization and explain the different normal forms.",
    "What is the difference between a primary key and a foreign key?",
    "Explain indexing in databases and why it's important for performance.",
  ],
  OOP: [
    "Explain the four pillars of Object-Oriented Programming with examples.",
    "What is polymorphism and how is it achieved in programming?",
    "Describe the concept of abstraction and its importance in OOP.",
    "Explain inheritance and its types. What are the advantages?",
    "What is encapsulation and how does it help in building robust software?",
  ],
  "Data Structures": [
    "Explain the difference between arrays and linked lists. When would you use each?",
    "Describe binary search trees. How do you insert, search, and delete nodes?",
    "What is a hash table and how does it handle collisions?",
    "Explain the concept of a stack and queue. What are their real-world applications?",
    "Describe graph data structures. What are the differences between BFS and DFS?",
  ],
  "MERN Stack": [
    "Explain the MERN stack components and how they work together.",
    "What are React hooks? Explain useState, useEffect, and useContext.",
    "Describe how Express.js handles routing and middleware.",
    "What is MongoDB and how does it differ from relational databases?",
    "How do you connect a React frontend to a Node.js backend? Explain the API communication.",
  ],
};

// Generate new interview session
const startInterview = async (req, res) => {
  try {
    const { category } = req.body;
    const userId = req.user.id;

    if (!category) {
      return res.status(400).json({
        message: "Please provide a category",
      });
    }

    const validCategories = [
      "Java",
      "DBMS",
      "OOP",
      "Data Structures",
      "MERN Stack",
    ];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    // Get questions for the category
    const questions = mockInterviewQuestions[category] || [];

    // Create questions array with interview format
    const interviewQuestions = questions.map((q, index) => ({
      questionId: index,
      question: q,
      userAnswer: "",
      aiFeedback: "",
    }));

    // Create new interview session
    const session = await InterviewSession.create({
      userId,
      category,
      questions: interviewQuestions,
      answers: [],
      status: "in-progress",
    });

    res.status(201).json({
      message: "Interview session started",
      session: {
        _id: session._id,
        category: session.category,
        questions: session.questions.map((q) => ({
          questionId: q.questionId,
          question: q.question,
        })),
        totalQuestions: session.questions.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Submit answer for a question
const submitAnswer = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { questionId, answer } = req.body;
    const userId = req.user.id;

    if (!answer) {
      return res.status(400).json({
        message: "Please provide an answer",
      });
    }

    const session = await InterviewSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        message: "Interview session not found",
      });
    }

    if (session.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Unauthorized access",
      });
    }

    // Update the answer
    const question = session.questions[questionId];

    if (!question) {
      return res.status(400).json({
        message: "Invalid question ID",
      });
    }

    // Generate mock AI feedback
    const mockFeedback = generateMockAIFeedback(question.question, answer);

    question.userAnswer = answer;
    question.aiFeedback = mockFeedback.feedback;

    session.answers.push(answer);

    await session.save();

    res.status(200).json({
      message: "Answer submitted successfully",
      feedback: mockFeedback,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Complete interview session
const completeInterview = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await InterviewSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        message: "Interview session not found",
      });
    }

    if (session.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Unauthorized access",
      });
    }

    // Calculate score based on answers
    const answeredCount = session.questions.filter((q) => q.userAnswer).length;
    const totalQuestions = session.questions.length;
    const score = Math.round((answeredCount / totalQuestions) * 100);

    // Generate overall feedback
    const strengths = [
      "Clear communication",
      "Good problem-solving approach",
      "Technical knowledge demonstrated",
      "Structured thinking",
    ];

    const weaknesses = [
      "Could provide more examples",
      "Need to explain edge cases",
      "Could discuss optimization",
    ];

    const improvementSuggestions = [
      "Practice explaining solutions out loud",
      "Focus on understanding core concepts deeply",
      "Work on real-world projects",
      "Read technical documentation regularly",
      "Participate in coding discussions",
    ];

    session.feedback = {
      overall: `Great interview! You demonstrated solid understanding of ${session.category}. Continue practicing and you'll excel in interviews.`,
      strengths: strengths,
      weaknesses: weaknesses,
      improvementSuggestions: improvementSuggestions,
    };

    session.score = score;
    session.status = "completed";

    await session.save();

    res.status(200).json({
      message: "Interview completed",
      result: {
        _id: session._id,
        category: session.category,
        score: session.score,
        feedback: session.feedback,
        totalQuestions: session.questions.length,
        answeredQuestions: answeredCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get interview history
const getInterviewHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const sessions = await InterviewSession.find({ userId })
      .select("-questions.userAnswer")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Interview history fetched",
      sessions: sessions,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get interview by ID
const getInterviewById = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await InterviewSession.findById(sessionId);

    if (!session) {
      return res.status(404).json({
        message: "Interview session not found",
      });
    }

    if (session.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Unauthorized access",
      });
    }

    res.status(200).json({
      message: "Interview fetched successfully",
      session: session,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get interview statistics
const getInterviewStatistics = async (req, res) => {
  try {
    const userId = req.user.id;

    const sessions = await InterviewSession.find({
      userId,
      status: "completed",
    });

    if (sessions.length === 0) {
      return res.status(200).json({
        message: "No interview data",
        statistics: {
          totalInterviews: 0,
          averageScore: 0,
          bestScore: 0,
          categoryStats: [],
        },
      });
    }

    const totalScore = sessions.reduce((sum, s) => sum + s.score, 0);
    const averageScore = Math.round(totalScore / sessions.length);
    const bestScore = Math.max(...sessions.map((s) => s.score));

    // Category statistics
    const categoryStats = {};
    sessions.forEach((session) => {
      if (!categoryStats[session.category]) {
        categoryStats[session.category] = {
          attempts: 0,
          scores: [],
        };
      }
      categoryStats[session.category].attempts++;
      categoryStats[session.category].scores.push(session.score);
    });

    // Calculate averages for each category
    const formattedStats = Object.entries(categoryStats).map(
      ([category, data]) => ({
        category,
        attempts: data.attempts,
        averageScore: Math.round(
          data.scores.reduce((a, b) => a + b, 0) / data.scores.length
        ),
        bestScore: Math.max(...data.scores),
      })
    );

    res.status(200).json({
      message: "Statistics fetched successfully",
      statistics: {
        totalInterviews: sessions.length,
        averageScore,
        bestScore,
        categoryStats: formattedStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  generateInterviewQuestions,
  startInterview,
  submitAnswer,
  completeInterview,
  getInterviewHistory,
  getInterviewById,
  getInterviewStatistics,
};
