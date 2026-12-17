# Add official certification details

Edit a certification in `src/content/profiles/divya-mohan.json` (or another person's profile). These optional fields are supported:

| Field | Meaning |
| --- | --- |
| `issuer` | The issuing organization |
| `credentialId` | The public credential or license ID printed by the issuer |
| `credentialUrl` | The HTTPS verification URL supplied by the issuer or badge platform |
| `certificateFile` | A local path such as `/certificates/divya-cloud-architect.pdf` |

Obtain IDs and verification links from the original certificate or your issuer account. Use your individual credential link, not a general certification marketing page. These fields are omitted until actual details are supplied; the site does not claim independent verification.

If publishing a certificate document, place it under `public/certificates/` and use a filename containing letters, digits, hyphens, or underscores, followed by `.pdf`, `.png`, `.jpg`, or `.jpeg`. Its file and metadata will be public. Certificate files should contain only information you intend to publish.

The homepage shows current certifications; the full resume shows all credentials, including previously earned ones. Both display the official verification link and certificate file when provided. The print version includes the link addresses.

Run `npm run build` to validate the metadata and `npm run test:e2e` to check rendering and links. Update `status` and `period` together when credentials are renewed or expire.
