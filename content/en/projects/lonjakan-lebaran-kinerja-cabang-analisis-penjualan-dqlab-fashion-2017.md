---
category: business-intelligence
title: 'Lebaran Surge & Branch Performance: DQLab Fashion 2017 Sales Analysis'
shortDescription: A Power BI dashboard built from 118,517 fashion retail transactions in 2017 that revealed a 63% June revenue surge ahead of Eid.
subcategory: dashboard
projectType: personal
status: COMPLETED
role: BI Analyst
featured: false
featuredOrder: null
start: 2026-11-15
end: 2026-11-15
published: true
cover:
  src: /uploads/projects/dqlab-fashion-cover.webp
  alt: Cover
technologies:
  - power-bi
links:
  dashboard: ''
  report: ''
  other:
    - label: Dokumen
      url: https://drive.google.com/drive/folders/18oL0pvt32g8SjQyAG9ZgEoTxPcZ-UAEx?usp=drive_link
gallery:
  - src: /uploads/projects/dqlab-fashion-dashboard.webp
    alt: Power BI dashboard with KPI cards, monthly revenue, revenue by category and branch, a product table, and slicers
  - src: /uploads/projects/dqlab-fashion-tren-lebaran.webp
    alt: Monthly revenue in 2017 and daily revenue in June, surging on 14–25 June ahead of Eid al-Fitr
  - src: /uploads/projects/dqlab-fashion-kinerja-cabang.webp
    alt: 'Monthly revenue by branch: Surabaya drops in February and Jakarta 2 has no transactions'
businessIntelligence:
  embedUrl: ''
  stakeholders:
    - Head office management (VP Sales / Finance)
    - Branch managers
    - Merchandising and operations teams
  kpis:
    - name: Total Revenue
      description: Units × product price (SUMX + RELATED) = IDR 59.96 billion
    - name: Total Units
      description: Total units sold = 236,746 units
    - name: Revenue per Unit
      description: Total Revenue / Total Units = about IDR 253k
    - name: '% Revenue'
      description: Each product's or category's share of the total (CALCULATE + ALL)
    - name: MoM %
      description: Revenue growth versus the previous month (DATEADD)
    - name: Product Rank
      description: Products ranked by revenue (RANKX)
  dataSources: |-
    Data source: the DQLab Power BI Bootcamp live-session dataset, made up of 6 CSV files: sales transactions (118,517 rows, January–December 2017), products (25), branches (5), product categories (5), price changes, and the 2017 holiday calendar.

    ETL in Power Query:
    1. Extracted the branch code from the first 6 characters of the transaction code (e.g. CAB001-00001 -> CAB001), since the transaction table has no branch column.
    2. Fixed the headers of Master Cabang and Kategori Produk, which were not read as column names.
    3. Checked and set data types (dates, text, whole numbers for quantity and price).
    4. Built a Date table for 2017 as the basis for time analysis.

    Validation: Total Units (236,746) and Total Revenue (IDR 59,961,129,000) were cross-checked against calculations made directly on the raw data.
  dataModel: |-
    A star schema with Transaksi Penjualan as the fact table (one row = one product in one transaction) and three dimensions:
    - Master Produk (Kode Produk Final): product name, category, and initial price.
    - Master Cabang (Kode Cabang): branch name, location, and province.
    - Date (Date): a 2017 date table marked as the Date Table, used for monthly trends and MoM.

    All relationships are many-to-one (*:1) with single-direction filtering from the dimensions to the fact table. Kategori Produk is loaded as a reference table.

    DAX measures: Total Revenue (SUMX + RELATED to the initial price), Total Units, Revenue per Unit, % Revenue (CALCULATE + ALL), MoM % (DATEADD), and Product Rank (RANKX).
  dataModelDiagram: null
  pages:
    - title: 2017 Sales Overview
      description: 'A one-page executive dashboard: 3 KPI cards (Total Revenue, Total Units, Revenue per Unit), monthly revenue trend, revenue by category and by branch, a product table with % revenue, and branch and category slicers.'
      image: null
  insights:
    - title: The Lebaran surge
      detail: June revenue reached IDR 7.94 billion (+63% MoM) from 31,331 units, versus about 19,000 units in other months. The surge ran from 14 to 25 June (12 days before Eid al-Fitr), with daily revenue about 2.8x a normal day.
    - title: Revenue follows price, not volume
      detail: Every category sold almost the same number of units (about 47,000), yet Dresses brought in 32.6% of revenue and Accessories only 9.2%. Jackets, Maxi Dresses, and Dresses alone made up 33% of revenue.
    - title: Branches that need a check
      detail: The four active branches are evenly balanced (about 25% of revenue each). Jakarta 2 is registered but has no transactions, and Surabaya fell to IDR 727 million in February (about 37% below a typical month).
seo: null
---

## Business Context

DQLab Fashion is a fashion retailer with 5 registered branches (Medan, Surabaya, Makassar, Jakarta 1, Jakarta 2) and 25 products in 5 categories. Management had only been tracking units sold, not revenue in Rupiah. This project answers three questions: how much revenue the year brought in and how it trended by month, which categories and products contributed the most, and which branches need attention. The result is an executive dashboard in Rupiah and recommendations for stock planning, promotions, and next year's branch targets.

## Recommendations

- **Start Lebaran preparation 14 days ahead.** The merchandising team prepares about 2.5–3x the usual daily stock and launches the Lebaran campaign two weeks before Eid, focusing on Dresses and Tops.
- **Bundle premium products.** The marketing team pairs Jackets, Maxi Dresses, and Dresses with accessories, because these three products make up 33% of revenue while Accessories bring in only 9.2% despite similar unit sales.
- **Confirm branch status.** The operations team checks the status of the Jakarta 2 branch and the cause of Surabaya's drop (30 January–8 March) before next year's branch targets are set.

## Limitations & Next Steps

- The data only covers 2017, so year-over-year comparisons are not yet possible.
- Revenue uses the initial price. The price-change table has not been applied because some of its values look off and need to be validated first.
- There is no cost, stock, or promotion data, so profit and margin cannot be analyzed yet.

Next steps: calculate revenue using the price in effect on each date, add the following year's data to test whether the Lebaran pattern repeats, and analyze margins and market baskets (products often bought together).

## What I Learned

This project trained me to build a BI workflow from raw data to recommendations: cleaning data in Power Query, designing a star schema, writing DAX measures that work with filter context (CALCULATE, ALL, DATEADD, RANKX), and presenting the findings on a single dashboard page. I also learned to trace unusual numbers with the 5 Whys and to state data limitations honestly.
