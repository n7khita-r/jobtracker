import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';

const ResumeScoringPage = () => {
    const { authAxios } = useAuth();

    // State management
    const [resumeFile, setResumeFile] = useState(null);
    const [resumeText, setResumeText] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [atsMetrics, setAtsMetrics] = useState(null);
    const [advice, setAdvice] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [currentStep, setCurrentStep] = useState('upload'); // upload, calculating, results

    // Handle file selection
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.type !== 'application/pdf') {
                setError('Please upload a PDF file');
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                return;
            }
            setResumeFile(file);
            setError('');
        }
    };

    // Extract text from PDF
    const extractResumeText = async () => {
        try {
            const formData = new FormData();
            formData.append('resume', resumeFile);

            const res = await authAxios.post('/api/scoring/extract-resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            return res.data.resumeText;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to extract resume text');
        }
    };

    // Calculate ATS score
    const calculateScore = async (text, desc) => {
        try {
            const res = await authAxios.post('/api/scoring/calculate', {
                resumeText: text,
                jobDescription: desc
            });

            return res.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to calculate ATS score');
        }
    };

    // Get career advice
    const getAdvice = async (text, desc, metrics) => {
        try {
            const res = await authAxios.post('/api/scoring/get-advice', {
                resumeText: text,
                jobDescription: desc,
                atsMetrics: metrics
            });

            return res.data.advice;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to generate career advice');
        }
    };

    // Handle full analysis
    const handleAnalyze = async () => {
        if (!resumeFile) {
            setError('Please upload a resume PDF');
            return;
        }

        if (!jobDescription || jobDescription.length < 50) {
            setError('Please enter a job description (at least 50 characters)');
            return;
        }

        setLoading(true);
        setError('');
        setCurrentStep('calculating');

        try {
            // Step 1: Extract text from PDF
            const text = await extractResumeText();
            setResumeText(text);

            // Step 2: Calculate ATS score
            const metrics = await calculateScore(text, jobDescription);
            setAtsMetrics(metrics);

            // Step 3: Get career advice
            const careerAdvice = await getAdvice(text, jobDescription, metrics);
            setAdvice(careerAdvice);

            setCurrentStep('results');
        } catch (err) {
            setError(err.message);
            setCurrentStep('upload');
        } finally {
            setLoading(false);
        }
    };

    // Reset to start over
    const handleReset = () => {
        setResumeFile(null);
        setResumeText('');
        setJobDescription('');
        setAtsMetrics(null);
        setAdvice('');
        setError('');
        setCurrentStep('upload');
    };

    // Get score color based on category
    const getScoreColor = (score) => {
        if (score >= 70) return 'var(--primary)';
        if (score >= 50) return 'var(--text-secondary)';
        return 'var(--text-muted)';
    };

    return (
        <div className="layout">
            <div className="section-header" style={{ marginBottom: 32 }}>
                <div>
                    <h1>Resume Scoring</h1>
                    <p className="text-muted" style={{ fontSize: 16, marginTop: 8 }}>
                        Analyze your resume against a job description using AI-powered ATS scoring
                    </p>
                </div>
                {currentStep === 'results' && (
                    <button className="btn ghost" onClick={handleReset}>
                        New Analysis
                    </button>
                )}
            </div>

            {currentStep === 'upload' && (
                <div className="grid grid-2" style={{ gap: 32 }}>
                    {/* Left: Upload Resume */}
                    <div className="card">
                        <h2 style={{ marginBottom: 20, fontSize: 20 }}>Upload Resume</h2>
                        <div className="stack-vertical" style={{ gap: 16 }}>
                            <div>
                                <label>Resume PDF</label>
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleFileSelect}
                                    style={{ padding: '12px' }}
                                />
                                {resumeFile && (
                                    <p className="text-muted" style={{ marginTop: 8, fontSize: 14 }}>
                                        Selected: {resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Job Description */}
                    <div className="card">
                        <h2 style={{ marginBottom: 20, fontSize: 20 }}>Job Description</h2>
                        <div>
                            <label>Paste Job Description</label>
                            <textarea
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                placeholder="Paste the complete job description here..."
                                rows={10}
                                style={{ resize: 'vertical' }}
                            />
                            <p className="text-muted" style={{ marginTop: 8, fontSize: 14 }}>
                                {jobDescription.length} characters
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Action Button */}
            {currentStep === 'upload' && (
                <div style={{ marginTop: 32, textAlign: 'center' }}>
                    {error && <div className="error">{error}</div>}
                    <button
                        className="btn"
                        onClick={handleAnalyze}
                        disabled={loading || !resumeFile || !jobDescription}
                        style={{ minWidth: 200, padding: '14px 32px' }}
                    >
                        {loading ? 'Analyzing...' : 'Analyze Resume'}
                    </button>
                </div>
            )}

            {/* Loading State */}
            {currentStep === 'calculating' && (
                <div className="card" style={{ textAlign: 'center', padding: 64 }}>
                    <h2 style={{ marginBottom: 16 }}>Analyzing Your Resume...</h2>
                    <p className="text-muted" style={{ marginBottom: 24 }}>
                        This may take 5-15 seconds
                    </p>
                    <div style={{
                        display: 'inline-block',
                        width: 40,
                        height: 40,
                        border: '4px solid var(--border)',
                        borderTop: '4px solid var(--primary)',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                    }} />
                    <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
                </div>
            )}

            {/* Results */}
            {currentStep === 'results' && atsMetrics && (
                <div className="grid grid-2" style={{ gap: 32 }}>
                    {/* Left: ATS Score Panel */}
                    <div className="card">
                        <h2 style={{ marginBottom: 24, fontSize: 20 }}>ATS Score Results</h2>

                        {/* Large Score Display */}
                        <div style={{ textAlign: 'center', marginBottom: 32 }}>
                            <div style={{
                                fontSize: 72,
                                fontWeight: 900,
                                color: getScoreColor(atsMetrics.ats_score),
                                lineHeight: 1,
                                marginBottom: 8
                            }}>
                                {atsMetrics.ats_score.toFixed(2)}
                            </div>
                            <div style={{ fontSize: 18, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
                                Out of 100
                            </div>
                        </div>

                        {/* Category Badge */}
                        <div style={{ textAlign: 'center', marginBottom: 32 }}>
                            <span
                                className="status-pill"
                                style={{
                                    fontSize: 16,
                                    padding: '10px 20px',
                                    background: getScoreColor(atsMetrics.ats_score) + '20',
                                    color: getScoreColor(atsMetrics.ats_score),
                                    border: `2px solid ${getScoreColor(atsMetrics.ats_score)}`
                                }}
                            >
                                {atsMetrics.category}
                            </span>
                        </div>

                        {/* Metrics */}
                        <div className="stack-vertical" style={{ gap: 16 }}>
                            <div style={{
                                padding: '16px',
                                background: 'var(--bg-tertiary)',
                                borderRadius: '10px',
                                border: '2px solid var(--border)'
                            }}>
                                <div className="text-muted" style={{ fontSize: 14, marginBottom: 4 }}>
                                    Similarity Score
                                </div>
                                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>
                                    {(atsMetrics.similarity * 100).toFixed(1)}%
                                </div>
                            </div>

                            <div style={{
                                padding: '16px',
                                background: 'var(--bg-tertiary)',
                                borderRadius: '10px',
                                border: '2px solid var(--border)'
                            }}>
                                <div className="text-muted" style={{ fontSize: 14, marginBottom: 4 }}>
                                    Confidence Level
                                </div>
                                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>
                                    {(atsMetrics.confidence * 100).toFixed(0)}%
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Career Advice Panel */}
                    <div className="card">
                        <h2 style={{ marginBottom: 24, fontSize: 20 }}>Career Advice</h2>

                        {advice ? (
                            <div style={{
                                fontSize: 15,
                                lineHeight: 1.7,
                                color: 'var(--text-primary)',
                                whiteSpace: 'pre-wrap'
                            }}>
                                {advice.split('\n').map((line, idx) => {
                                    // Format headings
                                    if (line.startsWith('##')) {
                                        return (
                                            <h3 key={idx} style={{
                                                fontSize: 18,
                                                fontWeight: 700,
                                                marginTop: idx > 0 ? 24 : 0,
                                                marginBottom: 12,
                                                color: 'var(--primary)'
                                            }}>
                                                {line.replace(/^##\s*/, '')}
                                            </h3>
                                        );
                                    }
                                    // Format bullet points
                                    if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
                                        return (
                                            <div key={idx} style={{ marginBottom: 8, paddingLeft: 16 }}>
                                                <span style={{ color: 'var(--primary)', marginRight: 8 }}>•</span>
                                                {line.replace(/^[-*]\s*/, '')}
                                            </div>
                                        );
                                    }
                                    // Regular paragraphs
                                    if (line.trim()) {
                                        return <p key={idx} style={{ marginBottom: 12 }}>{line}</p>;
                                    }
                                    return null;
                                })}
                            </div>
                        ) : (
                            <p className="text-muted">Generating advice...</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResumeScoringPage;
