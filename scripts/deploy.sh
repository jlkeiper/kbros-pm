#!/bin/bash
set -e
echo "Building KBros PM..."
npm run build
echo "Deploying to S3..."
aws s3 sync dist/ s3://pm.kbroscode.com --delete
echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation --distribution-id EE4ELCGI4UZ2E --paths "/*"
echo "Deploy complete!"
