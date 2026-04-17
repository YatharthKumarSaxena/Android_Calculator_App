# Quick Start Guide

## 5-Minute Setup

### Step 1: Install Expo CLI
```bash
npm install -g expo-cli
```

### Step 2: Install Dependencies
```bash
cd /home/asus/Desktop/Calculator
npm install
```

### Step 3: Start Development Server
```bash
npm start
```

You should see output like:
```
Starting development server...
To open the app, scan the QR code above with Expo Go or press:
  › Press 'a' to open Android Emulator
  › Press 'i' to open iOS Simulator
  › Press 'w' to open in web browser
  › Press 'e' to share the QR code via email
```

### Step 4: Run on Your Device/Emulator

**Option A: Android Emulator** (requires Android Studio)
```
Press 'a' in the terminal
```

**Option B: iOS Simulator** (Mac only, requires Xcode)
```
Press 'i' in the terminal
```

**Option C: Physical Device**
1. Download "Expo Go" app from App Store / Google Play
2. Scan the QR code shown in terminal
3. App loads in Expo Go

**Option D: Web Browser**
```
Press 'w' in the terminal
```

## ✅ Verification Checklist

After launching, verify these features:

- [ ] App displays with calculator buttons
- [ ] Clicking numbers shows in display
- [ ] Theme toggle (☀️/🌙) changes colors
- [ ] Mode toggle switches between Normal/Scientific
- [ ] Basic math works: 5 + 3 = 8
- [ ] History button (📋) shows calculations
- [ ] Calculation saved to history after pressing =

## 🎯 First Calculation

1. Tap **5**
2. Tap **+**
3. Tap **3**
4. Tap **=**
5. Display shows **8**
6. Check history (📋) - see "5+3 = 8"

## 🔬 Try Scientific Mode

1. Tap "Normal" button at top → becomes "Scientific"
2. New buttons appear: sin, cos, tan, sqrt, etc.
3. Try: **sqrt(16)** = **4**
4. Try: **2^3** = **8**

## 🌙 Toggle Theme

1. Tap ☀️ button at top
2. Background turns dark
3. Text turns light
4. Tap again to return to light mode

## Stopping the App

Press **Ctrl+C** in the terminal to stop the development server.

## Common Issues

### "Command not found: expo"
→ Reinstall Expo CLI: `npm install -g expo-cli`

### "Module not found"
→ Reinstall dependencies: `npm install`

### App crashes on startup
→ Clear cache: `npm start -- --reset-cache`

### History not saving
→ Grant storage permissions (happens automatically on first run)

## Next Steps

- Read [README.md](./README.md) for detailed documentation
- View [App.js](./App.js) source code
- Deploy to EAS (Expo Application Services) for production

## Useful Commands

```bash
# Start with cache cleared
npm start -- --reset-cache

# Build for production
npm run android    # Android build
npm run ios        # iOS build
npm run web        # Web build

# View logs
expo logs

# Open Expo documentation
expo docs
```

## Support

For issues:
1. Check the [Expo documentation](https://docs.expo.dev/)
2. Review [README.md](./README.md) troubleshooting section
3. Check console output in terminal

Happy calculating! 🧮
