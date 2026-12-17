---
category: data-science
title: 'Credit Risk & Loan Default Prediction: Default Probability and Profit-Based Credit Policy'
shortDescription: An XGBoost model (ROC-AUC 0.953) that predicts default probability and turns it into profit-based credit decisions, with SHAP and a Streamlit demo.
subcategory: machine-learning
projectType: personal
status: COMPLETED
role: Data Scientist
featured: false
featuredOrder: null
start: 2026-12-10
end: 2026-12-10
published: true
cover:
  src: /uploads/projects/credit-risk-cover.webp
  alt: 'Project cover: the Credit Risk Predictor app in a browser window and on a phone, model metric cards, and the drop in bad rate'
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
  notebook: https://github.com/Chrisimana/credit-risk-loan-default-prediction/blob/main/Credit_Risk_Loan_Default.ipynb
  model: ''
  demo: https://chrisimana-credit-risk-loan-default-prediction.streamlit.app/
  paper: ''
  other:
    - label: Repository github
      url: https://github.com/Chrisimana/credit-risk-loan-default-prediction
gallery:
  - src: /uploads/projects/credit-risk-form-pemohon.webp
    alt: 'Credit Risk Predictor main page: model metrics and economic assumptions panel, sample applicant buttons, and the borrower and loan form'
  - src: /uploads/projects/credit-risk-hasil-ditolak.webp
    alt: 'High-risk applicant result: 100% PD, 20.5% break-even PD, negative expected profit, rejected decision, and a SHAP factor chart'
  - src: /uploads/projects/credit-risk-hasil-disetujui.webp
    alt: 'Low-risk applicant result: 0.7% PD, 11.1% break-even PD, 563 USD expected profit, approved decision, and a SHAP factor chart'
dataScience:
  problemStatement: 'Lenders must decide on every application: approving a borrower who defaults loses the principal, while rejecting a borrower who would repay loses interest income. This project builds a model that predicts a calibrated probability of default (PD) for each applicant, turns it into approval decisions that maximize expected profit, explains each prediction with SHAP, and tests whether the results can be trusted.'
  taskType: classification
  dataset:
    name: Credit Risk Dataset
    source: Kaggle
    url: https://www.kaggle.com/datasets/laotse/credit-risk-dataset
    size: 32.580 baris, 12 kolom (32.409 setelah dibersihkan)
  preprocessing:
    - Removed 165 duplicate rows and 6 rows with impossible values (age over 100, employment over 60 years, or work starting before age 14), leaving 32,409 rows.
    - 'Checked missing-value patterns: rows without person_emp_length default at 31.7% (vs 21.6%), so "missing" is used as information.'
    - Filled missing loan_int_rate and person_emp_length with the median inside the pipeline, plus a "missing" indicator column.
    - 'Built derived features: log_income, grade_num (A=1 to G=7), emp_to_age, hist_to_age, and a recomputed, more precise loan_percent_income.'
    - Split the data 80% training and 20% test, stratified, before any preprocessing; the test set was not used to pick the model, parameters, or cutoff.
    - Combined imputation, scaling, one-hot encoding, and the model in one scikit-learn Pipeline to prevent data leakage.
    - 'Did not use class weighting or SMOTE, because they shift probabilities: XGBoost log loss rose from 0.203 to 0.264 with no gain in ROC-AUC.'
  models:
    - name: Logistic Regression
      notes: Easy-to-explain baseline. CV ROC-AUC 0.870, log loss 0.345.
    - name: Decision Tree (depth 3)
      notes: Simple-rule benchmark. ROC-AUC 0.853; the first split is at a 30% loan burden.
    - name: Random Forest
      notes: Bagging ensemble. CV ROC-AUC 0.928.
    - name: LightGBM
      notes: Best baseline (CV ROC-AUC 0.944), only slightly ahead of XGBoost.
    - name: XGBoost (tuned Optuna)
      notes: '25 Optuna trials targeting log loss: 0.203 -> 0.191 (CV). Chosen because it supports SHAP contributions directly in the app.'
  selectedModel: XGBoost (tuned Optuna)
  metrics:
    - name: ROC-AUC
      value: '0.953'
      description: 'Ability to rank defaulters above good borrowers (Logistic Regression: 0.870).'
    - name: Gini
      value: '0.907'
      description: Credit industry standard measure (2 × AUC − 1).
    - name: KS
      value: '0.767'
      description: Maximum separation between the score distributions of good and defaulting borrowers.
    - name: PR-AUC
      value: '0.912'
      description: Performance on the minority class (defaults).
    - name: Brier score
      value: '0.050'
      description: Probability quality; lower is better. Test log loss 0.181.
    - name: Laba kebijakan
      value: 3.30 jt USD
      description: Per-loan break-even policy; bad rate drops from 21.9% to 4.0% (assuming 60% LGD).
  resultImages:
    - src: /uploads/projects/credit-risk-evaluasi-roc-pr-ks.webp
      alt: ROC, Precision-Recall, and KS curves of XGBoost versus Logistic Regression on the test set
    - src: /uploads/projects/credit-risk-kalibrasi.webp
      alt: Calibration curve close to the diagonal and a histogram of predicted PD by actual outcome
    - src: /uploads/projects/credit-risk-kebijakan-laba.webp
      alt: Total profit of four credit approval policies on the test set
    - src: /uploads/projects/credit-risk-shap-summary.webp
      alt: 'SHAP summary plot: the impact of each feature on default predictions'
    - src: /uploads/projects/credit-risk-uji-kewajaran.webp
      alt: Heatmap of default rate by home ownership and loan burden, with two renter cells at 100%
  deployment: The full pipeline (preprocessing + XGBoost) is saved as a joblib file together with meta.json (input schema, policy assumptions, test metrics) and loaded by a Streamlit app deployed on Streamlit Community Cloud. Users enter applicant data or pick a sample, and the app shows the PD, break-even PD, expected profit, an approve or reject decision, and the top 8 SHAP factors. LGD and interest horizon can be changed in the sidebar. Library versions are pinned so the model loads.
