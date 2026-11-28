# GPFundCalculator Mobile App

This is the mobile version of the GPFund Calculator, built with React Native and Expo.

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo Go app installed on your mobile device (iOS or Android)

### Installation

1. Navigate to the app directory:
```bash
cd app
```

2. Install dependencies:
```bash
npm install
```

### Running the App

1. Start the Expo development server:
```bash
npm start
```

2. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

Alternatively, you can press:
- `a` to open on Android emulator
- `i` to open on iOS simulator
- `w` to open in web browser

## Features

- Calculate pension amounts based on employee data
- Support for multiple pension types (super, retiring, invalid, compulsory, deathcase, gratuity, gfaminv)
- Multiple formula options (F2A, F2B, F3B, F4B, F5B, F6B, F7B)
- Federal and Provincial government support
- Restoration and optional pension calculations
- Time-based pension adjustments with rate changes
- Mobile-optimized UI with scrollable tables

## Project Structure

- `App.js` - Main application component
- `utils.js` - Utility functions for pension calculations
- `app.json` - Expo configuration
- `package.json` - Dependencies and scripts

## Development

The app uses:
- React Native for mobile UI
- Expo for development and deployment
- React Native Picker for dropdowns
- React Native ScrollView for scrollable content

## Building for Production

To build standalone apps:

```bash
# For Android
expo build:android

# For iOS
expo build:ios
```

Or use EAS Build:
```bash
npm install -g eas-cli
eas build
```
