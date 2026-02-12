#!/bin/bash

echo "🚀 2B AHEAD Live Feedback App - Quick Deploy"
echo "============================================"
echo ""

# Check if in correct directory
if [ ! -f "netlify.toml" ]; then
    echo "❌ Error: Not in the correct directory"
    exit 1
fi

# Check if dist exists
if [ ! -d "dist" ]; then
    echo "📦 Building app first..."
    npm run build
fi

echo ""
echo "✅ Build ready! Now deploying to Netlify..."
echo ""

# Deploy with Netlify CLI
npx netlify-cli deploy --prod --dir=dist

echo ""
echo "✨ Deployment complete!"
echo ""
echo "📝 Next steps:"
echo "1. Copy the deployment URL from above"
echo "2. Add environment variables in Netlify dashboard"
echo "3. Trigger a redeploy"
echo ""
