"""
Train risk prediction model using Logistic Regression
"""
import os
import pandas as pd
import numpy as np
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

def train_risk_predictor():
    data_path = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'risk_training_data.csv')
    if not os.path.exists(data_path):
        print("Generating training data...")
        from generate_training_data import generate_risk_training_data
        generate_risk_training_data()
    
    print("Loading risk training data...")
    df = pd.read_csv(data_path)
    print(f"Dataset: {len(df)} samples")
    print(f"Risk distribution: {df['risk_level'].value_counts().to_dict()}")
    
    features = ['accuracy', 'completed_scenarios', 'best_streak', 'hint_ratio', 'avg_response_time', 'category_diversity']
    X = df[features]
    y = df['risk_level']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train
    print("\nTraining Logistic Regression...")
    clf = LogisticRegression(max_iter=1000, random_state=42, multi_class='multinomial')
    clf.fit(X_train_scaled, y_train)
    
    # Evaluate
    y_pred = clf.predict(X_test_scaled)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\n📊 Test Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save
    model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
    os.makedirs(model_dir, exist_ok=True)
    
    joblib.dump(clf, os.path.join(model_dir, 'risk_predictor.joblib'))
    joblib.dump(scaler, os.path.join(model_dir, 'risk_scaler.joblib'))
    
    print(f"\n✅ Models saved to {model_dir}")
    return clf, scaler

if __name__ == '__main__':
    train_risk_predictor()
