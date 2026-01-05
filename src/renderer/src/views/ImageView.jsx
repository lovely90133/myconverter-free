import React, { useState, useEffect, useRef } from 'react'
import { ProcessingBar } from '../components/ProcessingBar'
import { AdBanner } from '../components/AdBanner'

export function ImageView() {
    const [files, setFiles] = useState([])
    const [settings, setSettings] = useState({
        format: 'png',
        quality: '100',
        outputDir: 'Same as Input'
    })
    const [processing, setProcessing] = useState(false)
    const [showProgress, setShowProgress] = useState(false)
    const [progress, setProgress] = useState(0)
    const [progressStats, setProgressStats] = useState({ elapsed: '00:00:00', remaining: '--:--:--' })
    const [currentFileIndex, setCurrentFileIndex] = useState(0)

    // Use Ref for instant stop signal access in loop
    const stopSignalRef = useRef(false)

    const handleAddFiles = async () => {
        const filePaths = await window.electron.ipcRenderer.invoke('dialog:openFile')
        if (filePaths && filePaths.length > 0) {
            const newFiles = filePaths.map(path => ({
                path,
                name: path.split('\\').pop(),
                status: 'pending'
            }))
            setFiles(prev => [...prev, ...newFiles])
        }
    }

    const handleSelectOutputFolder = async () => {
        const path = await window.electron.ipcRenderer.invoke('dialog:openDirectory')
        if (path) {
            setSettings(p => ({ ...p, outputDir: path }))
        }
    }

    const handleStop = async () => {
        stopSignalRef.current = true
        setProcessing(false) // Update UI
        setShowProgress(false) // Close popup immediately
        // Attempt to cancel current conversion
        if (files[currentFileIndex - 1]) {
            await window.electron.ipcRenderer.invoke('conversion:cancel', files[currentFileIndex - 1].path)
        }
    }

    const handleCloseProgress = () => {
        setShowProgress(false)
        setProgress(0)
        setProgressStats({ elapsed: '00:00:00', remaining: '--:--:--' })
        setCurrentFileIndex(0)
    }

    const handleStart = async () => {
        if (files.length === 0) return

        setProcessing(true)
        setShowProgress(true)
        setProgress(0)
        setProgressStats({ elapsed: '00:00:00', remaining: '--:--:--' })
        setCurrentFileIndex(1)
        stopSignalRef.current = false

        for (let i = 0; i < files.length; i++) {
            if (stopSignalRef.current) break

            const file = files[i]
            if (file.status === 'done') continue

            setCurrentFileIndex(i + 1)
            setFiles(prev => prev.map(f => f.path === file.path ? { ...f, status: 'processing' } : f))

            await new Promise(r => setTimeout(r, 200))

            if (stopSignalRef.current) break

            const effectiveOutputDir = settings.outputDir === 'Same as Input'
                ? file.path.split('\\').slice(0, -1).join('\\')
                : settings.outputDir

            const result = await window.electron.ipcRenderer.invoke('conversion:start', {
                id: file.path,
                filePath: file.path,
                fileName: file.name,
                ...settings,
                outputDir: effectiveOutputDir,
            })

            if (stopSignalRef.current) break

            if (result.success) {
                setFiles(prev => prev.map(f => f.path === file.path ? { ...f, status: 'done' } : f))
            } else {
                setFiles(prev => prev.map(f => f.path === file.path ? { ...f, status: 'error' } : f))
            }
        }
        setProcessing(false)
        if (!stopSignalRef.current) {
            setProgress(100)
        }
    }

    useEffect(() => {
        const remove = window.electron.ipcRenderer.on('conversion:update', (_, data) => {
            if (data.status === 'progress') {
                setProgress(data.percent * 100)
                if (data.elapsed) setProgressStats(p => ({ ...p, elapsed: data.elapsed }))
                if (data.remaining) setProgressStats(p => ({ ...p, remaining: data.remaining }))
            }
        })
        return () => remove()
    }, [])

    return (
        <div className="p-4 flex flex-col max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold mb-4 text-green-400">Image Converter</h2>

            {/* Drag & Drop Area */}
            <div
                onClick={handleAddFiles}
                className="w-full h-32 bg-surface rounded-2xl border-2 border-dashed border-white/10 hover:border-green-500/50 hover:bg-white/5 transition-all cursor-pointer flex flex-col items-center justify-center group mb-4"
            >
                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <h3 className="text-lg font-medium text-white mb-1">Drag & Drop Images Here</h3>
                <p className="text-gray-500 text-sm">or click to browse</p>
            </div>

            {/* Harmonized Settings & Controls */}
            <div className="bg-surface border border-white/5 rounded-xl p-4 mb-1 space-y-4 shadow-lg shadow-black/20">
                {/* Row 1: Format & Quality */}
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex-1 min-w-[140px] relative group">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block ml-1">Output Format</label>
                        <div className="relative">
                            <select
                                value={settings.format}
                                onChange={(e) => setSettings(p => ({ ...p, format: e.target.value }))}
                                className="w-full bg-black/20 hover:bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-10 text-sm font-medium text-white shadow-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none appearance-none transition-all cursor-pointer [&>option]:bg-surface [&>option]:text-white"
                            >
                                <option value="png">PNG (Lossless)</option>
                                <option value="jpg">JPEG (Photo)</option>
                                <option value="webp">WEBP (Modern)</option>
                                <option value="bmp">BMP (Bitmap)</option>
                                <option value="tiff">TIFF (Print)</option>
                                <option value="gif">GIF (Simple)</option>
                                <option value="ico">ICO (Icon)</option>
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 group-hover:text-green-500 transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 min-w-[140px] relative group">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block ml-1">Quality</label>
                        <div className="relative">
                            <select
                                value={settings.quality}
                                onChange={(e) => setSettings(p => ({ ...p, quality: e.target.value }))}
                                className="w-full bg-black/20 hover:bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-10 text-sm font-medium text-white shadow-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none appearance-none transition-all cursor-pointer [&>option]:bg-surface [&>option]:text-white"
                            >
                                <option value="100">100% (Best)</option>
                                <option value="90">90% (Very High)</option>
                                <option value="80">80% (High)</option>
                                <option value="70">70% (Good)</option>
                                <option value="60">60% (Medium)</option>
                                <option value="50">50% (Low)</option>
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 group-hover:text-green-500 transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Row 2: Output Folder */}
                <div className="flex flex-col space-y-2 w-full">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider ml-1">Output Folder</label>
                    <div
                        onClick={handleSelectOutputFolder}
                        className="flex items-center w-full bg-black/20 hover:bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 cursor-pointer group transition-colors"
                    >
                        <svg className="w-4 h-4 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                        <span className="text-sm font-medium text-gray-400 group-hover:text-gray-200 truncate flex-1">{settings.outputDir}</span>
                    </div>
                </div>

                {/* Row 3: Start Batch Button (Full Width) */}
                <button
                    onClick={handleStart}
                    disabled={processing || files.length === 0}
                    className="h-12 w-full bg-green-500 hover:bg-green-400 text-black font-bold rounded-lg shadow-lg shadow-green-500/20 active:scale-[0.99] transition-all text-sm uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                    {processing ? (
                        <>
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span>Processing...</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                            <span>Start Image Batch</span>
                        </>
                    )}
                </button>
            </div>

            {/* Banner Ad - Horizontal */}
            <div className="w-full flex justify-center mb-4">
                <AdBanner
                    adKey="321461afbf5428035e0b859677a0a974"
                    width={468}
                    height={60}
                />
            </div>

            {/* File List */}
            <div className="flex-1 space-y-4 pb-20">
                {files.map((file, i) => (
                    <div key={i} className="group bg-surface hover:bg-white/5 border border-white/5 rounded-xl p-4 flex items-center animate-in fade-in duration-300">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 ${file.status === 'done' ? 'bg-green-500/10 text-green-400' : 'bg-green-500/10 text-green-500'}`}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-white truncate">{file.name}</h4>
                            <p className="text-xs text-gray-500">{file.status === 'pending' ? 'Pending - Waiting...' : file.status === 'processing' ? 'Processing...' : 'Completed'}</p>
                        </div>

                        {file.status === 'pending' && <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-600 hover:text-red-400 p-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>}
                        {file.status === 'done' && <div className="text-green-400"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>}
                    </div>
                ))}
                {files.length === 0 && (
                    <div className="py-12 flex flex-col items-center justify-center text-gray-600 space-y-4">
                        <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="text-sm">No images added yet</p>
                    </div>
                )}
            </div>

            {/* Processing Bar */}
            {showProgress && (
                <ProcessingBar
                    total={files.length}
                    current={currentFileIndex}
                    progress={progress}
                    elapsed={progressStats.elapsed}
                    remaining={progressStats.remaining}
                    completed={!processing && progress === 100}
                    onClose={handleCloseProgress}
                    onStop={handleStop}
                />
            )}
        </div>
    )
}
