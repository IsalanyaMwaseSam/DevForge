const { analyzeRequirements } = require('../services/aiEngine');

const analyzeRequirementsController = async (req, res) => {
  const { requirements, projectType, projectId } = req.body;

  try {
    const tasks = await analyzeRequirements(requirements, projectType, projectId);
    res.json(tasks);
  } catch (err) {
    console.error("AI Analysis Error:", err);
    res.status(500).json({ message: "AI Analysis failed", error: err.message });
  }
};

module.exports = { analyzeRequirements: analyzeRequirementsController };
