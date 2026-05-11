# ⛳ Smart Golf Companion

A modern, user-friendly golf tracking application that helps golfers monitor performance, learn from data, and improve their game through detailed analytics and personalized insights.

## 📋 Table of Contents

- [Features](#features)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Functionality
- **User Authentication** - Email/password sign-up and secure sign-in
- **Course Database** - 10 pre-loaded golf courses with accurate tee and hole data
- **Scorecard Tracking** - Real-time scoring with fixed par and yardage from course data
- **Round History** - View all saved rounds with complete scoring details

### Analytics & Insights
- **Performance Dashboard** - At-a-glance view of your golf statistics:
  - Scoring average
  - GIR (Greens In Regulation) percentage
  - Fairways hit percentage
  - Total putts per round
  - Handicap index calculation
- **Scoring Breakdown** - Detailed analysis by hole type:
  - Par-3 performance
  - Par-4 performance
  - Par-5 performance

### Learning & Strategy
- **Beginner Learning Hub** - Educational resources for new golfers
- **Advanced Strategy Page** - Tips and techniques for experienced players
- **Personalized Suggestions** - Recommendations based on your saved round history
- **Hole Explorer** - Interactive course map with:
  - Drag-and-drop markers
  - Click-to-measure distance tool
  - Visual course layout

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No installation required - runs entirely in the browser

### Installation

1. Clone the repository:
```bash
git clone https://github.com/nib93/SmartGolf.git
cd SmartGolf
```

2. Open in your browser:
```bash
# Simply open index.html in your preferred web browser
# Or use a local server (recommended):
python -m http.server 8000
# Then navigate to http://localhost:8000
```

## 📖 Usage

### First Time Setup
1. Create an account with your email and password
2. Select a golf course from the database
3. Start tracking your round by entering scores for each hole

### Viewing Analytics
- Navigate to the **Dashboard** to see your performance metrics
- Use the **Scoring Breakdown** to identify areas for improvement
- Check the **Strategy** section for tips and techniques

### Exploring Courses
- Use the **Hole Explorer** to familiarize yourself with courses
- Measure distances between key points on the course map
- View hole-by-hole details (par, yardage, handicap)

## 🛠 Technology Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Storage** | Browser LocalStorage |
| **Data Format** | JSON |
| **Graphics** | Canvas API |

## 📁 Project Structure

```
SmartGolf/
├── index.html                 # Main entry point
├── styles/
│   └── styles.css            # All stylesheets
├── js/
│   ├── app.js                # Main application logic
│   ├── auth.js               # Authentication system
│   ├── courses.js            # Course data and management
│   ├── scorecard.js          # Scorecard functionality
│   ├── analytics.js          # Stats and performance calculations
│   └── utils.js              # Helper functions
└── data/
    └── courses.json          # Golf course database
```

## 🎯 Key Capabilities

| Feature | Description |
|---------|-------------|
| **Local Data Persistence** | All data stored securely in browser's LocalStorage |
| **Offline Support** | Works entirely offline after initial load |
| **Responsive Design** | Works on desktop, tablet, and mobile devices |
| **No Backend Required** | Fully client-side application |
| **Course Analytics** | Detailed performance tracking across multiple courses |

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🐛 Known Limitations

- Data is stored locally in the browser and will be lost if browser storage is cleared
- Limited to 10 pre-configured golf courses (can be extended)
- No cloud backup or multi-device sync

## 🚧 Future Enhancements

- [ ] Cloud backend for data sync across devices
- [ ] Integration with GPS for automatic distance tracking
- [ ] Extended course library with thousands of courses
- [ ] Social features and leaderboards
- [ ] Export statistics to PDF/CSV
- [ ] Mobile app version

## 📄 License

This project is open source and available under the MIT License.

## 👤 Author

**nib93** - [GitHub Profile](https://github.com/nib93)

---

**Happy golfing! 🏌️**

For support or questions, please open an issue on the GitHub repository.
