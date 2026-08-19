"""
Cyber Defender — ML Service
Flask API for threat classification and risk prediction
"""
import os
import json
from flask import Flask, request, jsonify
from prediction.classifier import ThreatClassifier
from prediction.risk_predictor import RiskPredictor

app = Flask(__name__)

# Initialize models
classifier = ThreatClassifier()
risk_predictor = RiskPredictor()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'Cyber Defender ML Service'})

@app.route('/classify', methods=['POST'])
def classify():
    try:
        data = request.get_json()
        text = data.get('text', '')
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        
        result = classifier.predict(text)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict-risk', methods=['POST'])
def predict_risk():
    try:
        data = request.get_json()
        result = risk_predictor.predict(data)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f'\n🧠 Cyber Defender ML Service running on port {port}\n')
    app.run(host='0.0.0.0', port=port, debug=True)
