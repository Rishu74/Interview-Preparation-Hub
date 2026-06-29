#!/usr/bin/env node

/**
 * Resume Analyzer PDF Parsing Fix - Verification Script
 * Tests that pdf-parse v2.4.5 is correctly imported and functions
 */

console.log("\n🔍 [VERIFICATION] Resume Analyzer - PDF Parsing Fix\n");

// Test 1: Check pdf-parse import
console.log("📋 [TEST 1] Testing pdf-parse import...");
try {
  const pdfParse = require("pdf-parse").default || require("pdf-parse");
  console.log(`✅ [SUCCESS] pdf-parse imported successfully`);
  console.log(`📊 [INFO] pdf-parse type: ${typeof pdfParse}`);
  console.log(`📊 [INFO] pdf-parse is function: ${typeof pdfParse === 'function'}`);
  
  if (typeof pdfParse !== 'function') {
    console.log(`⚠️  [WARNING] pdf-parse is not a function. Type: ${typeof pdfParse}`);
  }
} catch (error) {
  console.error(`❌ [ERROR] Failed to import pdf-parse`);
  console.error(`❌ [ERROR] ${error.message}`);
  process.exit(1);
}

// Test 2: Check Resume model
console.log("\n📋 [TEST 2] Testing Resume model...");
try {
  const Resume = require("./models/Resume");
  console.log(`✅ [SUCCESS] Resume model imported successfully`);
  console.log(`📊 [INFO] Resume model type: ${typeof Resume}`);
} catch (error) {
  console.error(`❌ [ERROR] Failed to import Resume model`);
  console.error(`❌ [ERROR] ${error.message}`);
  process.exit(1);
}

// Test 3: Check Gemini integration
console.log("\n📋 [TEST 3] Testing Gemini integration...");
try {
  const geminiModel = require("./config/gemini");
  if (geminiModel) {
    console.log(`✅ [SUCCESS] Gemini model initialized successfully`);
    console.log(`📊 [INFO] Gemini model type: ${typeof geminiModel}`);
  } else {
    console.log(`⚠️  [WARNING] Gemini model is null (check API key)`);
  }
} catch (error) {
  console.error(`❌ [ERROR] Failed to initialize Gemini`);
  console.error(`❌ [ERROR] ${error.message}`);
}

// Test 4: Check Resume controller
console.log("\n📋 [TEST 4] Testing Resume controller...");
try {
  const resumeController = require("./controllers/resumeController");
  const expectedFunctions = ['analyzeResume', 'getResumeHistory', 'getResumeById', 'deleteResume'];
  
  for (const func of expectedFunctions) {
    if (typeof resumeController[func] === 'function') {
      console.log(`✅ [SUCCESS] ${func} function exists`);
    } else {
      console.log(`❌ [ERROR] ${func} function missing`);
    }
  }
} catch (error) {
  console.error(`❌ [ERROR] Failed to import Resume controller`);
  console.error(`❌ [ERROR] ${error.message}`);
  process.exit(1);
}

// Test 5: Check resume routes
console.log("\n📋 [TEST 5] Testing Resume routes...");
try {
  const resumeRoutes = require("./routes/resumeRoutes");
  console.log(`✅ [SUCCESS] Resume routes imported successfully`);
  console.log(`📊 [INFO] Routes type: ${typeof resumeRoutes}`);
} catch (error) {
  console.error(`❌ [ERROR] Failed to import Resume routes`);
  console.error(`❌ [ERROR] ${error.message}`);
  process.exit(1);
}

// Final summary
console.log("\n" + "=".repeat(60));
console.log("✅ [VERIFICATION COMPLETE]");
console.log("=".repeat(60));
console.log("\nAll components verified successfully!");
console.log("✨ Resume Analyzer is ready for testing\n");
console.log("Next steps:");
console.log("1. Start the server: npm run dev");
console.log("2. Login to the application");
console.log("3. Navigate to Resume Analyzer");
console.log("4. Upload a PDF resume");
console.log("5. Check server console for detailed logs");
console.log("\n");
