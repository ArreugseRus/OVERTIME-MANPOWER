# Manpower System

A comprehensive manpower management system that works as both a web application and a Progressive Web App (PWA) for mobile and desktop.

## Features

### For Staff/Workers
- Submit overtime requests with multiple time periods and activities
- Select workers from available departments
- Apply time and activities to multiple workers at once

### For HR
- Add multiple workers to departments at once (bulk add)
- View all manpower organized by date added
- Filter manpower by department
- Export manpower data to Excel
- View submitted overtime records

## Installation

### As a Web App
1. Open the application in any modern web browser
2. Use the login options for Staff or HR

### As a PWA (Mobile/Desktop App)
1. Open the application in Chrome, Edge, or Safari
2. Look for the "Install" button in the address bar or use the menu
3. Click "Install" to add it to your device as a native app

### Browser Support
- Chrome/Edge: Full PWA support
- Firefox: Limited PWA support
- Safari: iOS PWA support

## Usage

### HR Login
- Password: `rjpogi`

### Adding Multiple Workers
1. Enter the department name
2. Add multiple rows using the "+" button
3. Fill in worker names and positions
4. Click "Add All Workers"

### Exporting Data
1. Use the department filter if needed
2. Click "📊 Export to Excel"
3. The file will be downloaded automatically

## Technical Details

- **Frontend**: HTML, CSS, JavaScript
- **Storage**: LocalStorage (data persists locally)
- **Export**: Excel files using SheetJS library
- **PWA**: Service Worker for offline functionality
- **Responsive**: Works on mobile and desktop

## Files

- `index.html` - Main application interface
- `main.js` - Application logic
- `style.css` - Styling and responsive design
- `manifest.json` - PWA manifest
- `sw.js` - Service worker for offline functionality

## Development

To modify the application:
1. Edit the HTML, CSS, and JavaScript files
2. Test in a local web server
3. For PWA testing, use browser developer tools

## Security Note

This application uses local storage only. No data is sent to external servers. The HR password is hardcoded for demonstration purposes.