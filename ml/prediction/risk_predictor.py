"""
Risk Predictor — Prediction Module
"""
import os
import joblib
import numpy as np

class RiskPredictor:
    def __init__(self):
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
        clf_path = os.path.join(model_dir, 'risk_predictor.joblib')
        scaler_path = os.path.join(model_dir, 'risk_scaler.joblib')
        
        if os.path.exists(clf_path) and os.path.exists(scaler_path):
            self.clf = joblib.load(clf_path)
            self.scaler = joblib.load(scaler_path)
            self.loaded = True
            print("✅ Risk predictor loaded")
        else:
            self.loaded = False
            print("⚠️ Risk predictor models not found. Run training first.")
    
    def predict(self, user_stats):
        accuracy = user_stats.get('accuracy', 50)
        completed = user_stats.get('completedScenarios', 0)
        streak = user_stats.get('streak', 0)
        total_attempts = user_stats.get('totalAttempts', 1)
        
        cat_perf = user_stats.get('categoryPerformance', {})
        categories_with_data = sum(1 for v in cat_perf.values() if isinstance(v, dict) and v.get('total', 0) > 0)
        
        hint_ratio = 0.1  # default
        avg_response = 10  # default
        
        features = {
            'accuracy': accuracy,
            'completed_scenarios': completed,
            'best_streak': streak,
            'hint_ratio': hint_ratio,
            'avg_response_time': avg_response,
            'category_diversity': categories_with_data
        }
        
        if not self.loaded:
            return self._fallback_predict(features)
        
        X = np.array([[
            features['accuracy'],
            features['completed_scenarios'],
            features['best_streak'],
            features['hint_ratio'],
            features['avg_response_time'],
            features['category_diversity']
        ]])
        
        X_scaled = self.scaler.transform(X)
        risk_level = self.clf.predict(X_scaled)[0]
        probabilities = self.clf.predict_proba(X_scaled)[0]
        
        risk_scores = {'LOW': 25, 'MEDIUM': 55, 'HIGH': 80}
        risk_score = risk_scores.get(risk_level, 50)
        
        # Adjust based on actual accuracy
        risk_score = max(5, min(95, int(100 - accuracy * 0.7 - completed * 0.1)))
        
        weak_areas = []
        for cat, perf in cat_perf.items():
            if isinstance(perf, dict) and perf.get('total', 0) > 0:
                cat_acc = (perf.get('correct', 0) / perf['total']) * 100
                if cat_acc < 60:
                    weak_areas.append(cat)
        
        return {
            'riskScore': risk_score,
            'riskLevel': risk_level,
            'weakAreas': weak_areas,
            'source': 'ml_model',
            'probabilities': {self.clf.classes_[i]: round(float(p) * 100, 1) for i, p in enumerate(probabilities)}
        }
    
    def _fallback_predict(self, features):
        accuracy = features['accuracy']
        completed = features['completed_scenarios']
        
        risk_score = max(5, min(95, int(100 - accuracy * 0.7 - completed * 0.1)))
        
        if risk_score >= 60:
            risk_level = 'HIGH'
        elif risk_score >= 35:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'
        
        return {
            'riskScore': risk_score,
            'riskLevel': risk_level,
            'weakAreas': [],
            'source': 'fallback'
        }
