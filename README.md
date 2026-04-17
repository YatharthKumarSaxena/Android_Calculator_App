# React Native Calculator App

A feature-rich calculator app built with React Native and Expo, featuring both normal and scientific modes, theme switching, and persistent calculation history.

## Features

### ✨ Core Features
- **Normal Mode**: Basic calculator with 0-9, +, -, *, /, ., =
- **Scientific Mode**: Advanced functions including sin, cos, tan, sqrt, log, and power operator
- **Light/Dark Theme**: Toggleable theme with persistent styling
- **Calculation History**: Save up to 10 recent calculations with AsyncStorage
- **Error Handling**: Gracefully handles division by zero and invalid expressions

### 🎨 UI/UX
- Responsive grid layout with Flexbox
- Modern, clean interface with rounded buttons
- Smooth touch feedback
- Operator button highlighting
- Distinct operator, equals, and function buttons
- Safe area compliance for notched devices

### 💾 State Management
- React Hooks for all state management
- AsyncStorage for persistent history
- Real-time expression and result display

### ⚙️ Validation & Safety
- Prevents multiple operators in a row
- Prevents multiple decimals in same number
- Division by zero detection
- Invalid expression error handling
- Floating-point precision rounding

## Installation

### Prerequisites
- Node.js and npm installed
- Expo CLI installed globally: `npm install -g expo-cli`

### Setup Steps

```bash
# Navigate to the project directory
cd /home/asus/Desktop/Calculator

# Install dependencies
npm install

# Start the Expo development server
npm start
```

## Usage

### Running on Devices/Emulators

After running `npm start`, you'll see options:

```bash
# iOS Simulator (Mac only)
i

# Android Emulator
a

# Web Browser
w

# Tunnel (for physical devices)
t
```

### Using the Calculator

**Top Bar Controls**:
- **Mode Toggle**: Switch between Normal and Scientific modes
- **Theme Toggle**: Toggle between Light (☀️) and Dark (🌙) themes
- **History (📋)**: View recent calculations and clear history

**Button Functions**:
- **Numbers (0-9)**: Input numeric values
- **Operators (+, -, *, /)**: Basic arithmetic operations
- **Decimal (.)**: Add decimal point
- **Power (^)**: Exponentiation (scientific mode)
- **Scientific Functions**: sin, cos, tan, sqrt, log (scientific mode)
- **Parentheses**: ( ) for grouping expressions (scientific mode)
- **Equals (=)**: Evaluate and calculate result
- **Clear (C)**: Reset expression
- **Backspace (⌫)**: Remove last character

### Examples

**Normal Mode**:
```
25 + 50 = 75
100 / 5 = 20
```

**Scientific Mode**:
```
sin(90) = 1 (note: radians, ~1.57 for degrees)
sqrt(16) = 4
2^3 = 8
log(100) = 2
```

## Project Structure

```
Calculator/
├── App.js              # Main application component
├── app.json            # Expo configuration
├── package.json        # Project dependencies
├── package-lock.json   # Dependency lock file
└── .gitignore         # Git ignore rules
```

## Key Implementation Details

### State Variables

```javascript
expression    // Current input expression (string)
result        // Calculated result or error message
isScientific  // Toggle between modes (boolean)
isDark        // Toggle between themes (boolean)
history       // Array of recent calculations
```

### Calculation System

Expressions are converted to valid JavaScript before evaluation:

```
"sin(" → "Math.sin("
"log(" → "Math.log10("
"^"    → "**"
```

Then evaluated using `Function()` constructor for safe evaluation.

### AsyncStorage

- **Key**: `@calculator_history`
- **Format**: JSON array of calculation objects
- **Persistence**: Survives app restarts
- **Limit**: Last 10 calculations only

## Theme Colors

### Light Mode
- Background: #f5f5f5
- Display: #ffffff
- Text: #000000
- Buttons: #e0e0e0

### Dark Mode
- Background: #1a1a1a
- Display: #2a2a2a
- Text: #ffffff
- Buttons: #333333

### Accent Colors (Both Themes)
- Operators: #ff9500 (Orange)
- Equals: #34c759 (Green)

## Dependencies

- **react**: UI framework
- **react-native**: Native mobile framework
- **expo**: Development platform and tooling
- **@react-native-async-storage/async-storage**: Local persistent storage

## Error Handling

The app handles the following error cases:

1. **Division by Zero**: Displays "Error: Divide by zero"
2. **Invalid Expression**: Displays "Error: Invalid expression"
3. **Multiple Operators**: Prevents entry
4. **Multiple Decimals**: Prevents entry in same number

## Browser DevTools (Web Mode)

When running on web:
- Open browser developer console to see calculation details
- Console logs calculations saved to history
- Responsive design works on various screen sizes

## Tips & Tricks

1. **History**: Press the 📋 button to see calculation history
2. **Clear History**: Select "Clear" from the history popup
3. **Scientific Mode**: Switch modes anytime during calculation
4. **Expression Editing**: Use backspace to fix mistakes before pressing =
5. **History Persistence**: Close and reopen the app - history is restored

## Troubleshooting

### **App won't start**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### **AsyncStorage errors on web**
Web AsyncStorage uses browser localStorage - should work automatically.

### **Button layout issues**
Check device orientation - layout is responsive and adjusts to screen width.

### **History not persisting**
- Clear app data/storage if using Android emulator
- Check AsyncStorage permissions are granted
- On web, verify browser allows localStorage

## Building for Production

```bash
# Build for iOS
expo build:ios

# Build for Android
expo build:android

# Build for web
expo build:web
```

See [Expo documentation](https://docs.expo.dev/build/setup/) for complete build instructions.

## License

MIT License - Feel free to use and modify as needed.

## Version

v1.0.0 - Initial Release

---

**Created**: April 2026  
**Technology**: React Native + Expo  
**Platform Support**: iOS, Android, Web
