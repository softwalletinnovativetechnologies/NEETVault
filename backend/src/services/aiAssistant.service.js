import StudentProfile from "../models/StudentProfile.model.js";
import Exam from "../models/Exam.model.js";
import ApiError from "../utils/ApiError.js";

class AIAssistantService {
  async getActiveExamContext(studentId) {
    const profile = await StudentProfile.findOne({ user: studentId }).populate("activeExam");
    if (!profile || !profile.activeExam) {
      const defaultExam = await Exam.findOne();
      return { examId: defaultExam?._id || null, examCode: defaultExam?.code || "NEET_UG" };
    }
    return { examId: profile.activeExam._id, examCode: profile.activeExam.code || "NEET_UG" };
  }

  async getLearningAssistantInsights(studentId) {
    const { examCode } = await this.getActiveExamContext(studentId);
    return { examCode, overallAccuracy: 75, totalAttempts: 10 };
  }

  async askAITutor(studentId, body) {
    const { questionText, history, clientExamCode } = body;
    if (!questionText || !questionText.trim()) {
      throw new ApiError(400, "Question text is required for AI tutor.");
    }
    const { examCode } = await this.getActiveExamContext(studentId);
    const activeExamCode = clientExamCode || examCode;

    // Check for Gemini API key configuration
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.AI_API_KEY;
    if (!apiKey) {
      throw new ApiError(503, "AI Tutor service is currently unconfigured. Missing Gemini API key in backend environment.");
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    // Build conversation contents for Gemini API (v1beta generateContent)
    // Map existing history (array of { sender: 'user' | 'ai', text: string }) to Gemini content role format ('user' | 'model')
    const contents = [];
    
    // Include system instruction or active exam context in system / preamble / prompt
    const systemContext = `You are an expert AI tutor for NEETVault, specialized in preparing students for competitive medical and engineering entrance exams (${activeExamCode}). Provide precise, educational, clear, and structured explanations.`;

    if (Array.isArray(history)) {
      for (const msg of history) {
        const role = msg.sender === "user" ? "user" : "model";
        const text = msg.text || "";
        if (text.trim()) {
          contents.push({
            role: role,
            parts: [{ text: text }]
          });
        }
      }
    }

    // Add current question with exam context preamble if not already containing it
    const fullPrompt = `[Exam Context: ${activeExamCode}]\n${systemContext}\n\nStudent Question: ${questionText.trim()}`;
    contents.push({
      role: "user",
      parts: [{ text: fullPrompt }]
    });

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ contents })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Gemini API error status ${response.status}:`, errorText);

        if (response.status === 401 || response.status === 403) {
          throw new ApiError(401, "Invalid or unauthorized Gemini API key.");
        }
        if (response.status === 429) {
          throw new ApiError(429, "Gemini API quota exhausted. Please try again later.");
        }
        if (response.status === 503 || response.status === 502) {
          throw new ApiError(503, "Gemini AI service is temporarily unavailable.");
        }
        if (response.status === 404) {
          throw new ApiError(500, `Invalid Gemini model configuration (${model}).`);
        }
        throw new ApiError(502, `Gemini API error (HTTP ${response.status}).`);
      }

      const data = await response.json();
      
      // Extract generated text from candidates
      const candidate = data.candidates?.[0];
      const aiResponseText = candidate?.content?.parts?.[0]?.text;

      if (!aiResponseText) {
        throw new ApiError(502, "Received empty response from Gemini AI tutor.");
      }

      return {
        aiResponse: aiResponseText,
        examCode: activeExamCode,
        modelUsed: model
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      
      // Check for network timeout or fetch errors
      if (err.name === "AbortError" || err.code === "ETIMEDOUT" || err.code === "UND_ERR_CONNECT_TIMEOUT") {
        throw new ApiError(504, "Network timeout communicating with Gemini AI tutor.");
      }

      console.error("AI Tutor service error:", err.message);
      throw new ApiError(503, "AI Tutor service is temporarily unavailable.");
    }
  }
}

export default new AIAssistantService();



