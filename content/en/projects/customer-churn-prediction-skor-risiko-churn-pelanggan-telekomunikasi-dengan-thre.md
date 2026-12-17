---
category: data-science
title: 'Customer Churn Prediction: Telecom Churn Risk Scoring with a Cost-Based Threshold'
shortDescription: An XGBoost model that scores telecom customer churn risk, with a threshold set from business costs, SHAP explanations for each score, and a Streamlit demo.
subcategory: machine-learning
projectType: personal
status: COMPLETED
role: Data Scientist
featured: false
featuredOrder: null
start: 2026-12-11
end: 2026-12-11
published: true
cover:
  src: /uploads/projects/churn-cover.webp
  alt: 'Project cover: the Customer Churn Predictor form in a browser window, a high-risk result on a phone, and a card with the number of churners detected'
technologies:
  - jupyter
  - optuna
  - pandas
  - python
  - scikit-learn
  - shap
  - streamlit
  - xgboost
links:
  notebook: https://github.com/Chrisimana/customer-churn-prediction/blob/main/Customer_Churn_Prediction.ipynb
  model: ''
  demo: https://chrisimana-customer-churn-prediction.streamlit.app/
  paper: ''
  other:
    - label: Repository GitHub
      url: https://github.com/Chrisimana/customer-churn-prediction
gallery:
  - src: /uploads/projects/churn-form-pelanggan.webp
    alt: 'Customer Churn Predictor main page: model metrics in the sidebar, sample customer buttons, and the profile, services, and contract form'
  - src: /uploads/projects/churn-hasil-risiko-tinggi.webp
    alt: 'High-risk customer result: 88.3% churn score, a retention priority label, and a SHAP factor chart'
  - src: /uploads/projects/churn-hasil-risiko-rendah.webp
    alt: 'Low-risk customer result: 4.5% churn score, a no-priority label, and a SHAP factor chart'
dataScience:
  problemStatement: A telecom company loses recurring revenue every time a customer cancels, yet the retention team cannot contact every customer. This project builds a model that gives each customer a churn risk score, decides which customers are worth contacting based on the cost of intervention and the cost of losing a customer, and explains each score with SHAP so the results can be acted on.
  taskType: classification
  dataset:
    name: IBM Telco Customer Churn
    source: IBM
    url: https://github.com/IBM/telco-customer-churn-on-icp4d
    size: 7043 line, 21 column (26.5% churn)
  preprocessing:
    - 'Checked data quality: no duplicates, and 11 blank TotalCharges values were set to 0 because they all belong to new customers with tenure 0.'
    - 'Built derived features: n_services (number of active services), has_internet, avg_charge_per_month (TotalCharges / tenure), and tenure_group (0-6, 7-12, 13-24, 25-48, 49-72 months).'
    - Split the data 80% training and 20% test, stratified; the test set was not used to pick the model or the threshold.
    - Combined scaling, one-hot encoding, and the model in one scikit-learn Pipeline to prevent data leakage.
    - Compared ways to handle class imbalance (none, class weighting, SMOTE inside the pipeline); class weighting was chosen because it matches SMOTE without creating synthetic data.
    - Chose a 0.60 threshold from illustrative business costs (churn cost 500, offer cost 50, 30% retention success) using out-of-fold predictions on the training data.
  models:
    - name: Logistic Regression
      notes: 'Baseline almost equal to XGBoost: PR-AUC 0.662, ROC-AUC 0.847.'
    - name: Random Forest
      notes: 'Weakest on this data: PR-AUC 0.622.'
    - name: LightGBM
      notes: PR-AUC 0.649, ROC-AUC 0.840.
    - name: XGBoost (tuned Optuna)
      notes: 'scale_pos_weight and 30 Optuna trials targeting PR-AUC: 0.660 -> 0.670 (CV). Chosen because it supports SHAP contributions directly in the app.'
  selectedModel: XGBoost (tuned Optuna)
  metrics:
    - name: ROC-AUC
      value: '0.849'
      description: How well churners are ranked above retained customers across all thresholds.
    - name: PR-AUC
      value: '0.664'
      description: Main metric for imbalanced data; the random baseline is only 0.265.
    - name: Recall
      value: 71.7%
      description: 268 of 374 churners in the test set detected at a 0.60 threshold.
    - name: Precision
      value: 56.8%
      description: Of the customers flagged as at risk, 56.8% actually churned.
    - name: F1-score
      value: '0.634'
      description: Balance of recall and precision at the 0.60 threshold.
  resultImages:
    - src: /uploads/projects/churn-evaluasi-roc-pr-confusion.webp
      alt: ROC curve, Precision-Recall curve, and confusion matrix of the final model at a 0.60 threshold
    - src: /uploads/projects/churn-pemilihan-threshold.webp
      alt: Precision, recall, F1, and total business cost by threshold, with the chosen 0.60 threshold
    - src: /uploads/projects/churn-shap-summary.webp
      alt: 'SHAP summary plot: the impact of each feature on churn predictions'
    - src: /uploads/projects/churn-segmen-risiko.webp
      alt: 'Actual churn rate by risk segment: low 5%, medium 24%, high 57%'
    - src: /uploads/projects/churn-sensitivitas-biaya.webp
      alt: Heatmap of retention program savings by offer cost and retention success rate
  deployment: The full pipeline (preprocessing + XGBoost) is saved as a joblib file together with meta.json (threshold, input schema, test metrics) and loaded by a Streamlit app deployed on Streamlit Community Cloud. Users enter a customer's profile, services, and contract and billing details or pick a sample, and the app shows the churn risk score, a high- or low-risk label, and the top 8 SHAP factors. Library versions are pinned so the model loads.
