---
category: data-analysis
title: 'E-Commerce Analytics: Top Categories, Delivery Delays, and RFM Segmentation'
shortDescription: 'An analysis of 96,470 Brazilian marketplace orders with a Streamlit dashboard: late deliveries cut review scores from 4.29 to 2.57, and retention is only 3%.'
subcategory: exploratory
projectType: personal
status: COMPLETED
role: Data Analyst
featured: false
featuredOrder: null
start: 2026-12-12
end: 2026-12-12
published: true
cover:
  src: /uploads/projects/ecommerce-cover.webp
  alt: Project cover
technologies:
  - jupyter
  - pandas
  - plotly
  - python
  - streamlit
links:
  notebook: https://github.com/Chrisimana/ecommerce-analysis/blob/main/ecommerce-analysis-main.ipynb
  report: ''
  slides: ''
  other:
    - label: Demo
      url: https://chrisimana-ecommerce-analysis.streamlit.app/
    - label: Repository github
      url: https://github.com/Chrisimana/ecommerce-analysis
gallery:
  - src: /uploads/projects/ecommerce-dashboard.webp
    alt: 'Main dashboard page: date and state filters, five KPI cards, and a chart of revenue by product category'
  - src: /uploads/projects/ecommerce-keterlambatan-ulasan.webp
    alt: Review scores dropping as delivery delays grow, and average delivery time by Brazilian state
  - src: /uploads/projects/ecommerce-segmentasi-rfm.webp
    alt: 'RFM customer segmentation: share of customers and share of revenue per segment, with a table of segment traits'
dataAnalysis:
  questions:
    - Which product categories bring in the most and least revenue, and how concentrated is revenue in the top categories?
    - How do monthly orders and revenue trend, when do they peak, and how much did they grow in January–August 2018 versus 2017?
    - Do late deliveries lower customer review scores, and which states have the longest delivery times?
  dataset:
    name: Brazilian E-Commerce Public Dataset by Olist
    source: Kaggle (Olist)
    url: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce
    size: 6 tables, 99,441 orders, 112,650 items
    period: Sep 2016 – Aug 2018
  cleaningSteps:
    - Joined 6 relational tables (orders, order_items, products, customers, order_reviews, category translation) on order_id, product_id, and customer_id.
    - Kept only delivered orders and removed 8 orders with no delivery date, leaving 96,470 orders and 110,189 items.
    - Handled 547 orders with more than one review by keeping the latest one, so revenue is not double-counted when tables are joined.
    - Translated categories into English, filled in 2 categories missing from the translation table, and labeled 610 products with no category as unknown.
    - Used customer_unique_id for customer analysis, because customer_id is new for every order.
    - Checked delivery-time outliers with the IQR rule (5,022 orders above 28.5 days). They were kept because they are real delays.
    - Built new features (delivery days, days late, late flag, and delay group) and saved the clean data for the dashboard.
  insights:
    - title: Concentrated revenue
      detail: health_beauty leads (R$ 1.23 million; 9.3%), followed by watches_gifts and bed_bath_table. The top 10 categories bring in 62.4% of revenue, and 18 of 74 categories already reach 80%.
    - title: Growth from volume, not price
      detail: Orders peaked in November 2017 (7,288), with 1,147 orders on 24 November (Black Friday). In January–August 2018, orders rose 139.9% and revenue 141.1%, while the average order value stayed around R$ 136.
    - title: Delays hurt satisfaction
      detail: 8.1% of orders arrived late. The average review score is 4.29 for on-time orders and 2.57 for late ones. Deliveries to SP average 8.8 days, while deliveries to AL take 24.5 days.
    - title: Very low retention
      detail: Only 3.0% of 93,350 unique customers bought more than once. The New - High Value and At Risk - High Value segments each bring in about 29% of revenue.
  recommendations:
    - The merchandising team prioritizes stock and campaigns for the top categories, and the logistics team adds capacity well before peak moments such as Black Friday.
    - The logistics team sets realistic delivery estimates for the north and northeast (AL, PA, MA, CE), for example through regional warehouses or partners, because delays of more than 3 days cut review scores sharply.
    - The marketing team sends repeat-purchase offers to the New - High Value segment and runs win-back campaigns for the At Risk - High Value segment.
    - 'The category team reviews categories with very small contributions: keep, merge, or promote them.'
seo: null
---

## Background

The final project of the Belajar Fundamental Analisis Data (Data Analysis Fundamentals) class in Coding Camp powered by DBS Foundation x Dicoding. A Brazilian e-commerce marketplace wants to know which products earn the most, when orders are busiest, and how much delivery quality affects customer satisfaction, so it can plan stock, promotions, and logistics more precisely. The data is the Brazilian E-Commerce Public Dataset by Olist.

## EDA

The analysis was done in Jupyter Notebook with pandas and NumPy, and visualized with Matplotlib and Seaborn. The data was grouped by category, month, day and hour, delay group, and state. Revenue concentration was examined with a Pareto curve, and the link between delivery time and review score was measured with Spearman correlation.

As an advanced analysis, customers were segmented with RFM (Recency, Frequency, Monetary) into seven segments, such as New - High Value, At Risk - High Value, Loyal, and Lost.

One of the most important findings came during data assessment: 547 orders have more than one review. Joining the tables directly would duplicate those orders and double-count their revenue.

## Dashboard

The results are presented in a Streamlit dashboard with Plotly charts. Its features:

- Date range and state filters that apply to every chart and number.
- KPI cards: total revenue, total orders, average order value, share of late orders, and average review score.
- Revenue by category with sorting and top-N controls, a Pareto curve, and the lowest categories.
- Monthly trends in orders, revenue, and average order value.
- Review scores by delay group and delivery time by state.
- RFM customer segmentation.
- Insight text that updates with the filters.

## Limitations & Next Steps

- Only delivered orders were analyzed, so cancellations and unfinished orders are not counted. Revenue is based on product prices without shipping.
- 2016 has very little data and the data stops in August 2018, so year-over-year comparisons use January–August. A full seasonal pattern cannot be confirmed from a single peak (November 2017).
- The link between delays and review scores is an association, not causation. RFM segment thresholds were set manually.

Next steps: geospatial analysis with the geolocation table, seller performance, the effect of payment methods, and a delivery-delay prediction model.

## What I Learned

This project trained me to work with relational data from several tables at once. I learned that the join order and the unit of analysis (per order, per item, per customer) decide whether the numbers are right, for example duplicate reviews that can double revenue, or customer_id not being the real customer identity. I also learned to apply RFM segmentation to turn transaction data into retention recommendations.
