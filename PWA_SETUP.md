# PWA Implementation Guide

This application includes a complete Progressive Web App (PWA) implementation with the following features:

## Features

1. **Installable App**: Users can install the app on their devices (Android, iOS, Desktop)
2. **Offline Support**: Basic offline functionality with cached assets
3. **Silent Updates**: Automatic updates when new versions are deployed to Vercel
4. **Push Notifications**: Support for push notifications (already implemented)
5. **Conditional Activation**: PWA can be enabled/disabled via environment variable

## Environment Variable

To enable/disable PWA functionality, set the following environment variable:

\`\`\`bash
NEXT_PUBLIC_PWA_ENABLED=true  # Enable PWA
NEXT_PUBLIC_PWA_ENABLED=false # Disable PWA
\`\`\`

### Setting in Vercel

1. Go to your Vercel project settings
2. Navigate to "Environment Variables"
3. Add `NEXT_PUBLIC_PWA_ENABLED` with value `true` or `false`
4. Redeploy your application

## Files Created

- `/public/manifest.json` - PWA manifest file
- `/public/sw.js` - Service worker with caching and update logic
- `/public/icon-192.png` - App icon (192x192)
- `/public/icon-512.png` - App icon (512x512)
- `/app/offline/page.tsx` - Offline fallback page
- `/components/pwa-installer.tsx` - Install prompt component
- `/components/pwa-update-prompt.tsx` - Silent update handler

## How It Works

### Installation

- **Android/Desktop**: Users see an install prompt after 3 seconds
- **iOS**: Users see instructions to add to home screen via Share button
- Prompt can be dismissed and won't show again for 7 days

### Updates

- Service worker checks for updates every 60 seconds
- When a new version is detected, it updates silently after 5 seconds
- No user interaction required for updates

### Caching Strategy

- **Precache**: Essential assets cached on install
- **Images**: Cache-first strategy with runtime caching
- **API Requests**: Network-only (no caching)
- **Other Requests**: Network-first with cache fallback

### Offline Support

- Cached assets available offline
- Custom offline page for navigation requests
- Images served from cache when offline

## Testing

### Test Installation

1. Set `NEXT_PUBLIC_PWA_ENABLED=true`
2. Deploy to Vercel or run locally with HTTPS
3. Open in Chrome/Edge and look for install icon in address bar
4. Or wait 3 seconds for install prompt

### Test Updates

1. Make a change to your app
2. Deploy to Vercel
3. Open the app (must be already installed)
4. Wait 60 seconds for update check
5. App will reload automatically with new version

### Test Offline

1. Install the app
2. Open DevTools > Network tab
3. Set to "Offline" mode
4. Navigate the app - cached pages should work
5. Try to navigate to uncached page - see offline page

## Customization

### Change App Name

Edit `/public/manifest.json`:
\`\`\`json
{
  "name": "Your Restaurant Name",
  "short_name": "Restaurant"
}
\`\`\`

### Change Theme Colors

Edit `/public/manifest.json`:
\`\`\`json
{
  "background_color": "#ffffff",
  "theme_color": "#000000"
}
\`\`\`

### Change Icons

Replace `/public/icon-192.png` and `/public/icon-512.png` with your own icons.

### Adjust Update Frequency

Edit `/components/pwa-update-prompt.tsx`:
\`\`\`typescript
// Change 60000 (60 seconds) to your preferred interval
const updateInterval = setInterval(checkForUpdates, 60000)
\`\`\`

### Adjust Silent Update Delay

Edit `/components/pwa-update-prompt.tsx`:
\`\`\`typescript
// Change 5000 (5 seconds) to your preferred delay
setTimeout(() => {
  handleUpdate()
}, 5000)
\`\`\`

## Browser Support

- ✅ Chrome/Edge (Android, Desktop)
- ✅ Safari (iOS 11.3+)
- ✅ Firefox (Android, Desktop)
- ✅ Samsung Internet
- ❌ iOS Safari (limited - no install prompt, manual add to home screen)

## Troubleshooting

### Install prompt not showing

- Ensure `NEXT_PUBLIC_PWA_ENABLED=true`
- Check that you're using HTTPS (required for PWA)
- Clear browser cache and reload
- Check browser console for errors

### Updates not working

- Ensure service worker is registered (check DevTools > Application > Service Workers)
- Check that new version is actually deployed
- Try unregistering service worker and reloading

### Offline mode not working

- Check that service worker is active
- Verify assets are being cached (DevTools > Application > Cache Storage)
- Ensure you're testing with installed app, not browser tab

## Production Checklist

- [ ] Set `NEXT_PUBLIC_PWA_ENABLED=true` in Vercel
- [ ] Replace default icons with branded icons
- [ ] Update manifest.json with correct app name and colors
- [ ] Test installation on multiple devices
- [ ] Test offline functionality
- [ ] Test update mechanism
- [ ] Verify HTTPS is enabled
- [ ] Test on iOS Safari (manual add to home screen)
