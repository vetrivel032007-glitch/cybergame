"""
Threat Classifier — Prediction Module
"""
import os
import joblib
import numpy as np

class ThreatClassifier:
    def __init__(self):
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
        clf_path = os.path.join(model_dir, 'threat_classifier.joblib')
        tfidf_path = os.path.join(model_dir, 'tfidf_vectorizer.joblib')
        
        if os.path.exists(clf_path) and os.path.exists(tfidf_path):
            self.clf = joblib.load(clf_path)
            self.tfidf = joblib.load(tfidf_path)
            self.loaded = True
            print("✅ Threat classifier loaded")
        else:
            self.loaded = False
            print("⚠️ Threat classifier models not found. Run training first.")
    
    def predict(self, text):
        if not self.loaded:
            return self._fallback_classify(text)
        
        X = self.tfidf.transform([text])
        category = self.clf.predict(X)[0]
        probabilities = self.clf.predict_proba(X)[0]
        confidence = float(np.max(probabilities)) * 100
        
        risk_map = {
            'phishing': 'HIGH', 'scam': 'HIGH', 'socialEngineering': 'HIGH',
            'maliciousLink': 'HIGH', 'credentialTheft': 'CRITICAL',
            'passwordSecurity': 'MEDIUM', 'safe': 'LOW'
        }
        
        # Get top indicators
        feature_names = self.tfidf.get_feature_names_out()
        feature_importance = X.toarray()[0]
        top_indices = np.argsort(feature_importance)[-5:][::-1]
        indicators = [feature_names[i] for i in top_indices if feature_importance[i] > 0]
        
        return {
            'category': category,
            'riskLevel': risk_map.get(category, 'MEDIUM'),
            'confidence': round(confidence, 1),
            'indicators': indicators if indicators else ['Analysis based on text patterns'],
            'source': 'ml_model',
            'probabilities': {self.clf.classes_[i]: round(float(p) * 100, 1) for i, p in enumerate(probabilities)}
        }
    
    def _fallback_classify(self, text):
        """Simple keyword-based fallback"""
        text_lower = text.lower()
        keywords = {
            'phishing': ['verify', 'account', 'suspended', 'password', 'login', 'expire'],
            'scam': ['congratulations', 'winner', 'prize', 'free', 'lottery', 'guaranteed'],
            'socialEngineering': ['urgent', 'confidential', 'wire transfer', 'password', 'credentials'],
            'maliciousLink': ['click', 'download', 'update', 'install', 'plugin'],
            'credentialTheft': ['username', 'password', 'sign in', 'login', 'credentials'],
        }
        
        best_cat = 'safe'
        best_score = 0
        for cat, kws in keywords.items():
            score = sum(1 for kw in kws if kw in text_lower)
            if score > best_score:
                best_score = score
                best_cat = cat
        
        return {
            'category': best_cat,
            'riskLevel': 'MEDIUM' if best_cat != 'safe' else 'LOW',
            'confidence': min(60 + best_score * 10, 95),
            'indicators': ['Keyword-based analysis'],
            'source': 'fallback'
        }
