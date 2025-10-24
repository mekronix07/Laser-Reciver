# Laser Scanner - Adaptive Receiver Dashboard

A futuristic receiver dashboard for the Laser Scanner application with intelligent text sizing. The interface automatically adapts to display messages of any length - from short phrases to long paragraphs.

## Features

- **Adaptive Text Display**: Automatically adjusts font size and container dimensions based on message length
  - Short messages: Large, bold display
  - Medium messages: Balanced sizing
  - Long messages: Expanded container with scrolling and optimized text layout
  
- **Matrix-Style Binary Rain Background**: Animated 0s and 1s scroll down like in "The Matrix"

- **Holographic UI Elements**: 
  - Floating message display with subtle 3D perspective
  - Decorative elements with animations
  - Glowing borders and text effects

- **HUD-Style Interface**:
  - Corner elements showing system status
  - Scanner pulse animation
  - Connection status indicators
  - Timestamp display

- **Kiosk Features**:
  - Auto-hiding cursor
  - Fullscreen mode support
  - Optimized for Raspberry Pi displays

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

This will install all required dependencies:
- React
- Firebase

### 2. Run the Application

```bash
npm start
```

This will start the development server and open the Receiver dashboard in your browser at [http://localhost:3000](http://localhost:3000).

### 3. Accessing from Different Devices

To access the Receiver dashboard from different devices on the same network:

1. Find your local IP address:
   - On Windows: Run `ipconfig` in Command Prompt and look for IPv4 Address
   - On macOS/Linux: Run `ifconfig` or `ip addr` in Terminal and look for inet address

2. Access using your IP address:
   - Receiver Dashboard: `http://<your-ip-address>:3000`

3. Make sure your firewall allows connections on port 3000.

### Testing Different Message Lengths

1. **Short Messages** (< 30 characters): Displays with large text
2. **Medium Messages** (30-100 characters): Adjusts size for optimal readability
3. **Long Messages** (> 100 characters): Expands container, adds scrolling if needed

### Setting Up on Raspberry Pi

For Raspberry Pi kiosk setup:

1. Install Chromium browser (if not already installed):
   ```
   sudo apt update
   sudo apt install chromium-browser
   ```

2. Create an autostart script:
   ```
   mkdir -p ~/.config/autostart
   nano ~/.config/autostart/kiosk.desktop
   ```

3. Add the following content:
   ```
   [Desktop Entry]
   Type=Application
   Name=Kiosk Mode
   Exec=chromium-browser --kiosk --incognito --noerrdialogs http://<your-server-ip>:3000
   ```

4. Save and exit (Ctrl+X, Y, Enter)

5. Reboot your Raspberry Pi:
   ```
   sudo reboot
   ```

## Full Screen Mode

Click anywhere on the interface to enter full-screen mode for the best experience.

## Building for Production

To build the application for production:

```bash
npm run build
```

This creates a `build` directory with optimized production files that can be deployed to any static hosting service.
