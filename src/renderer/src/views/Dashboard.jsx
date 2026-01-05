import React, { useEffect, useState } from 'react'

export function Dashboard({ onNavigate }) {
    const [stats, setStats] = useState({
        totalConversions: 124,
        savedSpace: '4.2 GB',
        uptime: '2h 15m'
    })

    // Simulate fetching stats
    useEffect(() => {
        // In reality, fetch from IPC
    }, [])

    return (
        <div className="p-6 flex flex-col bg-background text-white">
            {/* Header */}
            <div className="mb-4">
                <h2 className="text-4xl font-bold text-white mb-2 tracking-tight">Welcome Back</h2>
                <p className="text-gray-400 text-lg">Your professional conversion studio is ready.</p>
            </div>

            {/* System Status Bar */}
            <div className="w-full bg-surface/50 backdrop-blur-sm rounded-xl p-4 mb-6 flex items-center space-x-8 border border-white/5 shadow-2xl">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                        <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">System</span>
                        <p className="text-sm font-medium text-gray-200 mt-0.5">Windows • 16 Cores</p>
                    </div>
                </div>
                <div className="h-10 w-px bg-white/10"></div>
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-green-500/10 rounded-xl">
                        <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <div>
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-bold">Acceleration</span>
                        <p className="text-sm font-medium text-gray-200 mt-0.5">Hardware Acceleration: Enabled</p>
                    </div>
                </div>
            </div>

            {/* Main Content Layout - Grid + Ad */}
            <div className="flex flex-col gap-4 items-start">

                {/* Actions Grid */}
                <div className="flex-1 w-full">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                        <span className="bg-primary/20 w-6 h-6 rounded-lg flex items-center justify-center mr-3 text-primary">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </span>
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 2xl:grid-cols-4 gap-4">
                        <button
                            onClick={() => onNavigate('video')}
                            className="bg-surface hover:bg-white/5 border border-white/5 hover:border-primary/50 transition-all duration-300 p-4 rounded-xl flex flex-col items-center justify-center group h-40 relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 shadow-lg shadow-primary/5">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            </div>
                            <h4 className="text-sm font-bold text-white mb-0.5 relative z-10">Video Batch</h4>
                            <p className="text-gray-500 text-[10px] text-center relative z-10">Smart Copy & Transcode</p>
                        </button>

                        {/* PDF Tools Card */}
                        <button
                            onClick={() => onNavigate('pdftools')}
                            className="bg-surface hover:bg-white/5 border border-white/5 hover:border-red-500/50 transition-all duration-300 p-4 rounded-xl flex flex-col items-center justify-center group h-40 relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 shadow-lg shadow-red-500/5">
                                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            </div>
                            <h4 className="text-sm font-bold text-white mb-0.5 relative z-10">PDF Tools</h4>
                            <p className="text-gray-500 text-[10px] text-center relative z-10">Compress & Convert PDFs</p>
                        </button>

                        {/* Image Card */}
                        <button
                            onClick={() => onNavigate('image')}
                            className="bg-surface hover:bg-white/5 border border-white/5 hover:border-primary/50 transition-all duration-300 p-4 rounded-xl flex flex-col items-center justify-center group h-40 relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="w-10 h-10 bg-pink-500/10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 shadow-lg shadow-pink-500/5">
                                <svg className="w-5 h-5 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <h4 className="text-sm font-bold text-white mb-0.5 relative z-10">Image Batch</h4>
                            <p className="text-gray-500 text-[10px] text-center relative z-10">Resize & Compress</p>
                        </button>

                        {/* Compressor Card */}
                        <button
                            onClick={() => onNavigate('compressor')}
                            className="bg-surface hover:bg-white/5 border border-white/5 hover:border-primary/50 transition-all duration-300 p-4 rounded-xl flex flex-col items-center justify-center group h-40 relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 shadow-lg shadow-yellow-500/5">
                                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                            </div>
                            <h4 className="text-sm font-bold text-white mb-0.5 relative z-10">Fast Compressor</h4>
                            <p className="text-gray-500 text-[10px] text-center relative z-10">Reduce File Size</p>
                        </button>
                    </div>
                </div>



            </div>
        </div>
    )
}
