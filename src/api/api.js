// API configuration for lmsweb frontend
// This connects to the same backend as the main LMS frontend

const API_CONFIG = {
    baseUrl: "https://lms-testenv.onrender.com/",
    // Local development backend
    localBackend: "http://localhost:7000/",
    // CORS proxy for development (remove in production)
    corsProxy: "https://cors-anywhere.herokuapp.com/",
    externalApi: {
        baseUrl: "https://rootments.in/",
        token: "RootX-production-9d17d9485eb772e79df8564004d4a4d4"
    },
    endpoints: {
        // External employee verification
        verifyEmployee: "api/verify_employee",
        
        // User authentication
        login: "api/auth/login",
        logout: "api/auth/logout",
        register: "api/usercreate/create-user",
        
        // Training modules and management
        modules: "api/modules",
        createModule: "api/modules",
        getModules: "api/modules",
        
        // Training management
        trainings: "api/trainings",
        createTraining: "api/trainings",
        getTrainingById: "api/trainings",
        getAllUserTraining: "api/get/allusertraining",
        getFullAllUserTraining: "api/get/Full/allusertraining",
        
        // User training progress - REGULAR TRAININGS
        userTraining: "api/user/getAll/training",
        userTrainingProcess: "api/user/getAll/trainingprocess",
        userTrainingProcessModule: "api/user/getAll/trainingprocess/module",
        updateTrainingProcess: "api/user/update/trainingprocess",
        
        // MANDATORY TRAININGS - based on designation
        mandatoryTrainings: "api/get/mandatory/allusertraining",
        
        // Training assignment and reassignment
        assignModuleToUser: "api/user/assign-module",
        assignAssessmentToUser: "api/user/assign-assessment",
        reassignTraining: "api/user/reassign/training",
        getTrainingDetails: "api/user/get/Training/details",
        
        // Assessments
        assessments: "api/assessments",
        createAssessment: "api/assessments",
        getAssessments: "api/assessments",
        userAssessment: "api/user/assessment/user/get/assessment",
        createUserAssessment: "api/user/post/createAssessment",
        
        // Progress calculation
        calculateProgress: "api/get/progress",
        
        // Employee data
        employeeDetail: "api/employee_detail",
        employeeRange: "api/employee_range",
        employee: "api/employee",
        
        // User management
        createUser: "api/usercreate/create-user",
        getAllUsers: "api/usercreate/getAll/users",
        getUserByEmployeeId: "api/user/detailed/info",
        getBranch: "api/usercreate/getAll/branch",
        getDesignation: "api/usercreate/getAll/designation",
        
        // Admin routes
        adminLogin: "api/admin/admin/login",
        adminVerifyToken: "api/admin/admin/verifyToken",
        getBestUsers: "api/admin/get/bestThreeUser",
        getVisibility: "api/admin/get/setting/visibility",
        
        // User login tracking
        trackLogin: "api/user-login/track-login",
        trackLogout: "api/user-login/track-logout",
        getLoginAnalytics: "api/user-login/analytics",
        getUserLoginHistory: "api/user-login/user-history",
        getActiveUsers: "api/user-login/active-users",
        getDashboardStats: "api/user-login/dashboard-stats",
        getPublicStats: "api/user-login/public-stats"
    }
};

// Helper function to make API calls to your backend
export const apiCall = async (endpoint, options = {}) => {
    // Check if local backend is available (for development)
    const isDevelopment = process.env.NODE_ENV === 'development';
    const useCorsProxy = isDevelopment && window.location.hostname === 'localhost';
    
    let url;
    
    // In development, prefer local backend but don't test connectivity
    if (isDevelopment) {
        // Try local backend first (without testing connectivity to avoid CORS)
        url = `${API_CONFIG.localBackend}${endpoint}`;
        console.log('🌐 Using local backend (development):', url);
    } else {
        // Production mode - always use production backend
        url = `${API_CONFIG.baseUrl}${endpoint}`;
        console.log('🌐 Using production backend:', url);
    }
    
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for authentication
        ...options
    };

    try {
        console.log(`🌐 Making API call to: ${url}`);
        const response = await fetch(url, defaultOptions);
        
        if (!response.ok) {
            // If local backend fails, try production backend as fallback
            if (isDevelopment && url.includes('localhost:7000')) {
                console.log('⚠️ Local backend failed, trying production backend...');
                const fallbackUrl = `${API_CONFIG.baseUrl}${endpoint}`;
                const fallbackResponse = await fetch(fallbackUrl, defaultOptions);
                
                if (!fallbackResponse.ok) {
                    throw new Error(`HTTP error! status: ${fallbackResponse.status}`);
                }
                
                console.log('✅ Production backend fallback successful');
                return await fallbackResponse.json();
            } else {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        }
        
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        
        // If we're in development and local backend failed, try production with CORS proxy
        if (isDevelopment && url.includes('localhost:7000') && useCorsProxy) {
            console.log('🔄 Trying production backend with CORS proxy...');
            try {
                const corsProxyUrl = `${API_CONFIG.corsProxy}${API_CONFIG.baseUrl}${endpoint}`;
                const corsResponse = await fetch(corsProxyUrl, defaultOptions);
                
                if (!corsResponse.ok) {
                    throw new Error(`CORS proxy failed: ${corsResponse.status}`);
                }
                
                console.log('✅ CORS proxy successful');
                return await corsResponse.json();
            } catch (corsError) {
                console.error('CORS proxy also failed:', corsError);
                throw error; // Throw original error
            }
        }
        
        throw error;
    }
};

