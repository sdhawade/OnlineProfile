# Cloudflare Pages Domain Configuration Guide

Once you have pushed your code to GitHub/GitLab, follow these steps to deploy to Cloudflare Pages and configure your custom domain name.

## Step 1: Deploy to Cloudflare Pages

1. Log into your [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Go to **Workers & Pages**.
3. Click **Create Application** and select the **Pages** tab.
4. Click **Connect to Git** and authorize your GitHub/GitLab account if you haven't already.
5. Select the repository `Resume-Project` (or whatever you named the repo on Git).
6. Proceed to **Set up builds and deployments**.
   - **Framework preset**: Select `Astro`.
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
7. Click **Save and Deploy**. Cloudflare will now deploy your site!

## Step 2: Configure Custom Domain

Once your site is successfully deployed, you can assign your custom domain.

1. Go to your Pages project in the Cloudflare Dashboard.
2. Select the **Custom Domains** tab.
3. Click **Set up a custom domain**.
4. Enter your desired domain (e.g., `www.your-domain.com` or `your-domain.com`) and click **Continue**.
5. Cloudflare will automatically add the necessary CNAME records to your DNS settings if the domain is managed by Cloudflare.
   - *If your domain is registered elsewhere (e.g., GoDaddy, Namecheap), Cloudflare will provide you with a CNAME record string. Log into your domain registrar and create a CNAME record pointing to `your-project-name.pages.dev`.*
6. Cloudflare will begin provisioning an SSL certificate and verifying the DNS. Usually within 5 minutes, your domain will actively point to your new portfolio site!

## Continuous Deployment

Every time you run your local node script `npm run import-docs` to gather your `.docx` files into markdown, simply run:

```bash
git add .
git commit -m "Update docs"
git push
```

Cloudflare will automatically intercept the git push event and rebuild the site, deploying your new resume, blog, and project content globally within seconds.
