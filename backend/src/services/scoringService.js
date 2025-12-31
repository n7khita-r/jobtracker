import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Calculate ATS score using Python ML model
 * @param {string} resumeText - Resume text content
 * @param {string} jobDescription - Job description text
 * @returns {Promise<Object>} ATS score and metrics
 */
export const calculateATSScore = async (resumeText, jobDescription) => {
    return new Promise((resolve, reject) => {
        // Path to Python script and venv Python
        const scriptPath = join(__dirname, '../../ml_scripts/calculate_ats_score.py');
        const pythonPath = join(__dirname, '../../venv/bin/python3');

        // Spawn Python process from venv
        const python = spawn(pythonPath, [scriptPath]);

        let outputData = '';
        let errorData = '';

        // Collect stdout
        python.stdout.on('data', (data) => {
            outputData += data.toString();
        });

        // Collect stderr
        python.stderr.on('data', (data) => {
            errorData += data.toString();
        });

        // Handle process completion
        python.on('close', (code) => {
            if (code !== 0) {
                console.error('Python script error:', errorData);
                reject(new Error(errorData || 'Python script failed'));
                return;
            }

            try {
                const result = JSON.parse(outputData);

                if (result.error) {
                    reject(new Error(result.error));
                } else {
                    resolve(result);
                }
            } catch (error) {
                console.error('Failed to parse Python output:', outputData);
                reject(new Error('Failed to parse scoring result'));
            }
        });

        // Handle process errors
        python.on('error', (error) => {
            console.error('Failed to start Python process:', error);
            reject(new Error('Failed to start ML scoring process'));
        });

        // Send input data as JSON to stdin
        const inputData = JSON.stringify({ resumeText, jobDescription });
        python.stdin.write(inputData);
        python.stdin.end();
    });
};
