---
category: data-analysis
title: 'Air Quality Beijing: Seasonal, Hourly, Station, and Weather Patterns of PM2.5 Pollution'
shortDescription: 'PM2.5 analysis of 12 Beijing stations (2013–2017) with a Streamlit dashboard: winter is most polluted, levels peak at 22:00, and weak wind worsens the air.'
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
  src: /uploads/projects/air-quality-cover.webp
  alt: 'Project cover: the Air Quality Beijing dashboard on a laptop and a chart of average PM2.5 by hour'
technologies:
  - jupyter
  - pandas
  - python
  - streamlit
  - plotly
links:
  notebook: https://github.com/Chrisimana/air-quality-analysis/blob/main/Proyek_Analisis_Data.ipynb
  report: ''
  slides: ''
  other:
    - label: Demo
      url: https://chrisimana-air-quality-analysis.streamlit.app/
    - label: Repository github
      url: https://github.com/Chrisimana/air-quality-analysis
gallery:
  - src: /uploads/projects/air-quality-dashboard.webp
    alt: 'Main dashboard page: date, station, and season filters, three KPI cards, and PM2.5 charts by season and year'
  - src: /uploads/projects/air-quality-pola-jam.webp
    alt: 'Average PM2.5 by hour: lowest around 07:00 and peaking at night around 22:00'
  - src: /uploads/projects/air-quality-kategori-cuaca.webp
    alt: Number of station-days per air category (Good, Moderate, Poor) and a box plot of wind speed per category
dataAnalysis:
  questions:
    - How does average PM2.5 compare across seasons, and how did it change over the full years 2014–2016?
    - At what hour and at which station is average PM2.5 highest and lowest in 2013–2017?
    - In 2016, what share of station-days were Good, Moderate, and Poor, and what weather came with each?
  dataset:
    name: Beijing Multi-Site Air Quality Data (PRSA)
    source: UCI Machine Learning Repository
    url: https://archive.ics.uci.edu/dataset/501/beijing+multi+site+air+quality+data
    size: 12 stasiun, 420.768 baris data per jam
    period: Mar 2013 – Feb 2017
  cleaningSteps:
    - Combined 12 CSV files (one per station) with the same structure into 420,768 hourly rows.
    - Checked for duplicates (none) and missing values in pollutants and weather (most in CO, 20,701 rows).
    - Merged the year, month, day, and hour columns into one datetime column, then sorted the data by station.
    - Filled short gaps with per-station interpolation, up to 6 consecutive hours. Missing PM2.5 dropped from 8,739 to 3,354, and longer gaps were left empty.
    - Kept extreme values (PM2.5 up to 999), since heavy pollution episodes do happen.
    - 'Created season labels (northern hemisphere), a daily average table per station, and PM2.5 categories: Good ≤ 35, Moderate ≤ 75, Poor > 75 µg/m³.'
  insights:
    - title: Winter is the most polluted
      detail: Average PM2.5 in winter is about 96 µg/m³, roughly 1.5x summer (about 65). The yearly average fell about 17%, from 86 (2014) to 72 (2016).
    - title: Pollution peaks at night
      detail: PM2.5 is highest around 22:00 (about 89 µg/m³) and lowest around 07:00 (about 73).
    - title: City stations are more polluted
      detail: Dongsi is the highest (about 86 µg/m³), while Dingling (about 67), Huairou, and Changping on the northern outskirts are the lowest.
    - title: Weak wind, poor air
      detail: In 2016, 36% of station-days were Poor, 34.5% Good, and 29.6% Moderate. Average wind on Poor days was about 1.5 m/s, versus about 2.3 m/s on Good days.
  recommendations:
    - The city government tightens emission controls before and during winter.
    - The environment agency advises residents to limit outdoor activity at night when pollution is high.
    - The environment agency prioritizes monitoring and action at the stations with the highest average PM2.5, such as Dongsi.
    - Weak-wind forecasts are used as an early warning signal for pollution.
seo: null
---

## Background

PM2.5 is fine particulate matter in the air and one of the main measures of air quality. This project takes the view of Beijing's environmental authority, which wants to know when, where, and in what weather PM2.5 pollution gets worse, so emission controls and public warnings can target the right times and places. The data is hourly measurements from 12 monitoring stations in Beijing from March 2013 to February 2017.

## EDA

The analysis was done in Jupyter Notebook with pandas and NumPy, and visualized with Matplotlib and Seaborn. PM2.5 was compared by season, by full year (2014–2016, since 2013 and 2017 are incomplete), by hour, and by station. In the daily data, PM2.5 correlates strongly with CO (0.83) and NO2 (0.72), and negatively with wind speed (about −0.4). Station-days were also manually grouped into Good, Moderate, and Poor to compare the weather in each category.

## Dashboard

The results are presented in a Streamlit dashboard with Plotly charts. Its features:

- Date range, station, and season filters.
- KPI cards: average PM2.5, peak daily average, and share of Poor station-days.
- PM2.5 trends by season and by year.
- Hourly PM2.5 pattern and a comparison across stations.
- Number of days per air category, wind speed distribution, and average weather per category.

## Limitations & Next Steps

- 2013 and 2017 are not full years, so year-over-year comparisons only use 2014–2016.
- Gaps longer than 6 hours were not filled, so some days are averaged from the recorded hours only.
- The Good, Moderate, and Poor thresholds were set manually, and the link between wind and PM2.5 is a correlation, not causation.

Next steps: model PM2.5 forecasts from weather variables, and add wind direction to see where the pollution comes from.

## What I Learned

This project trained me to work with time-series data from many sources at once: combining 12 files, handling missing values without inventing data (interpolation capped at 6 hours), and choosing a fair comparison period when some years are incomplete.
