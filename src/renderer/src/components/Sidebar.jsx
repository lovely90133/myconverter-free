import React from 'react'
import logo from '../assets/logo.png'
import { AdBanner } from './AdBanner'

export function Sidebar({ activeTab, setActiveTab }) {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
        { id: 'video', label: 'Video', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
        { id: 'audio', label: 'Audio', icon: 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3' },
        { id: 'image', label: 'Images', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { id: 'compressor', label: 'Compressor', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
        { id: 'extractor', label: 'Extractor', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
        { id: 'pdftools', label: 'PDF Tools', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    ]

    return (
        <aside className="w-[340px] bg-background border-r border-white/5 h-screen flex flex-col shrink-0">
            <div className="p-5 flex items-center space-x-4">
                <img src={logo} alt="Logo" className="w-11 h-11 object-contain" />
                <h1 className="text-2xl font-black text-white tracking-tighter">
                    My Converter
                </h1>
            </div>

            <div className="flex-1 px-2 space-y-1 mt-2">
                {menuItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all duration-300 group font-semibold text-base
              ${activeTab === item.id
                                ? 'bg-primary text-black shadow-lg shadow-primary/30'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        <svg className={`w-6 h-6 mr-4 ${activeTab === item.id ? 'text-black' : 'text-gray-500 group-hover:text-white'} transition-colors duration-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                        </svg>
                        <span className="tracking-wide">{item.label}</span>
                    </button>
                ))}
            </div>

            {/* Left Banner Ad Space */}
            <div className="p-5 mt-auto border-t border-white/5 bg-background/50 backdrop-blur-sm">
                <div className="flex justify-center">
                    <AdBanner
                        adKey="d573dcb3d46df74a397b72f5f7c75931"
                        width={300}
                        height={250}
                    />
                </div>
            </div>
        </aside >
    )
}
