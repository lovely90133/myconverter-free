import React, { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './views/Dashboard'
import { VideoView } from './views/VideoView'
import { AudioView } from './views/AudioView'
import { ImageView } from './views/ImageView'
import { CompressorView } from './views/CompressorView'
import { ExtractorView } from './views/ExtractorView'
import { PDFToolsView } from './views/PDFToolsView'
import { AdBanner } from './components/AdBanner'

function App() {
    const [activeTab, setActiveTab] = useState('dashboard')

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboard': return <Dashboard onNavigate={setActiveTab} />
            case 'video': return <VideoView />
            case 'audio': return <AudioView />
            case 'image': return <ImageView />
            case 'compressor': return <CompressorView />
            case 'extractor': return <ExtractorView />
            case 'pdftools': return <PDFToolsView />
            default: return <Dashboard />
        }
    }

    return (
        <div className="flex h-screen bg-background text-white font-sans selection:bg-primary selection:text-black">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className="flex-1 relative overflow-y-auto custom-scrollbar">
                {/* Background Glow */}
                <div className="absolute top-0 left-0 w-full h-[500px] bg-primary/5 blur-[120px] pointer-events-none rounded-b-full"></div>
                <div className="relative z-10 min-h-full flex flex-col">
                    <div className="flex-1">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    )
}

export default App
