
import { GoogleGenAI, Type } from "@google/genai";
import { ScreeningResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error("Failed to read file as data URL"));
      }
      resolve(reader.result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });

export const screenResume = async (
  jobDescription: string,
  resumeFile: File
): Promise<ScreeningResult> => {
  try {
    const base64Resume = await fileToBase64(resumeFile);

    const prompt = `You are an expert HR professional and technical recruiter with decades of experience. Your task is to analyze the provided resume against the given job description. Provide a detailed, unbiased, and professional screening report. Evaluate the candidate's skills, experience, and qualifications as they relate to the role's requirements.

Job Description:
---
${jobDescription}
---

Candidate's Resume is attached.

Please provide your analysis in the specified JSON format. The match score should be a percentage from 0 to 100, representing how well the candidate's resume aligns with the job description. The summary should be a concise paragraph. Strengths and weaknesses should be specific points with brief justifications.`;

    const schema = {
      type: Type.OBJECT,
      properties: {
        matchScore: {
          type: Type.INTEGER,
          description: "A score from 0 to 100 representing the resume's match to the job description.",
        },
        summary: {
          type: Type.STRING,
          description: "A concise summary of the candidate's fit for the role.",
        },
        strengths: {
          type: Type.ARRAY,
          description: "A list of key strengths and matching qualifications.",
          items: {
            type: Type.OBJECT,
            properties: {
              area: { type: Type.STRING, description: "The area of strength (e.g., 'React Experience')." },
              reason: { type: Type.STRING, description: "A brief justification for this strength." },
            },
            required: ['area', 'reason'],
          },
        },
        weaknesses: {
          type: Type.ARRAY,
          description: "A list of weaknesses or areas where the resume is lacking.",
          items: {
            type: Type.OBJECT,
            properties: {
              area: { type: Type.STRING, description: "The area of weakness (e.g., 'Missing Skill: AWS')." },
              reason: { type: Type.STRING, description: "A brief explanation of this weakness." },
            },
            required: ['area', 'reason'],
          },
        },
      },
      required: ['matchScore', 'summary', 'strengths', 'weaknesses'],
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: resumeFile.type,
              data: base64Resume,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const jsonText = response.text.trim();
    const result: ScreeningResult = JSON.parse(jsonText);
    return result;

  } catch (error) {
    console.error("Error screening resume:", error);
    throw new Error("Failed to get screening result from Gemini API. Please check the console for details.");
  }
};