// Helper function to make API calls to external API (rootments.in)
export const externalApiCall = async (endpoint, options = {}) => {
    const url = `${API_CONFIG.externalApi.baseUrl}${endpoint}`;
    
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_CONFIG.externalApi.token}`,
        },
        ...options
    };

    try {
        const response = await fetch(url, defaultOptions);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error('External API call failed:', error);
        throw error;
    }
};

// Specific API functions for lmsweb
export const lmswebAPI = {
    // ===== EXTERNAL EMPLOYEE VERIFICATION =====
    verifyEmployee: (employeeId, password) => externalApiCall(API_CONFIG.endpoints.verifyEmployee, {
        method: 'POST',
        body: JSON.stringify({ employeeId, password })
    }),
    
    // ===== USER AUTHENTICATION =====
    login: (credentials) => apiCall(API_CONFIG.endpoints.login, {
        method: 'POST',
        body: JSON.stringify(credentials)
    }),
    
    logout: (sessionId) => apiCall(API_CONFIG.endpoints.logout, { 
        method: 'POST',
        body: JSON.stringify({ sessionId })
    }),
    
    register: (userData) => apiCall(API_CONFIG.endpoints.register, {
        method: 'POST',
        body: JSON.stringify(userData)
    }),
    
    // ===== TRAINING MANAGEMENT =====
    // Get all trainings for admin view
    getAllTrainings: () => apiCall(API_CONFIG.endpoints.getAllUserTraining),
    
    // Get full training data with completion status
    getFullAllTrainings: () => apiCall(API_CONFIG.endpoints.getFullAllUserTraining),
    
    // Get specific training by ID
    getTrainingById: (trainingId) => apiCall(`${API_CONFIG.endpoints.getTrainingById}/${trainingId}`),
    
    // Create new training
    createTraining: (trainingData) => apiCall(API_CONFIG.endpoints.createTraining, {
        method: 'POST',
        body: JSON.stringify(trainingData)
    }),
    
    // ===== USER TRAINING PROGRESS =====
    // Get user's REGULAR assigned trainings (based on empID)
    getUserTraining: (empID) => apiCall(`${API_CONFIG.endpoints.userTraining}?empID=${empID}`),
    
    // Get user's MANDATORY trainings (based on designation/role)
    getUserMandatoryTraining: (empID) => apiCall(`${API_CONFIG.endpoints.mandatoryTrainings}?empID=${empID}`),
    
    // Get detailed training process for specific user and training
    getUserTrainingProcess: (userId, trainingId) => apiCall(
        `${API_CONFIG.endpoints.userTrainingProcess}?userId=${userId}&trainingId=${trainingId}`
    ),
    
    // Get specific module in training process
    getUserTrainingProcessModule: (userId, trainingId, moduleId) => apiCall(
        `${API_CONFIG.endpoints.userTrainingProcessModule}?userId=${userId}&trainingId=${trainingId}&moduleId=${moduleId}`
    ),
    
    // Update training progress (mark video as completed)
    updateTrainingProcess: (userId, trainingId, moduleId, videoId) => apiCall(
        `${API_CONFIG.endpoints.updateTrainingProcess}?userId=${userId}&trainingId=${trainingId}&moduleId=${moduleId}&videoId=${videoId}`,
        { method: 'PATCH' }
    ),
    
    // ===== TRAINING ASSIGNMENT =====
    // Assign module to user
    assignModuleToUser: (assignmentData) => apiCall(API_CONFIG.endpoints.assignModuleToUser, {
        method: 'POST',
        body: JSON.stringify(assignmentData)
    }),
    
    // Assign assessment to user
    assignAssessmentToUser: (assignmentData) => apiCall(API_CONFIG.endpoints.assignAssessmentToUser, {
        method: 'POST',
        body: JSON.stringify(assignmentData)
    }),
    
    // Reassign training to users
    reassignTraining: (reassignmentData) => apiCall(API_CONFIG.endpoints.reassignTraining, {
        method: 'POST',
        body: JSON.stringify(reassignmentData)
    }),
    
    // Get training details with user progress
    getTrainingDetails: (trainingId) => apiCall(`${API_CONFIG.endpoints.getTrainingDetails}/${trainingId}`),
    
    // ===== MODULE MANAGEMENT =====
    // Get all modules
    getModules: (moduleId) => moduleId 
        ? apiCall(`${API_CONFIG.endpoints.getModules}/${moduleId}`)
        : apiCall(API_CONFIG.endpoints.getModules),
    
    // Create new module
    createModule: (moduleData) => apiCall(API_CONFIG.endpoints.createModule, {
        method: 'POST',
        body: JSON.stringify(moduleData)
    }),
    
    // ===== ASSESSMENT MANAGEMENT =====
    // Get all assessments
    getAssessments: (assessmentId) => assessmentId 
        ? apiCall(`${API_CONFIG.endpoints.getAssessments}/${assessmentId}`)
        : apiCall(API_CONFIG.endpoints.getAssessments),
    
    // Create new assessment
    createAssessment: (assessmentData) => apiCall(API_CONFIG.endpoints.createAssessment, {
        method: 'POST',
        body: JSON.stringify(assessmentData)
    }),
    
    // Get user assessments
    getUserAssessments: (userId) => apiCall(
        `${API_CONFIG.endpoints.userAssessment}?userId=${userId}`
    ),
    
    // Create or assign user assessment
    createUserAssessment: (assessmentData) => apiCall(API_CONFIG.endpoints.createUserAssessment, {
        method: 'POST',
        body: JSON.stringify(assessmentData)
    }),
    
    // ===== PROGRESS CALCULATION =====
    // Calculate training progress
    calculateProgress: (userId) => apiCall(
        `${API_CONFIG.endpoints.calculateProgress}?userId=${userId}`
    ),
    
    // ===== EMPLOYEE DATA =====
    // Get employee details
    getEmployeeDetail: (empId) => apiCall(API_CONFIG.endpoints.employeeDetail, {
        method: 'POST',
        body: JSON.stringify({ empId })
    }),
    
    // Get employee range
    getEmployeeRange: (startEmpId, endEmpId) => apiCall(API_CONFIG.endpoints.employeeRange, {
        method: 'POST',
        body: JSON.stringify({ startEmpId, endEmpId })
    }),
    
    // ===== USER MANAGEMENT =====
    // Get all users
    getAllUsers: () => apiCall(API_CONFIG.endpoints.getAllUsers),
    
    // Get all branches
    getBranches: () => apiCall(API_CONFIG.endpoints.getBranch),
    
    // Get all designations
    getDesignations: () => apiCall(API_CONFIG.endpoints.getDesignation),
    
    // ===== ADMIN FUNCTIONS =====
    // Admin login
    adminLogin: (adminData) => apiCall(API_CONFIG.endpoints.adminLogin, {
        method: 'POST',
        body: JSON.stringify(adminData)
    }),
    
    // Verify admin token
    verifyAdminToken: (token) => apiCall(API_CONFIG.endpoints.adminVerifyToken, {
        method: 'POST',
        body: JSON.stringify({ token })
    }),
    
    // Get best users
    getBestUsers: () => apiCall(API_CONFIG.endpoints.getBestUsers),
    
    // Get visibility settings
    getVisibility: () => apiCall(API_CONFIG.endpoints.getVisibility),
    
    // ===== LOGIN TRACKING =====
    // Track user login
    trackLogin: (loginData) => apiCall(API_CONFIG.endpoints.trackLogin, {
        method: 'POST',
        body: JSON.stringify(loginData)
    }),
    
    // Track user logout
    trackLogout: (logoutData) => apiCall(API_CONFIG.endpoints.trackLogout, {
        method: 'POST',
        body: JSON.stringify(logoutData)
    }),
    
    // Get login analytics
    getLoginAnalytics: (period, groupBy) => apiCall(
        `${API_CONFIG.endpoints.getLoginAnalytics}?period=${period}&groupBy=${groupBy}`
    ),
    
    // Get user login history
    getUserLoginHistory: (userId) => apiCall(
        `${API_CONFIG.endpoints.getUserLoginHistory}?userId=${userId}`
    ),
    
    // Get active users
    getActiveUsers: () => apiCall(API_CONFIG.endpoints.getActiveUsers),
    
    // Get dashboard stats
    getDashboardStats: () => apiCall(API_CONFIG.endpoints.getDashboardStats),
    
    // Get public stats
    getPublicStats: () => apiCall(API_CONFIG.endpoints.getPublicStats),
    
    // ===== TRAINING PROCESS DETAILS =====
    // Get detailed training process with modules and videos
    getTrainingProcess: (userId, trainingId) => apiCall(
        `${API_CONFIG.endpoints.userTrainingProcess}?userId=${userId}&trainingId=${trainingId}`
    ),
    
    // ===== USER MANAGEMENT =====
    // Get user by employee ID
    getUserByEmployeeId: (empId) => apiCall(
        `${API_CONFIG.endpoints.getUserByEmployeeId}/${empId}`
    )
};

export default API_CONFIG;
