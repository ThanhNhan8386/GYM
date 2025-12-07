import React, { useState } from 'react';
import axios from 'axios';

const ApiTest = () => {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);

  const testApis = async () => {
    setLoading(true);
    const apis = [
      'http://localhost:5000/api/dangkigoi',
      'http://localhost:5000/api/hoadon',
      'http://localhost:5000/api/hocvien',
      'http://localhost:5000/api/goitap',
      'http://localhost:5000/api/sanpham',
    ];

    const token = localStorage.getItem('token');
    const config = token ? {
      headers: { Authorization: `Bearer ${token}` }
    } : {};

    const testResults = {};
    
    for (const api of apis) {
      try {
        const response = await axios.get(api, config);
        testResults[api] = {
          status: 'success',
          data: response.data,
          count: response.data.data?.length || 0
        };
      } catch (error) {
        testResults[api] = {
          status: 'error',
          error: error.message,
          response: error.response?.data
        };
      }
    }

    setResults(testResults);
    setLoading(false);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4">API Connection Test</h2>
      
      <button
        onClick={testApis}
        disabled={loading}
        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test APIs'}
      </button>

      {Object.keys(results).length > 0 && (
        <div className="mt-6 space-y-4">
          {Object.entries(results).map(([api, result]) => (
            <div key={api} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">{api.split('/').pop()}</h3>
                <span className={`px-2 py-1 rounded text-sm font-medium ${
                  result.status === 'success' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {result.status}
                </span>
              </div>
              
              {result.status === 'success' ? (
                <div className="text-sm text-gray-600">
                  <p>Records: {result.count}</p>
                  <p>Success: {result.data.success ? 'Yes' : 'No'}</p>
                </div>
              ) : (
                <div className="text-sm text-red-600">
                  <p>Error: {result.error}</p>
                  {result.response && (
                    <pre className="mt-2 text-xs bg-red-50 p-2 rounded">
                      {JSON.stringify(result.response, null, 2)}
                    </pre>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApiTest;