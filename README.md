# GP Fund

A React Native and Expo calculator for recording General Provident Fund activity and reviewing statements in Pakistani rupees.

## Run locally

Install dependencies with `npm install`. Use `npm run web` to open the app in a browser or `npm start` to start the Expo development server for a mobile device. Scan the displayed QR code with a compatible Expo Go installation. Use `npm run android` or `npm run ios` to target an emulator or simulator.

## Use the calculator

- **Fund entries** records subscriptions, advances, recoveries, adjustments, and interest changes. Enter a monthly subscription amount or calculate it from a pay grade. Choose full-date entry to paste a column of effective dates.
- **Statement** accepts an opening balance and shows transaction history by year, month, or selected fiscal year. Enter manual adjustments in the statement table. Export the statement through the browser print dialog or the native share sheet.
- **Rate schedule** shows the prescribed effective dates and amounts for all 22 pay grades. The grades used in the current entries appear by default.

The calculator saves fund entries locally and restores them when reopened.

## Verify a production bundle

Run `npx expo export --platform all` to generate web, Android, and iOS bundles.
