import Groq from 'groq-sdk';

let groqClient = null;

/**
 * Initialize Groq client
 */
const getGroqClient = () => {
    if (!groqClient) {
        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey) {
            throw new Error('GROQ_API_KEY not configured in environment variables');
        }

        groqClient = new Groq({ apiKey });
    }

    return groqClient;
};

/**
 * Generate career advice using LLM
 * @param {string} resumeText - Resume text content
 * @param {string} jobDescription - Job description text
 * @param {Object} atsMetrics - ATS score and metrics
 * @returns {Promise<string>} Career advice
 */
export const generateCareerAdvice = async (resumeText, jobDescription, atsMetrics) => {
    try {
        const groq = getGroqClient();

        // Create structured prompt
        const prompt = `You are an expert career advisor and resume consultant. Analyze the following resume against a job description and provide specific, actionable advice.

RESUME:
${resumeText.substring(0, 3000)}

JOB DESCRIPTION:
${jobDescription.substring(0, 2000)}

ATS ANALYSIS RESULTS:
- ATS Score: ${atsMetrics.ats_score}/100
- Category: ${atsMetrics.category}
- Similarity: ${(atsMetrics.similarity * 100).toFixed(1)}%

Please provide detailed advice in the following format:

## Strengths
Identify 3-4 specific strengths of this resume for this role.

## Missing Keywords & Skills
List important keywords, skills, or qualifications from the job description that are missing or underrepresented in the resume.

## Recommendations to Improve ATS Score
Provide 4-5 specific, actionable recommendations to improve the resume's fit for this role.

## Formatting & Structure Tips
Suggest any improvements to resume formatting or structure that would help with ATS systems.

Be specific, constructive, and focus on actionable improvements. Use bullet points for clarity.`;

        // Call Groq API
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            max_tokens: 2000,
            top_p: 1,
        });

        const advice = completion.choices[0]?.message?.content;

        if (!advice) {
            throw new Error('No advice generated from LLM');
        }

        return advice;

    } catch (error) {
        console.error('LLM service error:', error);

        // Return helpful error message
        if (error.message?.includes('GROQ_API_KEY')) {
            throw new Error('LLM service not configured. Please add GROQ_API_KEY to environment variables.');
        }

        throw new Error(`Failed to generate career advice: ${error.message}`);
    }
};
