"""
Train threat classification model using TF-IDF + Random Forest
"""
import os
import sys
import pandas as pd
import numpy as np
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

def train_classifier():
    # Generate data if not exists
    data_path = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'threat_training_data.csv')
    if not os.path.exists(data_path):
        print("Generating training data...")
        from generate_training_data import generate_threat_training_data
        generate_threat_training_data()
    
    print("Loading training data...")
    df = pd.read_csv(data_path)
    print(f"Dataset: {len(df)} samples, {df['category'].nunique()} categories")
    print(f"Categories: {df['category'].value_counts().to_dict()}")
    
    X = df['text']
    y = df['category']
    
    # Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # TF-IDF
    print("\nTraining TF-IDF vectorizer...")
    tfidf = TfidfVectorizer(
        max_features=5000,
        ngram_range=(1, 2),
        stop_words='english',
        min_df=2,
        max_df=0.95
    )
    X_train_tfidf = tfidf.fit_transform(X_train)
    X_test_tfidf = tfidf.transform(X_test)
    
    # Train Random Forest
    print("Training Random Forest classifier...")
    clf = RandomForestClassifier(
        n_estimators=100,
        max_depth=20,
        min_samples_split=5,
        random_state=42,
        n_jobs=-1
    )
    clf.fit(X_train_tfidf, y_train)
    
    # Evaluate
    y_pred = clf.predict(X_test_tfidf)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"\n📊 Test Accuracy: {accuracy:.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save models
    model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
    os.makedirs(model_dir, exist_ok=True)
    
    joblib.dump(clf, os.path.join(model_dir, 'threat_classifier.joblib'))
    joblib.dump(tfidf, os.path.join(model_dir, 'tfidf_vectorizer.joblib'))
    
    print(f"\n✅ Models saved to {model_dir}")
    return clf, tfidf

if __name__ == '__main__':
    train_classifier()
