# Mobile App with Instagram Integration

A React Native mobile application featuring a clean, auto-scrolling Instagram feed carousel that displays exactly 5 recent posts without any backend error messages visible to users.

## ✨ Features

- **Clean Instagram Feed**: Displays exactly 5 recent Instagram posts in a beautiful carousel
- **Auto-Scrolling**: Posts automatically cycle every 4 seconds without user interaction
- **Error-Free UI**: All backend errors and connection issues are hidden from users
- **Responsive Design**: Posts are properly displayed without cropping or overflow
- **Fallback Data**: Always shows content even when Instagram API is unavailable
- **Background Error Handling**: Network issues are handled silently with automatic fallbacks

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- React Native development environment
- Android Studio (for Android) or Xcode (for iOS)

### 1. Install Dependencies
```bash
# Install main app dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Start Backend Server
```bash
# Option 1: Use the batch file (Windows)
start-backend.bat

# Option 2: Use PowerShell script (Windows)
.\start-backend.ps1

# Option 3: Manual start
cd backend
npm start
```

### 3. Start React Native App
```bash
# In a new terminal, start the Metro bundler
npm start

# In another terminal, run on Android
npm run android

# Or run on iOS
npm run ios
```

## 🔧 Backend Configuration

### Environment Variables
Create a `.env` file in the `backend` directory:

```env
# Instagram Graph API Configuration
INSTAGRAM_USER_ID=your_instagram_user_id
INSTAGRAM_ACCESS_TOKEN=your_long_lived_access_token
PORT=3000
NODE_ENV=development
```

### Instagram API Setup
1. **Convert Instagram Account**: Ensure your Instagram account is Business or Creator type
2. **Link to Facebook Page**: Connect Instagram to a Facebook Page
3. **Generate Access Token**: Create a long-lived access token in Meta Developers Console
4. **Update .env File**: Replace placeholder values with real credentials

## 📱 Frontend Features

### Instagram Carousel
- **Auto-scrolling**: Posts change automatically every 4 seconds
- **User Interaction**: Auto-scroll pauses for 10 seconds when user swipes
- **Responsive Layout**: Posts fit perfectly without cropping
- **Error Handling**: All errors are hidden from users
- **Fallback Content**: Always displays 5 posts even during network issues

### UI Components
- **Welcome Card**: Clean, minimal welcome message
- **Instagram Feed**: Prominent carousel with 5 posts
- **Stats Cards**: Simple statistics display
- **Hidden Backend Info**: All technical details are concealed from users

## 🛠️ Technical Implementation

### Backend Architecture
- **Express.js Server**: RESTful API proxy for Instagram Graph API
- **CORS Support**: Configured for multiple development environments
- **Error Handling**: Comprehensive error handling with fallback data
- **Post Count Management**: Ensures exactly 5 posts are always returned
- **Mock Data**: Rich fallback content when API is unavailable

### Frontend Architecture
- **React Native**: Modern, performant mobile app framework
- **Functional Components**: Clean, maintainable code using React Hooks
- **Auto-scroll Logic**: Intelligent carousel with user interaction detection
- **Error Concealment**: All technical errors are logged but not displayed
- **Responsive Design**: Flexbox-based layout that adapts to screen sizes

### Key Components
- `HomeScreen`: Main dashboard with Instagram feed
- `InstagramCarousel`: Auto-scrolling carousel component
- `instagramService`: API service with fallback handling
- `server.js`: Backend proxy server

## 🔍 Troubleshooting

### Backend Issues
```bash
# Check if server is running
curl http://localhost:3000/api/health

# Check Instagram posts endpoint
curl http://localhost:3000/api/instagram/posts

# View server logs
cd backend
npm start
```

### Common Problems

#### 1. Backend Won't Start
- **Port 3000 in use**: Kill existing processes or change port
- **Missing dependencies**: Run `npm install` in backend directory
- **Environment variables**: Ensure `.env` file exists

#### 2. Network Errors in App
- **Backend not running**: Start backend server first
- **Wrong IP address**: Use `10.0.2.2:3000` for Android emulator
- **CORS issues**: Backend includes comprehensive CORS configuration

#### 3. Instagram Feed Issues
- **No posts showing**: Check backend logs for API errors
- **Wrong post count**: Backend ensures exactly 5 posts
- **Auto-scroll not working**: Check carousel component logs

### Debug Commands
```bash
# Kill all Node processes (Windows)
taskkill /F /IM node.exe

# Check port usage
netstat -ano | findstr :3000

# Start fresh backend
cd backend
npm start
```

## 📊 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
npm test
```

### Manual Testing
1. Start backend server
2. Launch React Native app
3. Verify Instagram feed displays 5 posts
4. Confirm auto-scrolling works
5. Test user interaction (swiping)
6. Verify no error messages are visible

## 🚀 Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use real Instagram API credentials
3. Deploy to cloud platform (Heroku, AWS, etc.)
4. Update frontend API base URL

### Frontend
1. Build production APK/IPA
2. Update API endpoints for production
3. Test with real Instagram data
4. Deploy to app stores

## 📝 Development Notes

### Code Quality
- **TypeScript**: Full type safety throughout the application
- **ESLint**: Code quality and consistency
- **Prettier**: Code formatting
- **Jest**: Comprehensive testing framework

### Performance
- **Image Optimization**: Proper resizeMode and caching
- **Lazy Loading**: Efficient carousel rendering
- **Memory Management**: Proper cleanup of intervals and listeners
- **Network Optimization**: Retry logic with exponential backoff

### Security
- **API Proxy**: Instagram credentials never exposed to frontend
- **CORS Protection**: Proper origin validation
- **Error Sanitization**: No sensitive information in error messages
- **Environment Variables**: Secure credential management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section
2. Review backend logs
3. Check frontend console logs
4. Verify Instagram API configuration
5. Ensure backend server is running

---

**Note**: This application is designed to provide a seamless Instagram feed experience while completely hiding all technical backend details from end users. The focus is on user experience and content display rather than technical debugging information.
