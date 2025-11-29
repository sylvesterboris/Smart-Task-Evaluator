const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Load .env.local manually
const envPath = path.resolve(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const envConfig = {};
envContent.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    envConfig[key.trim()] = value.trim();
  }
});

const genAI = new GoogleGenerativeAI(envConfig.AI_API_KEY);

async function testModel() {
  try {
    console.log("Testing gemini-2.0-flash-lite with new key...");
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
    const result = await model.generateContent("Hello");
    console.log("gemini-2.0-flash-lite works!");
    console.log("Response:", result.response.text());
  } catch (error) {
    console.error("gemini-2.0-flash-lite failed:", error.message);
  }
}

testModel();
