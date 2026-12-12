---
title: Example — Sales Performance Dashboard
shortDescription: "Sample Business Intelligence entry: a sales KPI dashboard for regional managers."
category: business-intelligence
subcategory: dashboard
projectType: internship
status: COMPLETED
role: Business Intelligence Analyst
featured: false
start: 2025-06-02
end: 2025-08-29
published: true
cover:
  src: /uploads/projects/contoh-business-intelligence/cover.webp
  alt: Cover image of the sample Business Intelligence dashboard
technologies: [power-bi, postgresql]
links:
  dashboard: https://app.powerbi.com
businessIntelligence:
  stakeholders:
    - Regional managers
    - Sales team
  kpis:
    - name: Monthly revenue
      description: Compared with target
    - name: Average order value
    - name: Customer retention rate
  dataSources: Data from a PostgreSQL database and Excel target files, processed daily with Power Query.
  dataModel: A star schema with one sales fact table and date, product, and region dimensions.
  dataModelDiagram:
    src: /uploads/projects/contoh-business-intelligence/data-model.webp
    alt: Sample star schema diagram
  pages:
    - title: Overview
      description: Main KPIs and monthly trend.
      image:
        src: /uploads/projects/contoh-business-intelligence/halaman-1.webp
        alt: Sample dashboard overview page
    - title: By region
      image:
        src: /uploads/projects/contoh-business-intelligence/halaman-2.webp
        alt: Sample dashboard regional page
  insights:
    - title: Eastern region lags behind
      detail: Revenue was 15% below target for three months.
---

## Business Context

This is a sample entry. Replace each section with your project story, or delete this entry.

## KPIs

This is a sample entry. Replace each section with your project story, or delete this entry.

## Data Sources & ETL

This is a sample entry. Replace each section with your project story, or delete this entry.

## Data Model

This is a sample entry. Replace each section with your project story, or delete this entry.

## Dashboard

This is a sample entry. Replace each section with your project story, or delete this entry.

## Insights

This is a sample entry. Replace each section with your project story, or delete this entry.
