# LMS Web - Training Portal

A modern, user-friendly training portal that displays training modules assigned to users. This frontend application connects to the same backend as the main LMS system, providing a dedicated interface for end-users to access their training content.

## 🚀 Features

- **Training Dashboard**: View all assigned training programs with detailed progress
- **Progress Tracking**: Monitor completion status and progress at training, module, and video levels
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Shared Backend**: Connects to the same backend as the main LMS system
- **Modern UI**: Beautiful, intuitive interface with smooth animations
- **Authentication System**: Secure login with JWT token support

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Main LMS      │    │   LMS Web       │    │   Shared        │
│   Frontend      │    │   Frontend      │    │   Backend       │
│                 │    │                 │    │                 │
│ - Admin Panel   │    │ - Training      │    │ - API Endpoints │
│ - User Mgmt     │    │   Dashboard     │    │ - Database      │
│ - Content Mgmt  │    │ - Progress      │    │ - Auth          │
└─────────────────┘    │   Tracking      │    └─────────────────┘
                       └─────────────────┘
```

## 🔧 Setup & Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation Steps

1. **Navigate to the lmsweb directory:**
   ```bash
   cd lmsweb
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5174` (or the port shown in your terminal)

## 🌐 Backend Connection

This application connects to the shared backend at:
- **Production**: `https://lms-testenv.onrender.com/`
- **Development**: Configure in `src/api/api.js`

### 🔑 API Endpoints Used

#### **Authentication**
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

#### **Training Management**
- `GET /api/get/allusertraining` - Get all trainings (admin view)
- `GET /api/get/Full/allusertraining` - Get full training data with completion
- `GET /api/trainings/:id` - Get specific training by ID
- `POST /api/trainings` - Create new training

#### **User Training Progress**
- `GET /api/user/getAll/training?empID={empID}` - Get user's assigned trainings
- `GET /api/user/getAll/trainingprocess` - Get detailed training process
- `GET /api/user/getAll/trainingprocess/module` - Get specific module details
- `PATCH /api/user/update/trainingprocess` - Update training progress

#### **Training Assignment**
- `POST /api/user/assign-module` - Assign module to user
- `POST /api/user/assign-assessment` - Assign assessment to user
- `POST /api/user/reassign/training` - Reassign training to users
- `GET /api/user/get/Training/details/:id` - Get training details with progress

#### **Module Management**
- `GET /api/modules` - Get all modules
- `POST /api/modules` - Create new module

#### **Assessment Management**
- `GET /api/assessments` - Get all assessments
- `POST /api/assessments` - Create new assessment
- `GET /api/user/assessment/user/get/assessment` - Get user assessments

#### **Progress & Analytics**
- `GET /api/get/progress` - Calculate training progress
- `GET /api/user-login/analytics` - Get login analytics
- `GET /api/user-login/dashboard-stats` - Get dashboard statistics

#### **Employee & User Management**
- `POST /api/employee_detail` - Get employee details
- `POST /api/employee_range` - Get employee range data
- `GET /api/usercreate/getAll/users` - Get all users
- `GET /api/usercreate/getAll/branch` - Get all branches
- `GET /api/usercreate/getAll/designation` - Get all designations

## 📱 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎨 Customization

### Styling
- Main styles: `src/components/TrainingDashboard.css`
- Login styles: `src/components/Login.css`
- Global styles: `src/App.css`
- Uses CSS Grid and Flexbox for responsive layouts

### Components
- Main component: `src/components/TrainingDashboard.jsx`
- Login component: `src/components/Login.jsx`
- API configuration: `src/api/api.js`

## 🔐 Authentication

The application is designed to work with the existing authentication system:
- Uses JWT tokens for session management
- Integrates with existing user roles and permissions
- Supports both admin-assigned and self-enrolled training
- Demo credentials: `demo` / `demo123`

## 📊 Training Structure

### **Training Programs**
- **Regular Trainings**: Assigned by branch/role criteria
- **Mandatory Trainings**: Assigned by designation criteria

### **Module Structure**
```
Training
├── Module 1: Introduction
│   ├── Video 1: Overview
│   ├── Video 2: Basics
│   └── Video 3: Examples
├── Module 2: Advanced Topics
│   ├── Video 4: Deep Dive
│   └── Video 5: Best Practices
└── Module 3: Assessment
    └── Quiz/Test
```

### **Progress Tracking**
- **Training Level**: Overall completion percentage
- **Module Level**: Module completion status
- **Video Level**: Individual video completion
- **Sequential Unlocking**: Videos unlock as previous ones complete

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy!

### Other Platforms
- Build the project: `npm run build`
- Deploy the `dist` folder to your hosting platform

## 🔗 Integration with Main LMS

This application is designed to work alongside your main LMS system:

1. **Same Backend**: Both frontends share the same API endpoints
2. **User Management**: Users can access both systems with the same credentials
3. **Data Consistency**: Training assignments and progress are synchronized
4. **Admin Control**: Admins can manage training from the main LMS and users access it here

## 🧪 Testing the Application

### Demo Mode
The application includes demo data to showcase functionality:
- **Login**: Use `demo` / `demo123`
- **Sample Training**: Fire Safety Training, Customer Service, Product Knowledge
- **Progress Tracking**: Various completion percentages and statuses

### Real API Integration
To connect to your actual backend:
1. Update the `baseUrl` in `src/api/api.js`
2. Replace demo data calls with actual API calls
3. Test authentication with real user credentials

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the backend CORS configuration includes your domain
2. **API Connection**: Verify the backend URL in `src/api/api.js`
3. **Port Conflicts**: Change the port in `vite.config.js` if needed

### Development Tips

- Use browser dev tools to monitor API calls
- Check the console for error messages
- Verify backend connectivity before testing features
- Test with demo credentials first

## 📈 Future Enhancements

- [ ] Real-time progress updates
- [ ] Offline training support
- [ ] Mobile app version
- [ ] Advanced analytics dashboard
- [ ] Integration with external training platforms
- [ ] Video player with progress tracking
- [ ] Assessment completion tracking
- [ ] Certificate generation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is part of the LMS system and follows the same licensing terms.

---

**Note**: This is a training portal frontend that connects to your existing LMS backend. The application is configured to use the exact API endpoints from your current backend system. Make sure the backend is running and accessible before testing the application.

### **Quick Start for Developers**

1. **Clone and setup**: `cd lmsweb && npm install`
2. **Start dev server**: `npm run dev`
3. **Login with demo**: `demo` / `demo123`
4. **Explore dashboard**: View training programs and progress
5. **Check API calls**: Monitor network requests in browser dev tools
