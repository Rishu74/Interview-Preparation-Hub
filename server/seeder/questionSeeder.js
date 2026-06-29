require("dotenv").config();
const mongoose = require("mongoose");
const Question = require("../models/Question");

// MongoDB Connection URI
const MONGODB_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/interview_hub";

// Question Data - 25 MCQ Questions (5 per category)
const questionsData = [
  // JavaScript Questions (5)
  {
    question: "What is the difference between 'let' and 'var' in JavaScript?",
    options: [
      "No difference, they are same",
      "'let' is block-scoped while 'var' is function-scoped",
      "'var' is block-scoped while 'let' is function-scoped",
      "'let' cannot be redeclared but 'var' can be",
    ],
    correctAnswer: 1,
    category: "JavaScript",
    difficulty: "Easy",
  },
  {
    question: "What is a closure in JavaScript?",
    options: [
      "A function that returns another function",
      "A function that has access to variables from its outer scope even after the outer function returns",
      "A loop that closes automatically",
      "A special type of variable",
    ],
    correctAnswer: 1,
    category: "JavaScript",
    difficulty: "Medium",
  },
  {
    question: "What is the output of: typeof null?",
    options: ["'null'", "'object'", "'undefined'", "'boolean'"],
    correctAnswer: 1,
    category: "JavaScript",
    difficulty: "Easy",
  },
  {
    question: "What is the difference between '==' and '===' in JavaScript?",
    options: [
      "'==' is strict equality, '===' is loose equality",
      "'==' performs type coercion, '===' checks strict equality without type coercion",
      "They are identical",
      "'===' is outdated and should not be used",
    ],
    correctAnswer: 1,
    category: "JavaScript",
    difficulty: "Easy",
  },
  {
    question: "What is the purpose of Promise.all()?",
    options: [
      "To execute promises one after another in sequence",
      "To wait for all promises to resolve or reject if any fails",
      "To convert a promise to a callback",
      "To create a new promise",
    ],
    correctAnswer: 1,
    category: "JavaScript",
    difficulty: "Medium",
  },

  // React Questions (5)
  {
    question: "What is JSX?",
    options: [
      "A JavaScript template language",
      "A syntax extension for JavaScript that produces React elements",
      "A CSS framework for React",
      "A state management library",
    ],
    correctAnswer: 1,
    category: "React",
    difficulty: "Easy",
  },
  {
    question: "What is the difference between state and props in React?",
    options: [
      "State is passed down to components, props are managed internally",
      "Props are passed down to components, state is managed internally",
      "They are the same thing",
      "State is used for styling, props are for data",
    ],
    correctAnswer: 1,
    category: "React",
    difficulty: "Easy",
  },
  {
    question: "What is the purpose of useEffect hook?",
    options: [
      "To manage component state",
      "To perform side effects in functional components",
      "To optimize component rendering",
      "To handle form submissions",
    ],
    correctAnswer: 1,
    category: "React",
    difficulty: "Easy",
  },
  {
    question: "What is React Context API used for?",
    options: [
      "To manage component styling",
      "To share data between components without prop drilling",
      "To create animations",
      "To fetch data from APIs",
    ],
    correctAnswer: 1,
    category: "React",
    difficulty: "Medium",
  },
  {
    question: "What is the Virtual DOM in React?",
    options: [
      "A representation of the real DOM in JavaScript",
      "A virtual environment for testing",
      "An alternative to the actual DOM that improves performance",
      "A tool for debugging",
    ],
    correctAnswer: 0,
    category: "React",
    difficulty: "Medium",
  },

  // Node.js Questions (5)
  {
    question: "What is Node.js?",
    options: [
      "A client-side JavaScript framework",
      "A server-side runtime environment for executing JavaScript",
      "A database management system",
      "A CSS preprocessor",
    ],
    correctAnswer: 1,
    category: "Node.js",
    difficulty: "Easy",
  },
  {
    question: "What is npm?",
    options: [
      "A programming language",
      "A database technology",
      "The Node Package Manager for installing and managing JavaScript packages",
      "A cloud computing service",
    ],
    correctAnswer: 2,
    category: "Node.js",
    difficulty: "Easy",
  },
  {
    question: "What is the purpose of the package.json file?",
    options: [
      "To store sensitive configuration data",
      "To define project metadata, dependencies, and scripts",
      "To compile JavaScript code",
      "To manage database connections",
    ],
    correctAnswer: 1,
    category: "Node.js",
    difficulty: "Easy",
  },
  {
    question: "What is middleware in Express.js?",
    options: [
      "A database layer",
      "A function that processes requests before reaching the route handler",
      "A CSS preprocessor",
      "A version control system",
    ],
    correctAnswer: 1,
    category: "Node.js",
    difficulty: "Easy",
  },
  {
    question: "How do you handle asynchronous operations in Node.js?",
    options: [
      "Using setTimeout only",
      "Callbacks, Promises, and async/await",
      "Synchronous operations only",
      "Using while loops",
    ],
    correctAnswer: 1,
    category: "Node.js",
    difficulty: "Medium",
  },

  // Database Questions (5)
  {
    question: "What is a database?",
    options: [
      "A programming language",
      "A server operating system",
      "An organized collection of structured data stored and accessed electronically",
      "A web browser",
    ],
    correctAnswer: 2,
    category: "Database",
    difficulty: "Easy",
  },
  {
    question: "What is the difference between SQL and NoSQL databases?",
    options: [
      "SQL is faster than NoSQL",
      "SQL uses tables with predefined schema, NoSQL uses flexible document-based structure",
      "NoSQL cannot store data",
      "SQL is only for web development",
    ],
    correctAnswer: 1,
    category: "Database",
    difficulty: "Easy",
  },
  {
    question: "What is a primary key?",
    options: [
      "The most important table in the database",
      "A unique identifier for each record in a table",
      "A password to access the database",
      "The first column in a table",
    ],
    correctAnswer: 1,
    category: "Database",
    difficulty: "Easy",
  },
  {
    question: "What is MongoDB?",
    options: [
      "A relational database",
      "A NoSQL document-oriented database that stores data in JSON-like BSON format",
      "A SQL database for MongoDB",
      "A backup service",
    ],
    correctAnswer: 1,
    category: "Database",
    difficulty: "Easy",
  },
  {
    question: "What is ACID in databases?",
    options: [
      "A chemical compound",
      "Properties ensuring reliable database transactions: Atomicity, Consistency, Isolation, Durability",
      "A type of encryption",
      "A database optimization technique",
    ],
    correctAnswer: 1,
    category: "Database",
    difficulty: "Medium",
  },

  // DSA Questions (5)
  {
    question: "What is Big O notation?",
    options: [
      "A way to name variables",
      "A notation used to analyze and describe the performance of algorithms in terms of time and space complexity",
      "A programming language",
      "A sorting algorithm",
    ],
    correctAnswer: 1,
    category: "DSA",
    difficulty: "Easy",
  },
  {
    question: "What is the time complexity of binary search?",
    options: [
      "O(n)",
      "O(n log n)",
      "O(log n)",
      "O(1)",
    ],
    correctAnswer: 2,
    category: "DSA",
    difficulty: "Easy",
  },
  {
    question: "What is the difference between an array and a linked list?",
    options: [
      "Arrays are faster for all operations",
      "Arrays have fixed size and allow random access, linked lists are dynamic and require sequential access",
      "Linked lists can hold more data",
      "Arrays cannot store strings",
    ],
    correctAnswer: 1,
    category: "DSA",
    difficulty: "Easy",
  },
  {
    question: "What is the time complexity of merge sort?",
    options: [
      "O(n^2)",
      "O(n log n)",
      "O(log n)",
      "O(n)",
    ],
    correctAnswer: 1,
    category: "DSA",
    difficulty: "Easy",
  },
  {
    question: "What is dynamic programming?",
    options: [
      "Programming that changes at runtime",
      "An optimization technique that solves problems by breaking them into overlapping subproblems and storing solutions",
      "A way to manage program memory",
      "A programming language",
    ],
    correctAnswer: 1,
    category: "DSA",
    difficulty: "Medium",
  },
];

// Seed the database
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("✓ Connected to MongoDB");

    // Clear existing questions
    await Question.deleteMany({});
    console.log("✓ Cleared existing questions");

    // Insert new questions
    await Question.insertMany(questionsData);
    console.log(`✓ Successfully inserted ${questionsData.length} questions`);

    // Verify insertion
    const count = await Question.countDocuments();
    console.log(`✓ Total questions in database: ${count}`);

    // Display breakdown by category
    const categories = ["JavaScript", "React", "Node.js", "Database", "DSA"];
    for (const category of categories) {
      const categoryCount = await Question.countDocuments({ category });
      console.log(`  - ${category}: ${categoryCount} questions`);
    }

    // Close connection
    await mongoose.disconnect();
    console.log("✓ Database connection closed");
  } catch (error) {
    console.error("✗ Error seeding database:", error.message);
    process.exit(1);
  }
};

// Run seeder if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
