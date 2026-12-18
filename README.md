# bytebee.tech

Source for https://bytebee.tech, hosted on Hostinger.

## Deploy

Every push to `main` uploads the repository to the site's `public_html` over FTPS
(`.github/workflows/deploy.yml`). Only changed files are uploaded; files on the
server that were never deployed from here are left untouched.

Required repository secrets: `FTP_SERVER`, `FTP_USER`, `FTP_PASSWORD`.
