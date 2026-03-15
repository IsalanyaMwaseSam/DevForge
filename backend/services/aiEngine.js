const { GoogleGenerativeAI } = require("@google/generative-ai");
const { poolPromise, sql } = require('../config/db');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const runInference = async (prompt, provider = 'local') => {
  if (provider === 'local') {
    try {
      // Connecting to local Ollama instance
      const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.LOCAL_AI_MODEL || 'llama3',
          prompt: prompt,
          stream: false,
          format: 'json'
        })
      });
      
      if (!response.ok) throw new Error('Ollama connection failed');
      
      const data = await response.json();
      // Ollama returns the string in 'response' field
      let text = data.response;
      return JSON.parse(text);
    } catch (err) {
      console.warn("Local AI failed, falling back to Gemini if available:", err.message);
      if (!process.env.GEMINI_API_KEY) throw err;
      return runGeminiInference(prompt);
    }
  } else {
    return runGeminiInference(prompt);
  }
};

const runGeminiInference = async (prompt) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  let text = response.text();
  text = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(text);
};

const analyzeRequirements = async (requirements, projectType, projectId) => {
  let provider = process.env.AI_PROVIDER || 'local';
  
  // Try to lookup DB settings for this project
  if (projectId) {
    try {
      const pool = await poolPromise;
      const result = await pool.request()
        .input('projectId', sql.Int, projectId)
        .query('SELECT AiEngine FROM ProjectSettings WHERE ProjectId = @projectId');
        
      if (result.recordset.length > 0) {
        provider = result.recordset[0].AiEngine || 'local';
      }
    } catch (dbErr) {
      console.error("Failed to fetch project AI settings, using default:", dbErr);
    }
  }

  const prompt = `
    As an AI Project Planning Assistant, analyze the following project requirements and generate a list of tasks.
    Project Type: ${projectType === 1 ? 'Software Development' : 'General Business'}
    Requirements Context: ${requirements}

    Respond ONLY with a valid JSON array of task objects. Each object MUST have:
    - title: (string)
    - description: (string)
    - priority: (string: "Low", "Medium", "High")
    - estimatedHours: (number)
    ${projectType === 1 
      ? '- storyPoints: (number)\n- epic: (string)\n- bugLabel: (boolean)' 
      : '- phase: (string: e.g., "Planning", "Execution")\n- milestone: (boolean)'}
  `;

  return await runInference(prompt, provider);
};

module.exports = { analyzeRequirements, runInference };
