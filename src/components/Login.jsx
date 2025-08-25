import React, { useState } from 'react';
import { lmswebAPI } from '../api/api.js';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const [credentials, setCredentials] = useState({
        employeeId: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCredentials(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Call the real external API for employee verification
            const response = await lmswebAPI.verifyEmployee(credentials.employeeId, credentials.password);
            
            if (response.status === 'success' && response.data) {
                // Store the employee data
                const employeeData = {
                    id: response.data.employeeId,
                    employeeId: response.data.employeeId,
                    name: response.data.name,
                    role: response.data.role,
                    store: response.data.Store,
                    // Generate a mock token for session management
                    token: `emp-${response.data.employeeId}-${Date.now()}`
                };
                
                // Store in localStorage
                localStorage.setItem('authToken', employeeData.token);
                localStorage.setItem('userData', JSON.stringify(employeeData));
                
                // Call the success callback
                onLoginSuccess(employeeData);
            } else {
                throw new Error('Employee verification failed. Please check your credentials.');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1>LMS Web Login</h1>
                    <p>Access your training dashboard</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="employeeId">Employee ID</label>
                        <input
                            type="text"
                            id="employeeId"
                            name="employeeId"
                            value={credentials.employeeId}
                            onChange={handleInputChange}
                            placeholder="Enter your Employee ID (e.g., EMP103)"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={credentials.password}
                            onChange={handleInputChange}
                            placeholder="Enter your password"
                            required
                            disabled={loading}
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? 'Verifying...' : 'Login'}
                    </button>
                </form>

                <div className="demo-info">
                    <h3>Test Credentials</h3>
                    <p><strong>Employee ID:</strong> EMP103</p>
                    <p><strong>Password:</strong> 123456</p>
                    <p className="note">These are the credentials from your Postman test. Use your actual employee credentials in production.</p>
                </div>

                <div className="api-info">
                    <h3>API Integration</h3>
                    <p><strong>External API:</strong> <code>POST https://rootments.in/api/verify_employee</code></p>
                    <p><strong>Bearer Token:</strong> <code>RootX-production-9d17d9485eb772e79df8564004d4a4d4</code></p>
                    <p><strong>Request Body:</strong> <code>{"{employeeId: \"EMP103\", password: \"123456\"}"}</code></p>
                    <p><strong>Response:</strong> Employee details with name, role, and store information</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
