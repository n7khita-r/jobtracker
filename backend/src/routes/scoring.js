import express from 'express';
import multer from 'multer';
import { extractTextFromPDF, validatePDF } from '../services/pdfService.js';
import { calculateATSScore } from '../services/scoringService.js';
import { generateCareerAdvice } from '../services/llmService.js';

const router = express.Router();

// Configure multer for memory storage (no disk writes)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed'));
        }
    }
});

/**
 * POST /api/scoring/extract-resume
 * Extract text from uploaded PDF resume
 */
router.post('/extract-resume', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        if (!validatePDF(req.file)) {
            return res.status(400).json({ message: 'Invalid PDF file' });
        }

        // Extract text from PDF
        const resumeText = await extractTextFromPDF(req.file.buffer);

        if (!resumeText || resumeText.length < 50) {
            return res.status(400).json({ message: 'Failed to extract text from PDF or text too short' });
        }

        res.json({
            resumeText,
            fileSize: req.file.size,
            fileName: req.file.originalname
        });

    } catch (error) {
        console.error('Resume extraction error:', error);
        res.status(500).json({ message: error.message || 'Failed to extract resume text' });
    }
});

/**
 * POST /api/scoring/calculate
 * Calculate ATS score for resume-job pair
 */
router.post('/calculate', async (req, res) => {
    try {
        const { resumeText, jobDescription } = req.body;

        // Validate inputs
        if (!resumeText || !jobDescription) {
            return res.status(400).json({ message: 'Resume text and job description are required' });
        }

        if (resumeText.length < 50) {
            return res.status(400).json({ message: 'Resume text is too short' });
        }

        if (jobDescription.length < 50) {
            return res.status(400).json({ message: 'Job description is too short' });
        }

        // Calculate ATS score using ML model
        const atsMetrics = await calculateATSScore(resumeText, jobDescription);

        res.json(atsMetrics);

    } catch (error) {
        console.error('ATS calculation error:', error);
        res.status(500).json({ message: error.message || 'Failed to calculate ATS score' });
    }
});

/**
 * POST /api/scoring/get-advice
 * Generate career advice using LLM
 */
router.post('/get-advice', async (req, res) => {
    try {
        const { resumeText, jobDescription, atsMetrics } = req.body;

        // Validate inputs
        if (!resumeText || !jobDescription || !atsMetrics) {
            return res.status(400).json({ message: 'Resume text, job description, and ATS metrics are required' });
        }

        // Generate advice using LLM
        const advice = await generateCareerAdvice(resumeText, jobDescription, atsMetrics);

        res.json({ advice });

    } catch (error) {
        console.error('Advice generation error:', error);
        res.status(500).json({ message: error.message || 'Failed to generate career advice' });
    }
});

/**
 * POST /api/scoring/full-analysis
 * Complete analysis: extract, score, and advise in one call
 */
router.post('/full-analysis', upload.single('resume'), async (req, res) => {
    try {
        const { jobDescription } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'No resume file uploaded' });
        }

        if (!jobDescription) {
            return res.status(400).json({ message: 'Job description is required' });
        }

        if (!validatePDF(req.file)) {
            return res.status(400).json({ message: 'Invalid PDF file' });
        }

        // Step 1: Extract resume text
        const resumeText = await extractTextFromPDF(req.file.buffer);

        if (!resumeText || resumeText.length < 50) {
            return res.status(400).json({ message: 'Failed to extract sufficient text from PDF' });
        }

        // Step 2: Calculate ATS score
        const atsMetrics = await calculateATSScore(resumeText, jobDescription);

        // Step 3: Generate advice
        const advice = await generateCareerAdvice(resumeText, jobDescription, atsMetrics);

        res.json({
            resumeText,
            atsMetrics,
            advice,
            fileName: req.file.originalname
        });

    } catch (error) {
        console.error('Full analysis error:', error);
        res.status(500).json({ message: error.message || 'Failed to complete analysis' });
    }
});

export default router;
