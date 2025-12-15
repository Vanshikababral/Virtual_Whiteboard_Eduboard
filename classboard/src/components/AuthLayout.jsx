import React from 'react';

export default function AuthLayout({ title, children }) {
  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl font-bold">CB</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="text-gray-600 mt-2">Welcome to ClassBoard Virtual Classroom</p>
          </div>
          {children}
        </div>
        <div className="bg-gray-50 rounded-b-2xl px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} ClassBoard. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}