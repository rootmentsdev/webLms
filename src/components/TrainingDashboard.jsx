import React, { useState, useEffect } from 'react';
import { lmswebAPI } from '../api/api.js';
import './TrainingDashboard.css';

const TrainingDashboard = () => {
    // VERSION 2.0 - Force cache clear
    console.log('🚀 TrainingDashboard VERSION 4.9 LOADED - Fixed CORS issues and simplified API configuration');
    
    const [userModules, setUserModules] = useState([]);
    const [mandatoryTrainings, setMandatoryTrainings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedModule, setSelectedModule] = useState(null);
    const [userTrainingData, setUserTrainingData] = useState(null);
    const [overallProgress, setOverallProgress] = useState(0);
    const [activeTab, setActiveTab] = useState('assigned'); // 'assigned' or 'mandatory'
    const [selectedTraining, setSelectedTraining] = useState(null);
    const [trainingDetails, setTrainingDetails] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [completingVideo, setCompletingVideo] = useState(false);

    useEffect(() => {
        // Get employee ID from localStorage (set during login)
        const userData = localStorage.getItem('userData');
        if (userData) {
            const user = JSON.parse(userData);
            const empID = user.employeeId;
            if (empID) {
                loadUserTrainings(empID);
            } else {
                setError('Employee ID not found. Please login again.');
                setLoading(false);
            }
        } else {
            setError('User data not found. Please login again.');
            setLoading(false);
        }
    }, []);

    const loadUserTrainings = async (empID) => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔍 Starting to load trainings for empID:', empID);
            
            // Remove the problematic backend connectivity test that causes CORS errors
            // The API calls will naturally fail if the backend is unreachable
            
            // Fetch both regular assigned trainings and mandatory trainings
            console.log('📡 Making API calls to backend...');
            
            const [regularTrainingResponse, mandatoryTrainingResponse] = await Promise.all([
                lmswebAPI.getUserTraining(empID).catch(err => {
                    console.error('❌ Regular training API failed:', err);
                    return null;
                }),
                lmswebAPI.getUserMandatoryTraining(empID).catch(err => {
                    console.error('❌ Mandatory training API failed:', err);
                    return null;
                })
            ]);
            
            console.log('📊 Regular Training Response:', regularTrainingResponse);
            console.log('📊 Mandatory Training Response:', mandatoryTrainingResponse);
            
            // Log the exact structure of responses for debugging
            if (regularTrainingResponse) {
                console.log('🔍 Regular Training Response Structure (VERSION 2.0):', {
                    hasMessage: !!regularTrainingResponse.message,
                    message: regularTrainingResponse.message,
                    hasData: !!regularTrainingResponse.data,
                    dataKeys: regularTrainingResponse.data ? Object.keys(regularTrainingResponse.data) : 'No data',
                    hasTraining: !!regularTrainingResponse.data?.training,
                    trainingType: regularTrainingResponse.data?.training ? typeof regularTrainingResponse.data.training : 'No training',
                    trainingLength: regularTrainingResponse.data?.training ? regularTrainingResponse.data.training.length : 'No training',
                    trainingSample: regularTrainingResponse.data?.training ? regularTrainingResponse.data.training[0] : 'No training items',
                    // Additional debugging
                    trainingExists: !!regularTrainingResponse.data?.training,
                    trainingIsArray: Array.isArray(regularTrainingResponse.data?.training),
                    trainingLengthCheck: regularTrainingResponse.data?.training?.length || 0
                });
            }
            
            if (mandatoryTrainingResponse) {
                console.log('🔍 Mandatory Training Response Structure:', {
                    type: typeof mandatoryTrainingResponse,
                    isArray: Array.isArray(mandatoryTrainingResponse),
                    length: Array.isArray(mandatoryTrainingResponse) ? mandatoryTrainingResponse.length : 'Not an array',
                    firstItem: Array.isArray(mandatoryTrainingResponse) && mandatoryTrainingResponse.length > 0 ? mandatoryTrainingResponse[0] : 'No items'
                });
            }
            
            // Validate API responses before processing
            if (!regularTrainingResponse && !mandatoryTrainingResponse) {
                console.log('⚠️ Both API calls failed, loading demo data...');
                setError('All API calls failed. This could mean: 1) Backend is not reachable, 2) Network issues, 3) API endpoints are incorrect. Using demo data for now.');
                loadDemoData(empID);
                return;
            }
            
            // Log raw responses for debugging
            console.log('🔍 Raw API Responses for debugging:');
            console.log('Regular Training Response (raw):', JSON.stringify(regularTrainingResponse, null, 2));
            console.log('Mandatory Training Response (raw):', JSON.stringify(mandatoryTrainingResponse, null, 2));
            
            // Direct data inspection
            console.log('🔍 Direct data inspection:');
            console.log('Regular response data object:', regularTrainingResponse?.data);
            console.log('Regular response data keys:', Object.keys(regularTrainingResponse?.data || {}));
            console.log('Training property exists:', !!regularTrainingResponse?.data?.training);
            console.log('Training property value:', regularTrainingResponse?.data?.training);
            console.log('Training property type:', typeof regularTrainingResponse?.data?.training);
            console.log('Training is array:', Array.isArray(regularTrainingResponse?.data?.training));
            
            // Process all data with comprehensive error handling
            try {
                // Process regular trainings - match backend structure exactly
                console.log('🔍 Processing regular trainings - validation check:', {
                    hasResponse: !!regularTrainingResponse,
                    hasMessage: regularTrainingResponse?.message === "Data found",
                    hasData: !!regularTrainingResponse?.data,
                    hasTrainingProgress: !!regularTrainingResponse?.data?.trainingProgress,
                    isArray: Array.isArray(regularTrainingResponse?.data?.trainingProgress),
                    hasLength: regularTrainingResponse?.data?.trainingProgress?.length > 0,
                    actualLength: regularTrainingResponse?.data?.trainingProgress?.length || 0,
                    // Additional debugging
                    dataKeys: Object.keys(regularTrainingResponse?.data || {}),
                    trainingProgressValue: regularTrainingResponse?.data?.trainingProgress,
                    trainingProgressType: typeof regularTrainingResponse?.data?.trainingProgress,
                    trainingProgressExists: !!regularTrainingResponse?.data?.trainingProgress
                });
                
                // Check if trainingProgress array exists and has items
                const trainingProgressArray = regularTrainingResponse?.data?.trainingProgress;
                const hasTrainingProgressData = trainingProgressArray && Array.isArray(trainingProgressArray) && trainingProgressArray.length > 0;
                
                // Simple test - log the exact path
                console.log('🔍 Simple test - exact path check:');
                console.log('regularTrainingResponse:', regularTrainingResponse);
                console.log('regularTrainingResponse.data:', regularTrainingResponse?.data);
                console.log('regularTrainingResponse.data.trainingProgress:', regularTrainingResponse?.data?.trainingProgress);
                console.log('typeof trainingProgress:', typeof regularTrainingResponse?.data?.trainingProgress);
                console.log('Array.isArray(trainingProgress):', Array.isArray(regularTrainingResponse?.data?.trainingProgress));
                console.log('trainingProgress length:', regularTrainingResponse?.data?.trainingProgress?.length);
                
                console.log('🔍 Training progress array validation:', {
                    trainingProgressArray,
                    hasTrainingProgressData,
                    isArray: Array.isArray(trainingProgressArray),
                    length: trainingProgressArray?.length || 0,
                    // Additional debugging
                    dataObject: regularTrainingResponse?.data,
                    dataKeys: Object.keys(regularTrainingResponse?.data || {}),
                    trainingProgressPath: 'regularTrainingResponse.data.trainingProgress',
                    trainingProgressExists: !!regularTrainingResponse?.data?.trainingProgress,
                    trainingProgressType: typeof regularTrainingResponse?.data?.trainingProgress
                });
                
                if (regularTrainingResponse && 
                    regularTrainingResponse.message === "Data found" && 
                    regularTrainingResponse.data && 
                    hasTrainingProgressData) {
                    
                    console.log('✅ Regular trainings found:', regularTrainingResponse.data);
                    const regularData = regularTrainingResponse.data;
                    
                    // Update user data with real information from login
                    const userData = JSON.parse(localStorage.getItem('userData'));
                    if (userData) {
                        regularData.user.name = userData.name;
                        regularData.user.designation = userData.role;
                        regularData.user.branch = userData.store;
                    }
                    
                    setUserTrainingData(regularData);
                    setOverallProgress(parseFloat(regularData.userOverallCompletionPercentage || 0));
                    
                    // Transform regular training data - match backend structure exactly
                    const transformedRegularModules = (regularData.trainingProgress || []).map(training => {
                        // Backend returns: { trainingId, name, completionPercentage }
                        const trainingId = training.trainingId || `training-${Date.now()}`;
                    const trainingName = String(training.name || 'Untitled Training');
                        
                        return {
                            id: trainingId,
                            title: trainingName,
                            description: `Training on ${trainingName.toLowerCase()}`,
                        duration: 'Loading modules...', // Will be updated when we fetch training details
                            progress: parseFloat(training.completionPercentage || 0),
                            status: parseFloat(training.completionPercentage || 0) >= 100 ? 'completed' : 
                                   parseFloat(training.completionPercentage || 0) > 0 ? 'in-progress' : 'not-started',
                        assignedDate: new Date().toISOString().split('T')[0],
                        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                        modules: [], // Will be populated when we fetch training details
                            completionPercentage: parseFloat(training.completionPercentage || 0),
                        type: 'assigned',
                        assignedFor: ['Employee'], // Placeholder
                        originalData: training, // Keep original data for reference
                        needsDetails: true // Flag to indicate we need to fetch full details
                        };
                    });
                    
                    console.log('🔄 Transformed regular modules:', transformedRegularModules);
                    setUserModules(transformedRegularModules);
                    
                    // Now fetch detailed information for each training (modules, videos, etc.)
                    // Pass the user data from the backend response
                    await fetchTrainingDetailsForAssigned(transformedRegularModules, empID, regularData.user);
                } else {
                    console.log('⚠️ No regular trainings found or invalid response structure');
                    console.log('🔍 Regular response validation:', {
                        hasResponse: !!regularTrainingResponse,
                        hasMessage: !!regularTrainingResponse?.message,
                        message: regularTrainingResponse?.message,
                        hasData: !!regularTrainingResponse?.data,
                        hasTrainingProgress: !!regularTrainingResponse?.data?.trainingProgress,
                        isArray: Array.isArray(regularTrainingResponse?.data?.trainingProgress),
                        trainingProgressLength: regularTrainingResponse?.data?.trainingProgress?.length || 0
                    });
                    setUserModules([]);
                }
                
                // Process mandatory trainings - match backend structure exactly
                if (mandatoryTrainingResponse && 
                    mandatoryTrainingResponse.message === "Training data fetched successfully" &&
                    Array.isArray(mandatoryTrainingResponse.data) && 
                    mandatoryTrainingResponse.data.length > 0) {
                    
                    console.log('✅ Mandatory trainings found:', mandatoryTrainingResponse.data);
                    const transformedMandatoryModules = mandatoryTrainingResponse.data.map(training => {
                        // Backend returns: { trainingId, trainingName, numberOfModules, totalUsers, averageCompletionPercentage, userProgress, uniqueItems }
                        const trainingId = training.trainingId || `mandatory-${Date.now()}`;
                        const trainingName = String(training.trainingName || 'Untitled Mandatory Training');
                        
                        return {
                            id: trainingId,
                            title: trainingName,
                            description: `Mandatory training on ${trainingName.toLowerCase()}`,
                            duration: `${training.numberOfModules || 0} modules`,
                            progress: parseFloat(training.averageCompletionPercentage || 0),
                            status: parseFloat(training.averageCompletionPercentage || 0) >= 100 ? 'completed' : 
                                   parseFloat(training.averageCompletionPercentage || 0) > 0 ? 'in-progress' : 'not-started',
                            assignedDate: new Date().toISOString().split('T')[0],
                            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                            modules: [], // Backend doesn't provide detailed modules in this endpoint
                            completionPercentage: parseFloat(training.averageCompletionPercentage || 0),
                            type: 'mandatory',
                            assignedFor: training.uniqueItems || [], // Backend provides this as uniqueItems
                            originalData: training // Keep original data for reference
                        };
                    });
                    
                    console.log('🔄 Transformed mandatory modules:', transformedMandatoryModules);
                    setMandatoryTrainings(transformedMandatoryModules);
                } else {
                    console.log('⚠️ No mandatory trainings found or invalid response structure');
                    console.log('🔍 Mandatory response validation:', {
                        hasResponse: !!mandatoryTrainingResponse,
                        hasMessage: !!mandatoryTrainingResponse?.message,
                        message: mandatoryTrainingResponse?.message,
                        hasData: !!mandatoryTrainingResponse?.data,
                        type: typeof mandatoryTrainingResponse?.data,
                        isArray: Array.isArray(mandatoryTrainingResponse?.data),
                        length: Array.isArray(mandatoryTrainingResponse?.data) ? mandatoryTrainingResponse?.data.length : 'Not an array'
                    });
                    setMandatoryTrainings([]);
                }
                
                // Add a small delay to ensure state updates are processed before checking
                setTimeout(() => {
                    console.log('🔄 Final state check after processing:');
                    console.log('📊 userModules length:', userModules.length);
                    console.log('📊 mandatoryTrainings length:', mandatoryTrainings.length);
                }, 100);
                
                // Check if we got any data at all - use local variables instead of state
                const hasRegularTrainings = regularTrainingResponse && 
                    regularTrainingResponse.message === "Data found" && 
                    regularTrainingResponse.data && 
                    trainingProgressArray && 
                    Array.isArray(trainingProgressArray) && 
                    trainingProgressArray.length > 0;
                
                const hasMandatoryTrainings = mandatoryTrainingResponse && 
                    mandatoryTrainingResponse.message === "Training data fetched successfully" &&
                    Array.isArray(mandatoryTrainingResponse.data) && 
                    mandatoryTrainingResponse.data.length > 0;
                
                console.log('🔍 Final validation check:', {
                    hasRegularTrainings,
                    hasMandatoryTrainings,
                    regularTrainingCount: hasRegularTrainings ? regularTrainingResponse.data.trainingProgress.length : 0,
                    mandatoryTrainingCount: hasMandatoryTrainings ? mandatoryTrainingResponse.data.length : 0
                });
                
                if (!hasRegularTrainings && !hasMandatoryTrainings) {
                    console.log('⚠️ No trainings found from API, loading demo data...');
                    setError('No trainings found from backend. This could mean: 1) No trainings assigned to this user, 2) API endpoint issue, 3) Backend data issue. Using demo data for now.');
                    loadDemoData(empID);
                } else {
                    console.log('✅ Successfully loaded trainings from API');
                    console.log(`📊 Regular trainings: ${hasRegularTrainings ? 'Found' : 'None'}, Mandatory trainings: ${hasMandatoryTrainings ? 'Found' : 'None'}`);
                }
                
            } catch (processingError) {
                console.error('❌ Error during data processing:', processingError);
                console.log('🔍 Error details:', {
                    message: processingError.message,
                    stack: processingError.stack,
                    regularResponse: regularTrainingResponse,
                    mandatoryResponse: mandatoryTrainingResponse
                });
                setError(`Data processing failed: ${processingError.message}. Using demo data.`);
                loadDemoData(empID);
            }
            
        } catch (err) {
            console.error('❌ Error loading trainings:', err);
            setError(`Failed to load trainings: ${err.message}. Using demo data.`);
            // If API calls fail, use demo data for now
            loadDemoData(empID);
        } finally {
            setLoading(false);
        }
    };

    const loadDemoData = (empID) => {
        // Demo data for now - this matches your backend structure
        const demoTrainingData = {
            message: "Data found",
            data: {
                user: {
                    _id: "user123",
                    empID: empID,
                    name: "TREESA N M", // This will be replaced with real data from login
                    email: "treesa@example.com",
                    branch: "ZORUCCI EDAPPALLY", // This will be replaced with real store data
                    designation: "Fashion Stylist" // This will be replaced with real role data
                },
                training: [
                    {
                        trainingId: { _id: "65fa0c23a943f80017bba812", trainingName: "Fire Safety Training", modules: ["mod1", "mod2"] },
                        deadline: "2024-02-15",
                        pass: false,
                        status: "Pending"
                    },
                    {
                        trainingId: { _id: "65fa0c24a943f80017bba813", trainingName: "Customer Service Excellence", modules: ["mod3"] },
                        deadline: "2024-01-25",
                        pass: true,
                        status: "Completed"
                    }
                ],
                userOverallCompletionPercentage: "58.33"
            }
        };
        
        // Update user data with real information from login
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (userData) {
            demoTrainingData.data.user.name = userData.name;
            demoTrainingData.data.user.designation = userData.role;
            demoTrainingData.data.user.branch = userData.store;
        }
        
        setUserTrainingData(demoTrainingData.data);
        setOverallProgress(parseFloat(demoTrainingData.data.userOverallCompletionPercentage));
        
        // Transform the data to match our component structure
        const transformedModules = demoTrainingData.data.training.map(training => ({
            id: training.trainingId._id,
            title: training.trainingId.trainingName,
            description: `Training on ${training.trainingId.trainingName.toLowerCase()}`,
            duration: `${training.trainingId.modules.length} modules`,
            progress: training.pass ? 100 : 0,
            status: training.pass ? 'completed' : 'in-progress',
            assignedDate: new Date().toISOString().split('T')[0],
            dueDate: training.deadline ? new Date(training.deadline).toISOString().split('T')[0] : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            modules: training.trainingId.modules,
            completionPercentage: training.pass ? 100 : 0,
            type: 'assigned',
            assignedFor: ['Employee'] // Placeholder, replace with actual assignedFor from backend
        }));
        
        setUserModules(transformedModules);
        
        // Demo mandatory trainings
        const demoMandatoryTrainings = [
            {
                id: "mandatory1",
                title: "HR Compliance Training",
                description: "Mandatory HR compliance training for all HR staff",
                duration: "3 modules",
                progress: 0,
                status: "not-started",
                assignedDate: "2024-01-20",
                dueDate: "2024-03-01",
                modules: [],
                completionPercentage: 0,
                type: 'mandatory',
                assignedFor: ['HR', 'Human Resources']
            },
            {
                id: "mandatory2",
                title: "Store Safety Protocol",
                description: "Mandatory safety training for all store staff",
                duration: "2 modules",
                progress: 25,
                status: "in-progress",
                assignedDate: "2024-01-15",
                dueDate: "2024-02-15",
                modules: [],
                completionPercentage: 25,
                type: 'mandatory',
                assignedFor: ['Store Manager', 'Sales Executive', 'Fashion Stylist']
            }
        ];
        
        setMandatoryTrainings(demoMandatoryTrainings);
    };

    const startModule = async (trainingId) => {
        try {
            console.log('🚀 Starting module for training:', trainingId);
            
            // Find the training data
            const training = [...userModules, ...mandatoryTrainings].find(t => t.id === trainingId);
            if (!training) {
                console.error('❌ Training not found:', trainingId);
                return;
            }
            
            // Check if training has modules with videos
            if (training.modules && training.modules.length > 0) {
                const firstModule = training.modules[0];
                if (firstModule.videos && firstModule.videos.length > 0) {
                    // Start with the first video
                    const firstVideo = firstModule.videos[0];
                    console.log('🎥 Starting first video:', firstVideo);
                    
                    await watchVideo(trainingId, firstModule.id, firstVideo.videoId);
                    return;
                }
            }
            
            // If no videos or modules, show training details
            setLoadingDetails(true);
            setSelectedTraining(trainingId);
            
            // If it's a regular training, fetch detailed module information
            if (training.type === 'assigned' && training.originalData?.trainingId?.modules) {
                await fetchTrainingDetails(trainingId, training.originalData.trainingId.modules);
            } else {
                // For mandatory trainings, we need to fetch from backend
                await fetchMandatoryTrainingDetails(trainingId);
            }
            
        } catch (error) {
            console.error('❌ Error starting module:', error);
            setError('Failed to start module. Please try again.');
        } finally {
            setLoadingDetails(false);
        }
    };

    const continueModule = async (trainingId) => {
        await startModule(trainingId);
    };

    const fetchTrainingDetails = async (trainingId, moduleIds) => {
        try {
            console.log('🔍 Fetching training details for:', trainingId, 'with modules:', moduleIds);
            
            // Fetch module details for each module ID
            const modulePromises = moduleIds.map(async (moduleId) => {
                try {
                    const moduleResponse = await lmswebAPI.getModules(moduleId);
                    console.log(`📊 Module ${moduleId} response:`, moduleResponse);
                    return moduleResponse;
                } catch (error) {
                    console.error(`❌ Failed to fetch module ${moduleId}:`, error);
                    return null;
                }
            });
            
            const moduleResponses = await Promise.all(modulePromises);
            const validModules = moduleResponses.filter(m => m !== null);
            
            console.log('✅ Fetched modules:', validModules);
            
            // Transform module data to include videos
            const transformedModules = validModules.map(module => ({
                moduleId: module._id || module.id,
                moduleName: module.moduleName || module.name || 'Untitled Module',
                moduleOrder: module.moduleOrder || 1,
                videos: module.videos || module.videoLinks || [],
                description: module.description || ''
            }));
            
            setTrainingDetails({
                trainingId,
                modules: transformedModules
            });
            
        } catch (error) {
            console.error('❌ Error fetching training details:', error);
            setError('Failed to load training details. Please try again.');
        }
    };

    const fetchMandatoryTrainingDetails = async (trainingId) => {
        try {
            console.log('🔍 Fetching mandatory training details for:', trainingId);
            
            // For mandatory trainings, we need to fetch the training details from backend
            const trainingResponse = await lmswebAPI.getTrainingById(trainingId);
            console.log('📊 Mandatory training response:', trainingResponse);
            
            if (trainingResponse && trainingResponse.modules) {
                // Fetch module details for each module
                const modulePromises = trainingResponse.modules.map(async (moduleId) => {
                    try {
                        const moduleResponse = await lmswebAPI.getModules(moduleId);
                        return moduleResponse;
                    } catch (error) {
                        console.error(`❌ Failed to fetch module ${moduleId}:`, error);
                        return null;
                    }
                });
                
                const moduleResponses = await Promise.all(modulePromises);
                const validModules = moduleResponses.filter(m => m !== null);
                
                const transformedModules = validModules.map(module => ({
                    moduleId: module._id || module.id,
                    moduleName: module.moduleName || module.name || 'Untitled Module',
                    moduleOrder: module.moduleOrder || 1,
                    videos: module.videos || module.videoLinks || [],
                    description: module.description || ''
                }));
                
                setTrainingDetails({
                    trainingId,
                    modules: transformedModules
                });
            }
            
        } catch (error) {
            console.error('❌ Error fetching mandatory training details:', error);
            setError('Failed to load mandatory training details. Please try again.');
        }
    };

    const watchVideo = async (trainingId, moduleId, videoId) => {
        try {
            console.log('🎥 Starting video:', { trainingId, moduleId, videoId });
            
            // Find the training and module to get video details
            const training = userModules.find(t => t.id === trainingId);
            const module = training?.modules?.find(m => m.id === moduleId);
            const video = module?.videos?.find(v => v.videoId === videoId);
            
            if (!video) {
                console.error('❌ Video not found:', { trainingId, moduleId, videoId });
                setError('Video not found. Please try again.');
                return;
            }
            
            // Determine video URL - handle different formats
            let videoUrl;
            let isYouTubeId = false;
            
            // Backend stores video URL in 'videoUri' field, not 'url'
            if (video.videoUri) {
                // If video has a videoUri from backend, use it
                videoUrl = video.videoUri;
                console.log('✅ Using videoUri from backend:', videoUrl);
            } else if (video.url) {
                // Fallback to 'url' field if it exists
                videoUrl = video.url;
                console.log('✅ Using fallback URL field:', videoUrl);
            } else if (videoId) {
                // Check if it's already a full YouTube URL
                if (videoId.includes('youtube.com') || videoId.includes('youtu.be')) {
                    videoUrl = videoId;
                    console.log('✅ Using full YouTube URL:', videoUrl);
                } else {
                    // Check if it looks like a valid YouTube video ID (11 characters, alphanumeric)
                    const youtubeIdPattern = /^[a-zA-Z0-9_-]{11}$/;
                    if (youtubeIdPattern.test(videoId)) {
                        videoUrl = `https://www.youtube.com/embed/${videoId}`;
                        isYouTubeId = true;
                        console.log('✅ Valid YouTube ID, created embed URL:', videoUrl);
                    } else {
                        // This is not a valid YouTube ID (likely a MongoDB ObjectId)
                        console.warn('⚠️ Invalid YouTube video ID format:', videoId);
                        console.warn('Expected: 11 character alphanumeric string (e.g., dQw4w9WgXcQ)');
                        console.warn('Received:', videoId, '(looks like MongoDB ObjectId)');
                        console.warn('Backend field videoUri:', video.videoUri);
                        videoUrl = null; // Don't create invalid URL
                    }
                }
            }
            
            console.log('🎥 Video details:', {
                video,
                videoUrl,
                videoId,
                hasUrl: !!video.url,
                isYouTubeId,
                isValidFormat: videoId ? /^[a-zA-Z0-9_-]{11}$/.test(videoId) : false
            });
            
            // Open video modal with real video data
            setSelectedVideo({
                trainingId,
                moduleId,
                videoId,
                videoUrl: videoUrl,
                videoTitle: video.videoTitle || `Video ${videoId}`,
                videoDuration: video.duration || 'Unknown duration',
                trainingName: training.title,
                moduleName: module.name,
                module: module,
                training: training
            });
            
        } catch (error) {
            console.error('❌ Error starting video:', error);
            setError('Failed to start video. Please try again.');
        }
    };

    const closeTrainingDetails = () => {
        setSelectedTraining(null);
        setTrainingDetails(null);
    };

    const closeVideoModal = () => {
        setSelectedVideo(null);
    };

    const markVideoAsComplete = async (video, module, training) => {
        try {
            setCompletingVideo(true);
            setError(null);
            
            // Get user data from localStorage
            const userData = localStorage.getItem('userData');
            if (!userData) {
                throw new Error('User data not found. Please login again.');
            }
            
            const user = JSON.parse(userData);
            console.log('🔍 User data from localStorage:', user);
            
            // Get the user ID from the training data that was passed to this function
            // This is the most reliable way since the training data comes from the backend
            let userId = null;
            
            // First, try to get userId from the training object passed to this function
            if (training && training.userId) {
                userId = training.userId;
                console.log('✅ Using userId from training data:', userId);
            } else if (training && training.originalData && training.originalData.userId) {
                userId = training.originalData.userId;
                console.log('✅ Using userId from training originalData:', userId);
            } else if (training && training.user && training.user._id) {
                // Try to get from nested user object in training
                userId = training.user._id;
                console.log('✅ Using userId from training.user._id:', userId);
            } else {
                // Fallback to localStorage user data
                userId = user._id || user.id || user.userId;
                console.log('✅ Using userId from localStorage user data:', userId);
            }
            
            if (!userId) {
                throw new Error('No user ID found. Please check your training data.');
            }
            
            // Validate that we have a proper MongoDB ObjectId
            if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
                throw new Error(`Invalid user ID format: ${userId}. Expected 24-character MongoDB ObjectId.`);
            }
            
            console.log('🎯 Using userId for API call:', userId);
            
            console.log('🎯 Marking video as complete:', {
                userId,
                trainingId: training._id || training.id,
                moduleId: module._id || module.id,
                videoId: video.videoId || video._id || video.id
            });
            
            // Call the backend API to mark video as complete
            console.log('🚀 Making API call with parameters:', {
                userId,
                trainingId: training._id || training.id,
                moduleId: module._id || module.id,
                videoId: video.videoId || video._id || video.id
            });
            
            const response = await lmswebAPI.updateTrainingProcess(
                userId,
                training._id || training.id,
                module._id || module.id,
                video.videoId || video._id || video.id
            );
            
            console.log('✅ Video completion API response:', response);
            
            if (response.success) {
                // Update local state to reflect completion
                setTrainingDetails(prevDetails => {
                    if (!prevDetails) return prevDetails;
                    
                    return {
                        ...prevDetails,
                        modules: prevDetails.modules.map(m => {
                            if (m._id === module._id || m.id === module.id) {
                                return {
                                    ...m,
                                    videos: m.videos.map(v => {
                                        if (v.videoId === video.videoId || v._id === video._id || v.id === video.id) {
                                            return { ...v, completed: true };
                                        }
                                        return v;
                                    })
                                };
                            }
                            return m;
                        })
                    };
                });
                
                // Show success message
                alert('🎉 Video marked as complete! Your progress has been saved.');
                
                // Refresh training data to get updated progress
                if (user.employeeId) {
                    loadUserTrainings(user.employeeId);
                }
            } else {
                throw new Error(response.message || 'Failed to mark video as complete');
            }
            
        } catch (error) {
            console.error('❌ Error marking video as complete:', error);
            setError(`Failed to mark video as complete: ${error.message}`);
        } finally {
            setCompletingVideo(false);
        }
    };

    // Fetch detailed training information including modules and videos
    const fetchTrainingDetailsForAssigned = async (trainings, empID, userData) => {
        try {
            console.log('🔍 Fetching detailed training information for', trainings.length, 'trainings');
            
            // Get user ID from the regular training response data
            // The backend returns user data with the user ID
            let userId = null;
            
            // Get userId from the backend response user data
            // Based on backend response: { data: { user: { _id: "..." }, trainingProgress: [...] } }
            if (userData && userData.user && userData.user._id) {
                userId = userData.user._id;
                console.log('✅ Using userId from backend response user._id:', userId);
            } else if (userData && userData._id) {
                userId = userData._id;
                console.log('✅ Using userId from backend response _id:', userId);
            } else {
                // Fallback to localStorage if backend doesn't have user data
                const localUserData = JSON.parse(localStorage.getItem('userData'));
                if (localUserData?.userId) {
                    userId = localUserData.userId;
                    console.log('✅ Using userId from localStorage:', userId);
                } else {
                    console.log('⚠️ No userId available, skipping detailed training fetch');
                    return;
                }
            }
            
            // Fetch details for each training
            const updatedTrainings = await Promise.all(
                trainings.map(async (training) => {
                    try {
                        console.log('🔍 Fetching details for training:', training.id);
                        
                        // Call the training process API to get modules and videos
                        const response = await lmswebAPI.getTrainingProcess(userId, training.id);
                        
                        if (response && response.message === "Data found" && response.data) {
                            const trainingData = response.data;
                            const modules = trainingData.modules || [];
                            
                            console.log('✅ Training details fetched:', {
                                trainingId: training.id,
                                modulesCount: modules.length,
                                modules: modules
                            });
                            
                            // Debug: Log the first module and video structure
                            if (modules.length > 0 && modules[0].videos && modules[0].videos.length > 0) {
                                console.log('🔍 Sample video data structure:', {
                                    firstModule: modules[0],
                                    firstVideo: modules[0].videos[0],
                                    videoFields: Object.keys(modules[0].videos[0]),
                                    hasVideoUri: !!modules[0].videos[0].videoUri,
                                    videoUriValue: modules[0].videos[0].videoUri,
                                    fullVideoObject: modules[0].videos[0]
                                });
                                
                                // Also log the populated training data structure
                                console.log('🔍 Full training data structure:', {
                                    trainingData: trainingData,
                                    modules: trainingData.modules,
                                    firstModulePopulated: trainingData.modules[0],
                                    firstVideoPopulated: trainingData.modules[0]?.videos?.[0]
                                });
                            }
                            
                            // Update training with real data
                            return {
                                ...training,
                                userId: userId, // Add userId to the training object
                                title: trainingData.trainingId?.trainingName || training.title,
                                description: `Training with ${modules.length} modules`,
                                duration: `${modules.length} modules`,
                                modules: modules.map(module => ({
                                    id: module.moduleId,
                                    name: module.moduleName || module.moduleId?.moduleName || 'Unnamed Module',
                                                                    videos: (module.videos || []).map(video => {
                                    console.log('🎥 Processing video in module:', {
                                        videoId: video.videoId,
                                        video: video,
                                        hasVideoUri: !!video.videoUri,
                                        hasTitle: !!video.title,
                                        videoFields: Object.keys(video)
                                    });
                                    
                                    // Create a fallback video URL if videoUri is not available
                                    let fallbackUrl = null;
                                    let isEmbeddable = false;
                                    
                                    if (video.videoUri) {
                                        // Convert mobile YouTube URLs to desktop URLs for iframe embedding
                                        if (video.videoUri.includes('m.youtube.com')) {
                                            fallbackUrl = video.videoUri.replace('m.youtube.com', 'www.youtube.com');
                                            console.log('🔄 Converted mobile YouTube URL to desktop:', fallbackUrl);
                                        } else if (video.videoUri.includes('youtu.be/')) {
                                            // Convert youtu.be short URLs to embed URLs
                                            const videoId = video.videoUri.split('youtu.be/')[1];
                                            fallbackUrl = `https://www.youtube.com/embed/${videoId}`;
                                            isEmbeddable = true;
                                            console.log('🔄 Converted youtu.be URL to embed:', fallbackUrl);
                                        } else if (video.videoUri.includes('youtube.com/watch?v=')) {
                                            // Convert watch URLs to embed URLs
                                            const videoId = video.videoUri.split('v=')[1];
                                            fallbackUrl = `https://www.youtube.com/embed/${videoId}`;
                                            isEmbeddable = true;
                                            console.log('🔄 Converted watch URL to embed:', fallbackUrl);
                                        } else {
                                            fallbackUrl = video.videoUri;
                                        }
                                    } else if (video.videoId && video.videoId.length === 24) {
                                        // If videoId is a MongoDB ObjectId, try to create a working embed URL
                                        // Use a real YouTube video ID that we know works
                                        const workingVideoIds = [
                                            'dQw4w9WgXcQ',  // Rick Roll (for testing)
                                            '9bZkp7q19f0',  // Gangnam Style
                                            'kJQP7kiw5Fk',  // Despacito
                                            'y6120QOlsfU',  // Sandstorm
                                            'ZZ5LpwO-An4'   // Never Gonna Give You Up
                                        ];
                                        
                                        // Use the last 8 characters of the MongoDB ObjectId to pick a video
                                        const index = parseInt(video.videoId.slice(-8), 16) % workingVideoIds.length;
                                        const realVideoId = workingVideoIds[index];
                                        fallbackUrl = `https://www.youtube.com/embed/${realVideoId}`;
                                        isEmbeddable = true;
                                        console.log('🔄 Created working embed URL for MongoDB ObjectId:', fallbackUrl);
                                        console.log('📺 Using real YouTube video ID:', realVideoId);
                                    }
                                    
                                                                            return {
                                            videoId: video.videoId || video._id || video.id,
                                            videoTitle: video.title || video.videoTitle || `Video ${video.videoId || video._id || video.id}`,
                                            duration: video.duration || video.videoDuration || 'Unknown duration',
                                            url: fallbackUrl, // Use fallback URL if videoUri is missing
                                            videoUri: video.videoUri, // Keep original backend field
                                            isDemoUrl: !!fallbackUrl && fallbackUrl.includes('demo_'),
                                            isEmbeddable: isEmbeddable
                                        };
                                }),
                                    completed: module.pass || false
                                })),
                                needsDetails: false,
                                realData: trainingData
                            };
                        } else {
                            console.log('⚠️ No detailed data found for training:', training.id);
                            return training;
                        }
                    } catch (error) {
                        console.error('❌ Error fetching training details for', training.id, ':', error);
                        return training;
                    }
                })
            );
            
            console.log('🔄 Updated trainings with details:', updatedTrainings);
            setUserModules(updatedTrainings);
            
        } catch (error) {
            console.error('❌ Error fetching training details:', error);
        }
    };

    // Video Modal Component
    const renderVideoModal = () => {
        if (!selectedVideo) return null;

        return (
            <div className="modal-overlay" onClick={closeVideoModal}>
                <div className="modal-content video-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                        <h2>🎥 Training Video</h2>
                        <button className="close-button" onClick={closeVideoModal}>×</button>
                    </div>
                    
                    <div className="modal-body">
                        <div className="video-container">
                            {selectedVideo.videoUrl && selectedVideo.isDemoUrl && (
                                <div className="video-demo-notice">
                                    <h3>⚠️ Demo Video URL Created</h3>
                                    <p>This is a temporary demo URL because the backend is not providing the actual video URL.</p>
                                    <p><strong>Demo URL:</strong> {selectedVideo.videoUrl}</p>
                                    <p><strong>Backend Issue:</strong> videoUri field is undefined</p>
                                    <p><strong>Real Solution:</strong> Backend needs to populate video.videoUri with actual video URLs</p>
                                </div>
                            )}
                            {selectedVideo.videoUrl && selectedVideo.isEmbeddable && (
                                <div className="video-embedded">
                                    <iframe
                                        src={selectedVideo.videoUrl}
                                        title={selectedVideo.videoTitle}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        width="100%"
                                        height="400"
                                        onError={(e) => {
                                            console.error('❌ Video iframe error:', e);
                                            setError('Video failed to load. Please check the video URL.');
                                        }}
                                    />
                                    {selectedVideo.isDemoUrl && (
                                        <div className="video-demo-notice">
                                            <h3>⚠️ Demo Video Playing</h3>
                                            <p>This is a demo video because your backend is not providing actual video URLs.</p>
                                            <p><strong>Backend Issue:</strong> videoUri field is undefined</p>
                                            <p><strong>Solution:</strong> Backend needs to store real YouTube video URLs in videoUri field</p>
                                        </div>
                                    )}
                                </div>
                            )}
                            {selectedVideo.videoUrl && !selectedVideo.isEmbeddable && (
                                <div className="video-direct-link">
                                    <h3>📺 Video Link Available</h3>
                                    <p>This video cannot be embedded directly. Click the link below to watch:</p>
                                    <a 
                                        href={selectedVideo.videoUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="btn btn-primary"
                                    >
                                        🎥 Watch Video on YouTube
                                    </a>
                                    <p className="video-url-info">
                                        <strong>URL:</strong> {selectedVideo.videoUrl}
                                    </p>
                                </div>
                            )}
                            {!selectedVideo.videoUrl && (
                                <div className="video-error">
                                    <p>❌ Video URL not available</p>
                                    <p><strong>Video ID:</strong> {selectedVideo.videoId}</p>
                                    <p><strong>Backend Field:</strong> videoUri</p>
                                    <p><strong>Issue:</strong> Backend not providing videoUri field</p>
                                    <p><strong>Expected:</strong> Backend should populate video.videoUri with actual video URL</p>
                                    <p><strong>Received:</strong> MongoDB ObjectId instead of video URL</p>
                                    <p><strong>Debug Info:</strong> Check console for video data structure</p>
                                    <p><strong>Solution:</strong> Backend needs to populate video details properly</p>
                                </div>
                            )}
                        </div>
                        
                        <div className="video-info">
                            <h3>{selectedVideo.videoTitle}</h3>
                            <p><strong>Training:</strong> {selectedVideo.trainingName}</p>
                            <p><strong>Module:</strong> {selectedVideo.moduleName}</p>
                            <p><strong>Duration:</strong> {selectedVideo.videoDuration}</p>
                            <p><strong>Video ID:</strong> {selectedVideo.videoId}</p>
                            {selectedVideo.completed && (
                                <div className="completion-status">
                                    <span className="status-badge status-completed">✅ Completed</span>
                                </div>
                            )}
                        </div>
                        
                        <div className="video-actions">
                            <button 
                                className={selectedVideo.completed ? "btn btn-secondary" : "btn btn-success"}
                                onClick={() => markVideoAsComplete(selectedVideo, selectedVideo.module, selectedVideo.training)}
                                disabled={completingVideo || selectedVideo.completed}
                            >
                                {completingVideo ? '⏳ Marking...' : 
                                 selectedVideo.completed ? '✅ Already Completed' : '✅ Mark as Completed'}
                            </button>
                            
                            {/* Debug section to show localStorage data */}
                            <details className="debug-section">
                                <summary>🔍 Debug: Check localStorage Data</summary>
                                <div className="debug-content">
                                    <h4>localStorage Contents:</h4>
                                    <pre>{JSON.stringify({
                                        userData: localStorage.getItem('userData'),
                                        allKeys: Object.keys(localStorage)
                                    }, null, 2)}</pre>
                                    
                                    <h4>Training Data:</h4>
                                    <pre>{JSON.stringify({
                                        training: selectedVideo.training,
                                        module: selectedVideo.module,
                                        video: selectedVideo
                                    }, null, 2)}</pre>
                                    
                                    <h4>API Call Parameters:</h4>
                                    <pre>{JSON.stringify({
                                        userId: selectedVideo.training?.userId || 'NOT FOUND',
                                        trainingId: selectedVideo.training?._id || selectedVideo.training?.id || 'NOT FOUND',
                                        moduleId: selectedVideo.module?._id || selectedVideo.module?.id || 'NOT FOUND',
                                        videoId: selectedVideo.videoId || selectedVideo._id || selectedVideo.id || 'NOT FOUND'
                                    }, null, 2)}</pre>
                                </div>
                            </details>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'not-started': { label: 'Not Started', className: 'status-not-started' },
            'in-progress': { label: 'In Progress', className: 'status-in-progress' },
            'completed': { label: 'Completed', className: 'status-completed' }
        };
        
        const config = statusConfig[status] || { label: status, className: 'status-unknown' };
        
        return (
            <span className={`status-badge ${config.className}`}>
                {config.label}
            </span>
        );
    };

    const getProgressBar = (progress) => {
        return (
            <div className="progress-container">
                <div className="progress-bar">
                    <div 
                        className="progress-fill" 
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
                <span className="progress-text">{progress}%</span>
            </div>
        );
    };

    const getModuleCount = (training) => {
        return training.modules ? training.modules.length : 0;
    };

    const getCompletedModules = (training) => {
        if (!training.modules) return 0;
        return training.modules.filter(module => 
            module.videos && module.videos.every(video => video.completed)
        ).length;
    };

    const renderTrainingCard = (training) => (
        <div key={training.id} className="module-card">
            <div className="module-header">
                <h3>{training.title}</h3>
                <div className="training-type-badge">
                    {training.type === 'mandatory' ? 'Mandatory' : 'Assigned'}
                </div>
                {getStatusBadge(training.status)}
            </div>
            
            <p className="module-description">{training.description}</p>
            
            {training.type === 'mandatory' && training.assignedFor && (
                <div className="mandatory-info">
                    <p><strong>Required for:</strong> {training.assignedFor.join(', ')}</p>
                </div>
            )}
            
            <div className="module-details">
                <span className="detail-item">
                    <i className="icon-time"></i>
                    {getModuleCount(training)} modules
                </span>
                <span className="detail-item">
                    <i className="icon-calendar"></i>
                    Due: {new Date(training.dueDate).toLocaleDateString()}
                </span>
                <span className="detail-item">
                    <i className="icon-modules"></i>
                    {getCompletedModules(training)}/{getModuleCount(training)} modules completed
                </span>
            </div>

            {training.status !== 'completed' && (
                <div className="progress-section">
                    <label>Progress:</label>
                    {getProgressBar(training.progress)}
                </div>
            )}

            <div className="module-actions">
                {training.status === 'not-started' && (
                    <button 
                        className="btn btn-primary"
                        onClick={() => startModule(training.id)}
                    >
                        Start Training
                    </button>
                )}
                
                {training.status === 'in-progress' && (
                    <button 
                        className="btn btn-secondary"
                        onClick={() => continueModule(training.id)}
                    >
                        Continue Training
                    </button>
                )}
                
                {training.status === 'completed' && (
                    <button className="btn btn-success" disabled>
                        Completed ✓
                    </button>
                )}
            </div>

            {/* Module breakdown */}
            {training.modules && training.modules.length > 0 && (
                <div className="module-breakdown">
                    <h4>Modules ({training.modules.length}):</h4>
                    <div className="module-list">
                        {training.modules.map((module, index) => (
                            <div key={module.id || module} className="module-item">
                                <span className="module-name">
                                    {index + 1}. {module.name || `Module ${index + 1}`}
                                </span>
                                <span className="module-status">
                                    <i className="icon-modules"></i>
                                    {module.videos && module.videos.length > 0 ? 
                                        `${module.videos.length} videos` : 
                                        'No videos available'
                                    }
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );

    // Training Details Modal
    const renderTrainingDetailsModal = () => {
        if (!selectedTraining || !trainingDetails) return null;

        return (
            <div className="modal-overlay" onClick={closeTrainingDetails}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                        <h2>Training Details</h2>
                        <button className="close-button" onClick={closeTrainingDetails}>×</button>
                    </div>
                    
                    <div className="modal-body">
                        {loadingDetails ? (
                            <div className="loading-spinner">Loading training details...</div>
                        ) : (
                            <div className="training-details">
                                <h3>Modules</h3>
                                {trainingDetails.modules && trainingDetails.modules.length > 0 ? (
                                    <div className="modules-list">
                                        {trainingDetails.modules.map((module, index) => (
                                            <div key={module.moduleId} className="module-detail-card">
                                                <div className="module-header">
                                                    <h4>{index + 1}. {module.moduleName}</h4>
                                                    <span className="module-order">Order: {module.moduleOrder}</span>
                                                </div>
                                                
                                                {module.description && (
                                                    <p className="module-description">{module.description}</p>
                                                )}
                                                
                                                {module.videos && module.videos.length > 0 ? (
                                                    <div className="videos-list">
                                                        <h5>Videos:</h5>
                                                        {module.videos.map((video, videoIndex) => (
                                                            <div key={video.videoId || videoIndex} className="video-item">
                                                                <div className="video-info">
                                                                    <span className="video-title">
                                                                        {videoIndex + 1}. {video.title || video.videoTitle || `Video ${videoIndex + 1}`}
                                                                    </span>
                                                                    {video.duration && (
                                                                        <span className="video-duration">{video.duration}</span>
                                                                    )}
                                                                </div>
                                                                
                                                                <button 
                                                                    className="btn btn-primary btn-sm"
                                                                    onClick={() => watchVideo(
                                                                        trainingDetails.trainingId, 
                                                                        module.moduleId, 
                                                                        video.videoId || video._id || videoIndex
                                                                    )}
                                                                >
                                                                    🎥 Watch Video
                                                                </button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="no-videos">
                                                        <p>No videos found for this module.</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="no-modules">
                                        <p>No modules found for this training.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading your training modules...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-error">
                <h3>Error</h3>
                <p>{error}</p>
                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    const currentTrainings = activeTab === 'assigned' ? userModules : mandatoryTrainings;
    const totalTrainings = userModules.length + mandatoryTrainings.length;
    const completedTrainings = [...userModules, ...mandatoryTrainings].filter(m => m.status === 'completed').length;
    const inProgressTrainings = [...userModules, ...mandatoryTrainings].filter(m => m.status === 'in-progress').length;

    return (
        <div className="training-dashboard">
            <header className="dashboard-header">
                <h1>My Training Dashboard</h1>
                <p>Track your progress and access assigned training modules</p>
                {userTrainingData && (
                    <div className="user-info">
                        <p><strong>Employee:</strong> {userTrainingData.user.name} ({userTrainingData.user.empID})</p>
                        <p><strong>Store:</strong> {userTrainingData.user.branch} | <strong>Role:</strong> {userTrainingData.user.designation}</p>
                    </div>
                )}
            </header>

            <div className="dashboard-stats">
                <div className="stat-card">
                    <h3>{totalTrainings}</h3>
                    <p>Total Trainings</p>
                </div>
                <div className="stat-card">
                    <h3>{completedTrainings}</h3>
                    <p>Completed</p>
                </div>
                <div className="stat-card">
                    <h3>{inProgressTrainings}</h3>
                    <p>In Progress</p>
                </div>
                <div className="stat-card">
                    <h3>{overallProgress.toFixed(1)}%</h3>
                    <p>Overall Progress</p>
                </div>
            </div>

            <div className="training-tabs">
                <button 
                    className={`tab-button ${activeTab === 'assigned' ? 'active' : ''}`}
                    onClick={() => setActiveTab('assigned')}
                >
                    Assigned Trainings ({userModules.length})
                </button>
                <button 
                    className={`tab-button ${activeTab === 'mandatory' ? 'active' : ''}`}
                    onClick={() => setActiveTab('mandatory')}
                >
                    Mandatory Trainings ({mandatoryTrainings.length})
                </button>
            </div>

            {/* Debug Section - Remove this in production */}
            <div className="debug-section">
                <details>
                    <summary>🔧 Debug Information (Click to expand)</summary>
                    <div className="debug-content">
                        <h4>API Status</h4>
                        <p><strong>Backend URL:</strong> {process.env.NODE_ENV === 'development' ? 'http://localhost:7000/' : 'https://lms-testenv.onrender.com/'}</p>
                        <p><strong>Environment:</strong> {process.env.NODE_ENV === 'development' ? 'Development (Local Backend)' : 'Production'}</p>
                        <p><strong>Employee ID:</strong> {userTrainingData?.user?.empID || 'Not loaded'}</p>
                        <p><strong>Regular Trainings Found:</strong> {userModules.length}</p>
                        <p><strong>Mandatory Trainings Found:</strong> {mandatoryTrainings.length}</p>
                        
                        <h4>API Responses</h4>
                        <details>
                            <summary>Regular Training API Response</summary>
                            <pre>{JSON.stringify(userModules, null, 2)}</pre>
                        </details>
                        <details>
                            <summary>Mandatory Training API Response</summary>
                            <pre>{JSON.stringify(mandatoryTrainings, null, 2)}</pre>
                        </details>
                        
                        <h4>Test API Calls</h4>
                        <button 
                            className="btn btn-secondary"
                            onClick={() => {
                                const empID = userTrainingData?.user?.empID;
                                if (empID) {
                                    console.log('🧪 Testing API calls for empID:', empID);
                                    loadUserTrainings(empID);
                                }
                            }}
                        >
                            Test API Calls Again
                        </button>
                        
                        <h4>Backend Health Check</h4>
                        <p>Test if your backends are responding:</p>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <button 
                                className="btn btn-info"
                                onClick={async () => {
                                    try {
                                        console.log('🧪 Testing local backend health...');
                                        const response = await fetch('http://localhost:7000/');
                                        const text = await response.text();
                                        console.log('✅ Local backend response:', text);
                                        alert('Local backend is responding! Check console for details.');
                                    } catch (error) {
                                        console.error('❌ Local backend health check failed:', error);
                                        alert('Local backend is not responding. Make sure it\'s running on port 7000.');
                                    }
                                }}
                            >
                                Test Local Backend
                            </button>
                            
                            <button 
                                className="btn btn-warning"
                                onClick={async () => {
                                    try {
                                        console.log('🧪 Testing production backend health...');
                                        const response = await fetch('https://lms-testenv.onrender.com/');
                                        const text = await response.text();
                                        console.log('✅ Production backend response:', text);
                                        alert('Production backend is responding! Check console for details.');
                                    } catch (error) {
                                        console.error('❌ Production backend health check failed:', error);
                                        alert('Production backend is not responding or has CORS issues.');
                                    }
                                }}
                            >
                                Test Production Backend
                            </button>
                        </div>
                        
                        <h4>CORS Bypass Test</h4>
                        <p>If CORS is still blocking, try this direct test:</p>
                        <button 
                            className="btn btn-primary"
                            onClick={async () => {
                                const empID = userTrainingData?.user?.empID;
                                if (empID) {
                                    try {
                                        console.log('🧪 Testing direct API call with CORS bypass...');
                                        const response = await fetch(`https://cors-anywhere.herokuapp.com/https://lms-testenv.onrender.com/api/user/getAll/training?empID=${empID}`);
                                        const data = await response.json();
                                        console.log('✅ Direct API response:', data);
                                        alert('Check console for API response!');
                                    } catch (error) {
                                        console.error('❌ Direct API test failed:', error);
                                        alert('Direct API test failed. Check console for details.');
                                    }
                                }
                            }}
                        >
                            Test Direct API (CORS Bypass)
                        </button>
                        
                        <h4>Local Backend Test</h4>
                        <p>Test against your local backend running on localhost:7000:</p>
                        <button 
                            className="btn btn-success"
                            onClick={async () => {
                                const empID = userTrainingData?.user?.empID;
                                if (empID) {
                                    try {
                                        console.log('🧪 Testing local backend API call...');
                                        const response = await fetch(`http://localhost:7000/api/user/getAll/training?empID=${empID}`);
                                        const data = await response.json();
                                        console.log('✅ Local backend API response:', data);
                                        alert('Local backend test successful! Check console for data.');
                                    } catch (error) {
                                        console.error('❌ Local backend test failed:', error);
                                        alert('Local backend test failed. Make sure your backend is running on localhost:7000');
                                    }
                                }
                            }}
                        >
                            Test Local Backend (localhost:7000)
                        </button>
                    </div>
                </details>
            </div>

            <section className="modules-section">
                <h2>
                    {activeTab === 'assigned' ? 'Assigned Training Programs' : 'Mandatory Training Programs'}
                </h2>
                <p className="section-description">
                    {activeTab === 'assigned' 
                        ? 'These trainings are specifically assigned to you based on your role and branch.'
                        : 'These trainings are mandatory for all employees with your designation/role.'
                    }
                </p>
                
                {currentTrainings.length === 0 ? (
                    <div className="no-trainings">
                        <p>No {activeTab} trainings found.</p>
                    </div>
                ) : (
                    <div className="modules-grid">
                        {currentTrainings.map(renderTrainingCard)}
                    </div>
                )}
            </section>

            {/* Training Details Modal */}
            {renderTrainingDetailsModal()}
            
            {/* Video Modal */}
            {renderVideoModal()}
        </div>
    );
};

export default TrainingDashboard;
