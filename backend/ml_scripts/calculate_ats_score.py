#!/usr/bin/env ../venv/bin/python3
"""
ATS Score Calculator
Calculates resume-job fit score using sentence transformers
"""

import sys
import json
from sentence_transformers import SentenceTransformer
from scipy.spatial.distance import cosine
import warnings

# Suppress warnings
warnings.filterwarnings('ignore')

# Global model variable (cached after first load)
_model = None

def load_model():
    """Load the sentence transformer model (cached)"""
    global _model
    if _model is None:
        try:
            # Use lightweight MiniLM model for fast CPU inference
            model_name = 'sentence-transformers/all-MiniLM-L6-v2'
            _model = SentenceTransformer(model_name, trust_remote_code=True)
        except Exception as e:
            print(json.dumps({'error': f'Failed to load model: {str(e)}'}), file=sys.stderr)
            sys.exit(1)
    return _model

def calculate_ats_score(resume_text, job_description):
    """
    Calculate ATS score between resume and job description
    
    Args:
        resume_text: Resume text content
        job_description: Job description text
    
    Returns:
        dict: Score and metrics
    """
    try:
        model = load_model()
        
        # Generate embeddings
        resume_embedding = model.encode(resume_text, convert_to_tensor=False)
        job_embedding = model.encode(job_description, convert_to_tensor=False)
        
        # Calculate cosine similarity
        similarity = 1 - cosine(resume_embedding, job_embedding)
        
        # Convert to ATS score (0-100)
        ats_score = similarity * 100
        
        # Determine category
        if ats_score >= 70:
            category = 'Good Fit'
        elif ats_score >= 50:
            category = 'Potential Fit'
        else:
            category = 'No Fit'
        
        # Return results (convert to Python floats for JSON serialization)
        return {
            'ats_score': float(round(ats_score, 2)),
            'similarity': float(round(similarity, 4)),
            'category': category,
            'confidence': float(round(abs(similarity), 2))
        }
    
    except Exception as e:
        return {'error': str(e)}

def main():
    """Main entry point"""
    try:
        # Read input from stdin (JSON format)
        input_data = json.loads(sys.stdin.read())
        
        resume_text = input_data.get('resumeText', '')
        job_description = input_data.get('jobDescription', '')
        
        if not resume_text or not job_description:
            result = {'error': 'Missing resume text or job description'}
        else:
            result = calculate_ats_score(resume_text, job_description)
        
        # Output result as JSON
        print(json.dumps(result))
        
    except json.JSONDecodeError:
        print(json.dumps({'error': 'Invalid JSON input'}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)

if __name__ == '__main__':
    main()
