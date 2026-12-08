# MOVA — GitHub Pages Client Demo + Admin Dashboard

A responsive, interactive **MOVA / Movement Everyday** storefront and a **public admin-dashboard demonstration**, styled with the user's **Urban Active** palette (midnight navy, steel blue, grey, stone and white).

## Publish on GitHub Pages

1. Download and extract `MOVA_GitHub_Pages_Demo_with_Admin.zip`.
2. Create a new **public** GitHub repository, such as `mova-demo`.
3. Upload the **contents** of the extracted folder to the repository root (not the ZIP or an outer folder). You should see `index.html`, `admin.html`, `app.js`, `admin.js`, `styles.css`, `admin.css`, `catalog.js`, `catalog-published.js`, and the entire `assets/` folder in the repository.
4. In GitHub, open **Settings → Pages → Build and deployment**.
5. Select **Deploy from a branch**, then branch `main` and folder `/(root)`; save.
6. After deployment, share:
   - Storefront: `https://YOUR-USERNAME.github.io/mova-demo/`
   - Admin preview: `https://YOUR-USERNAME.github.io/mova-demo/admin.html`

You can also click **ADMIN DEMO** within the website navigation or the blue client-preview notice to open the dashboard.

## What the admin demo does

- **Overview:** example metrics, product-category breakdown, recent demo orders.
- **Products:** add/edit/delete products, prices, descriptions, sizes, colors and stock; show/hide products; upload and resize an example photo; export CSV.
- **Demo orders:** see three clearly fictional starter orders plus simulated checkouts, view line items, adjust statuses and export CSV. Cancelling a checkout generated in this browser restores the example stock.
- **Demo settings:** export JSON backup, import a product catalog, reset local demo data, or download a catalog file for publishing.

The storefront provides product browsing, search, filters, product details, a browser-local wishlist/cart, a sample discount `MOVE10` and simulated checkout. The checkout intentionally stores **only product selections, estimated total, time and demo ID**; it does not store contact information, addresses or payment details. The newsletter is still visual-only.

## IMPORTANT — GitHub Pages is static, so the admin is a simulation

**This admin page is public and has no real login, server or database.** All edits and demo orders are saved using `localStorage` in the **same browser and origin**. They persist after refresh but are **not shared across devices, browsers, users, or private browsing profiles**, and may be cleared by the visitor. They also do **not automatically modify files on GitHub**. No online payment is taken and no real order can be fulfilled from this demo.

Do **not** enter real customer details or confidential business data. Anyone with the GitHub Pages link can open the admin UI. `noindex` metadata does not make a site private.

### Showing the same updated catalog to your client

1. Open the public **admin.html** page in your browser.
2. Edit the demo products or add your mock products/photos.
3. Go to **Demo settings → Publish catalog to GitHub → DOWNLOAD PUBLISH FILE**.
4. This downloads a file named `catalog-published.js`, containing **products only**, not orders or contact data.
5. In your GitHub repository, open the existing `catalog-published.js`, choose the pencil edit icon, and **replace its entire contents** with the text from the downloaded file. Commit the change to `main`. (Or replace the file using Git / GitHub Desktop.)
6. Once GitHub Pages deploys, **new visitors** will see your updated product catalog. On a browser previously used for admin edits, choose **Demo settings → Reset my demo data** to clear that browser's local overrides and use the newly published catalog.

**Caution:** any catalog file in a public GitHub repository is visible to the public. Only publish client-approved sample product data and mock images.

Demo **orders** never publish or synchronize: they exist only in the browser where checkout was simulated. For a real administrator account, shared product catalog, real inventory and orders, use a server-backed platform with authentication and a database. The separately provided full MOVA Python backend is for that later stage and **cannot** run directly on GitHub Pages.

## Project files

| File | Purpose |
|------|---------|
| `index.html` | Storefront |
| `admin.html` | Interactive demo dashboard |
| `styles.css`, `admin.css` | Responsive styling |
| `app.js`, `admin.js` | Browser interactions |
| `catalog.js` | Starter catalog + browser storage helpers |
| `catalog-published.js` | Optional public catalog override; initially empty |
| `assets/` | MOVA logo, favicon and original illustrative garment images |
| `.nojekyll` | Simplifies static GitHub Pages deployment |

No Node, Python server, API keys or paid hosting is needed for the client demonstration.
