import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface SummaryReport {
  overallAssessment: string;
  activeStudentPercentage: number;
  categoryDeepDive: {
    category: string;
    status: 'Excellence' | 'Steady' | 'Attention Required';
    summary: string;
  }[];
  recommendations: string[];
}

export const generateClassReport = async (studentData: any, focus: 'mastery' | 'engagement' | 'general' = 'general'): Promise<SummaryReport> => {
  const prompt = `
    Analyze the following student performance data and provide a comprehensive class report summary.
    The current focus of this report is: ${focus.toUpperCase()}.
    
    Data: ${JSON.stringify(studentData)}
    
    The report should include:
    1. An overall assessment of the class's progress.
    2. A calculated "activeStudentPercentage" representing the percentage of students who are actively answering modules (consider students with completed modules or high accuracy as active).
    3. A deep dive into categories (Reading, Numeracy, Science, Communication) based on accuracy and completion.
    4. Actionable recommendations for the teacher.
    
    If the focus is ENGAGEMENT, provide more detail on participation rates and how to improve active answering.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallAssessment: { type: Type.STRING },
            activeStudentPercentage: { type: Type.NUMBER },
            categoryDeepDive: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  status: { 
                    type: Type.STRING,
                    enum: ['Excellence', 'Steady', 'Attention Required']
                  },
                  summary: { type: Type.STRING }
                },
                required: ['category', 'status', 'summary']
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['overallAssessment', 'activeStudentPercentage', 'categoryDeepDive', 'recommendations']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating report:", error);
    throw error;
  }
};
