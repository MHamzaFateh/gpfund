# How to Update IP Address

When you change networks (WiFi), you need to update your IP address in the config file.

## Steps:

1. **Find your new IP address:**
   - Open Command Prompt or PowerShell
   - Run: `ipconfig`
   - Look for "IPv4 Address" under your active network adapter (usually WiFi or Ethernet)
   - Example: `192.168.1.100` or `192.168.3.46`

2. **Update the config file:**
   - Open `config.js` in the `app` folder
   - Find the line: `IP_ADDRESS: "192.168.3.46",`
   - Replace `"192.168.3.46"` with your new IP address
   - Save the file

3. **Restart Expo:**
   - Stop the current Expo server (Ctrl+C)
   - Run: `npm start`

That's it! The app will now use your new IP address.

## File Location:
📁 `app/config.js` - Edit the `IP_ADDRESS` value here

## Example:
```javascript
IP_ADDRESS: "192.168.1.100", // ⬅️ Change this number
```
