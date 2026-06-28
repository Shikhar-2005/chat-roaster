require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

if (!process.env.GEMINI_API_KEY) {
  console.error("Error: GEMINI_API_KEY is missing from environment variables.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/roast', upload.single('chatFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Missing file upload" });
    }

    const rawText = req.file.buffer.toString('utf-8');
    const lines = rawText.split('\n');
    
    // Process snippet to manage context window limits
    const chatSnippet = lines.slice(-1200).join('\n');

    const prompt = `Act as an unfiltered, highly observant behavioral analyst with a sharp, roasting sense of humor. Read the following group chat log. Output a 'Group Dynamics Report' that:
    1. Summarizes the true, unfiltered dynamic of the group.
    2. Identifies the specific archetype of each person.
    3. Brutally but accurately roasts their communication style, response times, and personality quirks based solely on the text.
    4. Determines who is secretly holding the group together and who is the most chaotic.
    
    Here is the chat text:
    ${chatSnippet}`;

    // Updated model to gemini-1.5-pro for wider regional compatibility
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
    const result = await model.generateContent(prompt);
    
    res.json({ roast: result.response.text() });
  } catch (error) {
    console.error("API Processing Error:", error);
    res.status(500).json({ error: "Server error during AI processing. Check terminal logs." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`Local URL: http://localhost:${PORT}`);
});