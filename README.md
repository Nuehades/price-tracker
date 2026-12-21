# Price Tracker

A client-side **Market Basket Analytics Dashboard** built with vanilla JavaScript, HTML, and CSS. It tracks item prices across markets and categories, persists data in the browser with `localStorage`, visualizes trends with Chart.js, and supports JSON backup/restore.

## Features

- **Full CRUD Operations**: Log new price entries, edit existing records in a modal, and delete entries.
- **KPI Summary Cards**: Live counts for total entries, uniqueitems, and average price (KES).
- **Search & Category Filtering**: Filter records by item name, market, or category.
- **Price Trends Chart**: Line cart powered by Chart.js (loaded via CDN) that updates as records change.
- **JSON Import / Export**: Back upyour dataset to `market_basket_data.json` or restore from a JSON file.
- **Client-Side Persistence**: Uses `localStorage` under the `market_records` key-no backend database or server required.

## Project Structure

```text
price-tracker/
|__ index.html    # Layout, KPI cards, form, chart canvas, table, and edit modal
|__style.css      #Responsive grid layout, styling, and modal states
|__app.js         #State management, CRUD, filtering, Chart.js rendering, import/export
|__README.md