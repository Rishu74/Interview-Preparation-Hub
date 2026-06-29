const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Validates that the Gemini API key is configured
 * @throws {Error} If GEMINI_API_KEY environment variable is not set
 */
function validateApiKey() {
  console.log("\n🔐 [GEMINI CONFIG] Validating API key...");
  
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const error = "GEMINI_API_KEY environment variable is not set. Please configure it in your .env file.";
    console.error(`❌ [GEMINI CONFIG] ${error}`);
    throw new Error(error);
  }

  if (typeof apiKey !== "string") {
    const error = `GEMINI_API_KEY must be a string, received: ${typeof apiKey}`;
    console.error(`❌ [GEMINI CONFIG] ${error}`);
    throw new Error(error);
  }

  if (apiKey.trim().length === 0) {
    const error = "GEMINI_API_KEY must be a non-empty string (currently empty or whitespace only)";
    console.error(`❌ [GEMINI CONFIG] ${error}`);
    throw new Error(error);
  }

  // Log safe representation (not the actual key)
  const keyPreview = apiKey.substring(0, 5) + "..." + apiKey.substring(apiKey.length - 4);
  console.log(`✅ [GEMINI CONFIG] API key found: ${keyPreview}`);
  console.log(`✅ [GEMINI CONFIG] API key length: ${apiKey.length} characters`);

  return apiKey;
}

/**
 * Initializes and returns a Gemini generative model instance
 * @returns {Object} GoogleGenerativeAI model instance
 * @throws {Error} If API key is not configured or initialization fails
 */
function initializeGeminiModel() {
  console.log("\n🚀 [GEMINI CONFIG] Initializing Gemini model...");
  
  try {
    // Validate API key
    const apiKey = validateApiKey();

    // Create client
    console.log("🔧 [GEMINI CONFIG] Creating GoogleGenerativeAI client...");
    const client = new GoogleGenerativeAI(apiKey);
    console.log("✅ [GEMINI CONFIG] GoogleGenerativeAI client created");

    // Get model
   console.log('🔧 [GEMINI CONFIG] Initializing model: "gemini-2.5-flash"...');
   const model = client.getGenerativeModel({
  model: "gemini-2.5-flash",
   });
   console.log('✅ [GEMINI CONFIG] Model "gemini-2.5-flash" initialized');

    console.log("✅ [GEMINI CONFIG] Gemini API initialized successfully\n");

    return model;
  } catch (error) {
    console.error("\n❌ ===== GEMINI INITIALIZATION ERROR =====");
    console.error(`❌ [GEMINI CONFIG] Error type: ${error.constructor.name}`);
    console.error(`❌ [GEMINI CONFIG] Error message: ${error.message}`);
    
    if (error.code) {
      console.error(`❌ [GEMINI CONFIG] Error code: ${error.code}`);
    }
    
    if (error.stack) {
      console.error(`❌ [GEMINI CONFIG] Stack trace:`);
      console.error(error.stack);
    }
    
    console.error("❌ ======================================\n");
    throw error;
  }
}

/**
 * Gemini model instance for generating interview questions and feedback
 * @type {Object|null}
 */
let geminiModel;

try {
  geminiModel = initializeGeminiModel();
  console.log("✨ [SERVER] Gemini integration ready for use!\n");
} catch (error) {
  console.error("\n⚠️  [SERVER] WARNING: Gemini integration failed to initialize");
  console.error("⚠️  [SERVER] Interview AI features will NOT be available");
  console.error(`⚠️  [SERVER] Reason: ${error.message}`);
  console.error("⚠️  [SERVER] Please check your configuration and try again\n");

  // Gemini model will be null - the controller will handle this
  geminiModel = null;

  // Uncomment below line to exit process on Gemini initialization failure
  // process.exit(1);
}

module.exports = geminiModel;
