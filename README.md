# bytebee.tech

Custom WordPress theme for https://bytebee.tech (Hostinger). No page builder, no theme plugins.

## Layout

- `wp-content/themes/bytebee/` – the theme
  - `inc/gadgets.php` – the gadget picks list (homepage + `/gadgets/`). Edit and push to update.
  - `inc/seo.php` – meta description, Open Graph and schema. Turns itself off if an SEO plugin is active.
  - Appearance → Customize → ByteBee – homepage headline, intro, footer text, social links.

## Deploy

Every push to `main` that touches the theme uploads `wp-content/themes/bytebee/` over FTPS
(`.github/workflows/deploy.yml`). Nothing else on the server is touched, and nothing is deleted
except files this workflow uploaded earlier.

Required repository secrets: `FTP_SERVER`, `FTP_USER`, `FTP_PASSWORD`.