seo: null
---

## Background

Banks, cooperatives, and fintechs decide every day whether to approve a loan application. A good decision needs a reliable estimate of how likely the borrower is to default. What sets this project apart from ordinary classification is that the probability itself is used to compute expected profit and loss. Probability calibration therefore matters as much as ranking ability, and tuning optimizes log loss rather than accuracy.

## EDA and Data Sanity Check

- Loan grade is the strongest separator: the default rate rises from 10% (A) to 98% (G), with a sharp jump from C (21%) to D (59%).
- Loan burden jumps instead of rising gradually: 22% at 20–30% of income, then 69% at 30–40%.
- Renters (32%) are far riskier than homeowners (7%), while age has almost no effect.

The sanity check found a pattern that is too clean: all 2,339 renters with a loan burden above 30% of income defaulted, without a single exception. A pattern this sharp is almost impossible in real credit data, so the dataset is probably synthetic. The results should be read as a demonstration of method, not a production benchmark.

## Credit Approval Policy

PD is turned into a decision by comparing each loan's expected profit and loss. A loan is approved as long as PD ≤ rH / (rH + LGD), where r is the interest rate, H the interest horizon, and LGD the share of principal lost on default. The threshold differs for each loan, because high-interest loans can carry a higher PD.

| Policy | Approval | Bad rate | Total profit |
|---|---|---|---|
| Approve all | 100% | 21.9% | -4.32 million USD |
| Fixed PD cutoff (21%) | 76.1% | 4.7% | 3.25 million USD |
| **Per-loan break-even** | 72.0% | **4.0%** | **3.30 million USD** |
| Oracle (hypothetical upper bound) | 78.1% | 0% | 5.00 million USD |

The assumptions (60% LGD, one year of interest) are illustrative because the dataset has no loan term or recovery value. A sensitivity analysis over 15 combinations of LGD (30–90%) and interest horizon (1–3 years) shows the break-even policy always beats "approve all".

## Interpretation and Model Trust

- **SHAP:** the strongest drivers are loan grade, loan burden, income, home ownership, and interest rate. The loan-burden contribution forms a "cliff" at 30%, matching the threshold rule in the data.
- **Ablation:** without `loan_grade` and `loan_int_rate` (the lender's own assessment), ROC-AUC drops by 0.045 but the model stays strong. Without age, performance barely changes, so this sensitive attribute can be removed.
- **Calibration and deciles:** predicted PD follows the diagonal, and the top two risk deciles capture 79.9% of all defaults.
- **Fairness:** differences in approval rates across age groups and home ownership match the differences in actual risk. This check is descriptive.

## Conclusion & Next Steps

The tuned XGBoost reaches ROC-AUC 0.953 with well-calibrated probabilities, and the per-loan break-even policy cuts the bad rate from 21.9% to 4.0%.

Limitations: signs of synthetic data, selection bias because the data only includes loans that were approved (reject inference), no loan term or recovery value, and no time dimension, so out-of-time validation is not possible.

Next steps: a traditional scorecard (WoE and binning) as a benchmark, LGD and EAD estimation for full expected loss, bootstrap confidence intervals for metrics, and reject inference and out-of-time validation if dated data becomes available.

## What I Learned

This project taught me that a credit model is judged by the decisions it produces, not by its accuracy. I learned to protect probability quality (calibration, log loss, avoiding class weighting), to turn PD into a profit-based policy, and to stay critical of results that look too good by testing the data's plausibility before trusting the metrics.
