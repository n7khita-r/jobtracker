import pdf from 'pdf-parse/lib/pdf-parse.js';

/**
 * Extract text from PDF buffer
 * @param {Buffer} pdfBuffer - PDF file buffer
 * @returns {Promise<string>} Extracted text
 */
export const extractTextFromPDF = async (pdfBuffer) => {
    try {
        const data = await pdf(pdfBuffer);

        // Clean and normalize the text
        let text = data.text;

        // Remove excessive whitespace
        text = text.replace(/\s+/g, ' ');

        // Remove page numbers and common artifacts
        text = text.replace(/\d+\s*$/gm, '');

        // Trim
        text = text.trim();

        return text;
    } catch (error) {
        console.error('PDF extraction error:', error);
        throw new Error('Failed to extract text from PDF');
    }
};

/**
 * Validate PDF file
 * @param {Object} file - Multer file object
 * @returns {boolean} Is valid PDF
 */
export const validatePDF = (file) => {
    if (!file) {
        return false;
    }

    // Check mimetype
    if (file.mimetype !== 'application/pdf') {
        return false;
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
        return false;
    }

    return true;
};