seo: null
---

## Background

In subscription businesses such as telecom, churn directly cuts recurring revenue, and winning a new customer usually costs more than keeping an existing one. A company needs to spot customers who are likely to leave before they leave, then offer an intervention such as a discount, a contract upgrade, or technical support. Since only about one in four customers churn, accuracy is not informative: a model that always answers "no churn" already reaches about 73% accuracy. PR-AUC is therefore the main metric.

## EDA

- Contract type is the strongest separator: month-to-month contracts churn at 43%, one-year at 11%, and two-year at 3%.
- Electronic check payments churn at 45%, about 2-3 times other methods (15-19%).
- Fiber optic internet churns at 42%, versus 19% for DSL and 7% for no internet.
- Customers without OnlineSecurity or TechSupport churn at about 42%, versus 15% for those who have them.
- Churn is concentrated in the first few months of a subscription.

All of these patterns are associations, not cause and effect.

## Cost-Based Threshold

A 0.5 threshold is only a convention. A missed churner means a lost customer, while contacting a safe customer wastes an offer. Total cost was computed for every threshold using out-of-fold predictions on the training data, and the threshold with the lowest cost (0.60) was chosen. The cost curve is fairly flat around the minimum, so the result is not fragile to small shifts in the threshold.

Class weighting raised recall from about 0.52 to about 0.78 with almost no change in PR-AUC. As a result, the model output should be read as a risk score for ranking, not a calibrated churn probability.

## Model Interpretation

SHAP shows the month-to-month contract as the strongest churn driver, followed by short tenure, having no OnlineSecurity or TechSupport, fiber optic internet, and electronic check payments. The tenure contribution is positive for roughly the first 12-15 months, then becomes protective. These results match the EDA patterns, so the model is not relying on odd patterns.

## Business Impact and Recommendations

Model scores were grouped into three segments. The actual churn rate in the High segment (57%) is about 12 times that of the Low segment (5%), and this segment is dominated by newer customers with larger bills.

| Strategy | Customers contacted | Total cost | Savings |
|---|---|---|---|
| No intervention | 0 | 187,000 | 0% |
| Contact all customers | 1,409 | 201,350 | -8% |
| **Based on model score** | 472 | **170,400** | **9%** |

The cost figures are illustrative. A sensitivity analysis shows the program only pays off when retention success is high enough relative to the offer cost, so the retention success rate should first be measured in a small trial (A/B test).

Recommendations to test:

1. Prioritize the high-risk segment, especially month-to-month customers in their first year, with incentives to switch to a 1-2 year contract.
2. Strengthen onboarding and satisfaction monitoring in the first months of a subscription.
3. Test trial offers or bundles of OnlineSecurity and TechSupport.
4. Encourage a switch from electronic check to automatic payment.
5. Investigate why fiber optic customers churn so often (price, quality, or competition).

## Conclusion & Next Steps

The tuned XGBoost reaches ROC-AUC 0.849 and PR-AUC 0.664 on the test set, with 71.7% recall and 56.8% precision at a 0.60 threshold. Logistic Regression is almost as good, so the main value of this project lies in the cost-based threshold, the class imbalance handling, and the interpretation, not in algorithm complexity.

Limitations: fictional sample data with no time dimension (the model does not predict when a customer will churn), illustrative cost assumptions, uncalibrated scores, associations rather than causation, and sensitive attributes (`gender`, `SeniorCitizen`) still used by the model that need a fairness review.

Next steps: probability calibration, lift/gain curve analysis, uplift modeling to target customers who are actually influenced by an intervention, and survival analysis to predict when churn happens.

## What I Learned

This project taught me that on imbalanced data, the right metric and threshold matter more than a complex algorithm. I learned to set a threshold from business costs, to compare models honestly starting from the simplest one, and to use SHAP so that risk scores can be turned into concrete retention actions.
