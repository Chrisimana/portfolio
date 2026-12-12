---
title: Example — Customer Churn Prediction
shortDescription: "Sample Data Science entry: a classification model that predicts which customers will leave."
category: data-science
subcategory: machine-learning
projectType: competition
status: COMPLETED
role: Data Scientist
featured: false
start: 2025-04-07
end: 2025-05-16
published: true
cover:
  src: /uploads/projects/contoh-data-science/cover.webp
  alt: Cover image of the sample Data Science project
technologies: [python, pandas, scikit-learn, jupyter]
links:
  notebook: https://www.kaggle.com
  model: https://huggingface.co
  demo: https://example.com/demo
dataScience:
  problemStatement: "Sample: predict customers at risk of cancelling so the team can offer promotions early."
  taskType: classification
  dataset:
    name: Telco Customer Churn
    source: Kaggle
    url: https://www.kaggle.com
    size: 7,043 rows, 21 columns
  preprocessing:
    - One-hot encoding for categorical columns
    - Class balancing with SMOTE
  models:
    - name: Logistic Regression
      notes: Baseline
    - name: Random Forest
    - name: XGBoost
      notes: Best on validation data
  selectedModel: XGBoost
  metrics:
    - name: Accuracy
      value: 0,86
    - name: F1-score
      value: 0,79
      description: Churn class
    - name: ROC-AUC
      value: 0,91
  resultImages:
    - src: /uploads/projects/contoh-data-science/confusion-matrix.webp
      alt: Sample model confusion matrix
    - src: /uploads/projects/contoh-data-science/kurva-roc.webp
      alt: Sample model ROC curve
  deployment: "Sample: a Streamlit app that scores one customer."
---

## Background

This is a sample entry. Replace each section with your project story, or delete this entry.

## Problem Statement

This is a sample entry. Replace each section with your project story, or delete this entry.

## Dataset

This is a sample entry. Replace each section with your project story, or delete this entry.

## Preprocessing

This is a sample entry. Replace each section with your project story, or delete this entry.

## Modeling

This is a sample entry. Replace each section with your project story, or delete this entry.

## Evaluation

This is a sample entry. Replace each section with your project story, or delete this entry.

## Conclusion & Next Steps

This is a sample entry. Replace each section with your project story, or delete this entry.
