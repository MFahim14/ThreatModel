# CloudGuard Threat Intelligence Platform

A professional-grade cloud threat intelligence platform that transforms complex threat models into actionable insights with advanced analytics and visualizations.

## 🚀 Features

### Enhanced Threat Visualization
- **Interactive Charts**: Pie charts, bar charts, and horizontal bar charts for threat distribution
- **CVSS Score Analysis**: Top 10 CVSS scores with detailed breakdowns
- **Threat Severity Distribution**: Visual representation of critical, high, medium, and low threats
- **Controls Analysis**: Priority and effort distribution charts
- **Real-time Metrics**: Dynamic security scorecard with progress indicators

### Professional UI/UX
- **Modern Design**: Google/Apple/AWS-inspired professional interface
- **Responsive Layout**: Optimized for all screen sizes
- **Advanced Color Scheme**: Professional security-focused color palette
- **Smooth Animations**: Enhanced user experience with subtle animations
- **Professional Typography**: Clear hierarchy and readability

### Comprehensive Data Mapping
- **AWS S3 Integration**: Complete threat model data from TrustOnCloud
- **Azure Storage Support**: Full Azure Storage threat analysis
- **Local Data Source**: Maps directly from local JSON files
- **Extensible Architecture**: Easy to add new cloud services

### Advanced Threat Analysis
- **MITRE ATT&CK Mapping**: Direct links to attack techniques
- **CVSS Vector Analysis**: Detailed Common Vulnerability Scoring System data
- **Feature Class Mapping**: Threat relationships to service features
- **Control Objectives**: Security goals and compliance mapping
- **Impact Assessment**: Priority and effort-based control recommendations

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **UI Framework**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts for professional data visualization
- **Icons**: Lucide React for consistent iconography
- **Build Tool**: Vite for fast development and building
- **Styling**: CSS-in-JS with Tailwind utilities

## 📊 Data Sources

The application currently supports:

### AWS Services
- **S3 (Simple Storage Service)**: Complete threat model with 188 API actions, 159 IAM permissions, and 156 security events

### Azure Services
- **Storage**: Comprehensive threat analysis with 165 actions, 139 IAM permissions, and 164 security events

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cloud-threat-visualizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── ThreatVisualization.tsx    # Advanced charts and analytics
│   ├── EnhancedThreatDetails.tsx  # Comprehensive threat analysis
│   ├── ThreatModelDashboard.tsx   # Main dashboard interface
│   └── ui/              # shadcn/ui components
├── services/            # Data services
│   └── threatDataService.ts       # Threat model data management
├── pages/               # Page components
│   └── Index.tsx        # Enhanced landing page
└── index.css            # Professional styling and animations
```

## 🎯 Key Components

### ThreatVisualization
- Interactive pie charts for threat severity distribution
- Bar charts for CVSS scores and feature class analysis
- Controls priority and effort visualization
- Professional security scorecard metrics

### EnhancedThreatDetails
- Comprehensive threat analysis with MITRE ATT&CK mapping
- Feature class relationships and threat goals
- Security controls with priority and effort levels
- Interactive threat selection and control mapping

### ThreatModelDashboard
- Unified interface for all threat analysis features
- Professional metadata display
- Tabbed navigation for different analysis views
- Real-time security metrics and statistics

## 🎨 Design System

### Color Palette
- **Primary**: Professional blue (#1e3a8a)
- **Success**: Security green (#15803d)
- **Warning**: Alert orange (#ea580c)
- **Danger**: Critical red (#dc2626)
- **Info**: Informational blue (#0ea5e9)

### Typography
- **Headings**: Bold, professional fonts with proper hierarchy
- **Body Text**: Readable, accessible typography
- **Code**: Monospace fonts for technical data

### Components
- **Cards**: Elevated design with subtle shadows
- **Buttons**: Professional styling with hover effects
- **Charts**: Clean, professional data visualization
- **Badges**: Color-coded severity and status indicators

## 🔧 Configuration

### Adding New Cloud Services

1. **Create JSON file** with threat model data
2. **Update threatDataService.ts** to include new service
3. **Follow existing data structure** for consistency

### Customizing Colors

Edit `src/index.css` to modify the color scheme:
```css
:root {
  --primary: 217 91% 24%;        /* Primary brand color */
  --success: 120 100% 27%;       /* Success indicators */
  --warning: 45 93% 47%;         /* Warning alerts */
  --danger: 0 72% 51%;           /* Critical issues */
}
```

## 📈 Performance Features

- **Lazy Loading**: Components load on demand
- **Optimized Charts**: Efficient rendering with Recharts
- **Responsive Design**: Mobile-first approach
- **Smooth Animations**: 60fps animations with CSS transforms

## 🔒 Security Features

- **Local Data**: No external API calls for sensitive data
- **Input Validation**: TypeScript interfaces for data integrity
- **Secure Rendering**: Safe HTML rendering with DOMPurify
- **Access Control**: Role-based access patterns

## 🚀 Future Enhancements

- **Additional Cloud Providers**: GCP, Oracle Cloud, IBM Cloud
- **Real-time Updates**: Live threat intelligence feeds
- **Team Collaboration**: Shared dashboards and reports
- **API Integration**: RESTful API for external integrations
- **Advanced Analytics**: Machine learning threat prediction
- **Compliance Reporting**: SOC2, ISO27001, PCI DSS reports

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **TrustOnCloud**: For providing comprehensive threat model data
- **shadcn/ui**: For the excellent component library
- **Recharts**: For professional chart components
- **Tailwind CSS**: For the utility-first CSS framework

## 📞 Support

For questions or support, please open an issue in the repository or contact the development team.

---

**Built with ❤️ for the security community**
