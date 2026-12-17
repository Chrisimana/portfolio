---
category: data-analysis
title: 'Bike Sharing Analytics: Seasonal, Peak-Hour, and Weather Patterns in Bike Rentals'
shortDescription: 'An analysis of 731 days of Washington D.C. bike rentals with a Streamlit dashboard: summer is 2.2x winter, with peak hours at 08:00 and 17:00.'
subcategory: exploratory
projectType: personal
status: COMPLETED
role: Data Analyst
featured: false
featuredOrder: null
start: 2026-12-11
end: 2026-12-11
published: true
cover:
  src: /uploads/projects/bike-sharing-cover.webp
  alt: Project cover
technologies:
  - jupyter
  - pandas
  - streamlit
  - python
  - plotly
links:
  notebook: https://github.com/Chrisimana/bike-sharing-analysis/blob/main/Proyek_Analisis_Data.ipynb
  report: ''
  slides: ''
  other:
    - label: Demo
      url: https://chrisimana-bike-sharing-analysis.streamlit.app/
    - label: Repository github
      url: https://github.com/Chrisimana/bike-sharing-analysis
gallery:
  - src: /uploads/projects/bike-sharing-dashboard.webp
    alt: 'Main dashboard page: date and season filters, four KPI cards, and a chart of average rentals by season'
  - src: /uploads/projects/bike-sharing-pola-jam.webp
    alt: 'Hourly rental chart: working days peak at 08:00 and 17:00, while holidays rise gently to a midday peak'
  - src: /uploads/projects/bike-sharing-cuaca-suhu.webp
    alt: Average rentals by weather condition and a scatter plot of temperature against daily rentals by season
dataAnalysis:
  questions:
    - How does the average daily rental count compare across seasons in 2011–2012, and how much did it grow from 2011 to 2012?
    - At what hour are rentals highest on average, and how does the pattern differ between working days and holidays/weekends?
    - In 2012, how were High Demand days (> 5,000 rentals/day) distributed compared with Low Demand days (< 2,000 rentals/day), and what weather and temperature came with each?
  dataset:
    name: Bike Sharing Dataset (Capital Bikeshare)
    source: UCI Machine Learning Repository
    url: https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset
    size: day.csv 731 baris, hour.csv 17.379 baris
    period: Jan 2011 – Dec 2012
  cleaningSteps:
    - Checked both tables for missing values and duplicates. There were none.
    - Converted the date column (dteday) from text to datetime.
    - Corrected the season labels. The documentation says code 1 = Spring, but its dates fall in January–March, so the labels were aligned with the calendar (1 = Winter, 2 = Spring, 3 = Summer, 4 = Fall).
    - 'Validated table consistency: daily totals in day.csv match the hourly sums in hour.csv 100%.'
    - Checked for outliers with the IQR rule (no daily outliers) and recorded 76 days with fewer than 24 hourly rows as a limitation.
    - Converted temperature, humidity, and wind speed from normalized values back to their original units (°C, %, km/h).
    - Added labels for weather, day type, and demand category (Low < 2,000, Medium 2,000–5,000, High > 5,000 rentals/day).
  insights:
    - title: Highly seasonal
      detail: Summer averaged 5,644 rentals/day and winter 2,604 (about 2.2x apart). Average daily rentals grew 64% from 2011 (3,406) to 2012 (5,600), with the biggest jump in winter (+112%).
    - title: Two commuter peaks
      detail: Working days peak at 08:00 (about 477 rentals/hour) and 17:00 (about 525). Holidays rise gently to a peak at 13:00 (about 373). Daily totals are almost the same (about 6% apart); what differs is when bikes are used.
    - title: Temperature matters most
      detail: Temperature correlates with rentals at +0.63, far above wind speed (−0.23) and humidity (−0.10). Clear days average 4,877 rentals, while light rain/snow days average only 1,803.
    - title: 2012 was mostly High Demand
      detail: 251 days (68.6%) topped 5,000 rentals and only 15 days (4.1%) were Low Demand. Low Demand days averaged about 11 °C and were mostly misty or rainy.
  recommendations:
    - The operations team stocks bikes at commuter points before 07:00 and 16:00 on working days.
    - The fleet team schedules major servicing in winter, when demand is lowest.
    - The marketing team offers incentives (discounts or subscription bundles) in winter and on misty/rainy days to lift Low Demand days.
    - The product team tests a weekend leisure day pass for casual users, whose share is highest in spring and summer.
seo: null
---

## Background

The final project of the Belajar Fundamental Analisis Data (Data Analysis Fundamentals) class in Coding Camp powered by DBS Foundation x Dicoding. A bike sharing service wants to know when, in which season, and in what weather bikes are rented most, so it can plan fleet distribution, maintenance schedules, and promotions more precisely. The data covers Capital Bikeshare rentals in Washington D.C. in 2011–2012.

## EDA

The analysis was done in Jupyter Notebook with pandas and NumPy, and visualized with Matplotlib and Seaborn. The data was grouped by season, year, hour, day type, and weather condition. The relationships between temperature, humidity, wind speed, and rental counts were measured with correlation. Days were also manually grouped into Low, Medium, and High Demand.

One of the most important findings came during data assessment: the season labels in the dataset documentation did not match the dates. Using those labels as they were would have flipped the conclusions, for example making "Spring" look like the quietest season when the quiet months were actually January–March.

## Dashboard

The results are presented in a Streamlit dashboard with Plotly charts. Its features:

- Date range and season filters that apply to every chart and number.
- KPI cards: total rentals, daily average, daily peak, and 2012 vs 2011 growth.
- Seasonal trends (averages, 2011 vs 2012, casual vs registered).
- Peak-hour patterns on working days vs holidays.
- The effect of weather and temperature, with a trend line.
- Day segmentation by demand level.
- Insight text that updates with the filters.

## Limitations & Next Steps

- The data covers only two years in one city, so the seasonal pattern and growth may not hold for other places or periods.
- Hours with no rentals are not recorded in hour.csv, so hourly averages for quiet hours may be slightly too high.
- Correlation shows association, not causation. Year-over-year user growth also plays a role.

Next step: build a demand forecasting model (for example regression or gradient boosting) evaluated with RMSE/R², and compare it with a simple seasonal baseline.

## What I Learned

This project trained me to run a complete data analysis workflow, from framing business questions, data wrangling, and EDA to presenting the results in an interactive dashboard. The biggest lesson was not to trust dataset documentation blindly: checking the season labels against the dates prevented a wrong conclusion.
