#!/bin/bash

echo "🍽️ Nigerian Food App - APK Builder"
echo "=================================="
echo ""

# Check if user is logged in
echo "Checking Expo login status..."
if ! eas whoami > /dev/null 2>&1; then
    echo "❌ Not logged in to Expo"
    echo "Please run: eas login"
    echo "Create account at: https://expo.dev"
    exit 1
fi

echo "✅ Logged in as: $(eas whoami)"
echo ""

# Build APK
echo "🔨 Building Android APK..."
echo "This will take 10-15 minutes..."
echo ""

eas build --platform android --profile preview --non-interactive

echo ""
echo "🎉 Build complete!"
echo "Check your email or Expo dashboard for download link"
echo "Visit: https://expo.dev/accounts/$(eas whoami)/projects/nigerian-food-app/builds"
