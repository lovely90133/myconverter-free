import React from 'react'
import { createPortal } from 'react-dom'
import { AdBanner } from './AdBanner'

export function ProcessingBar({ total, current, progress, elapsed = '00:00:00', remaining = '--:--:--', onClose, onStop, completed }) {
    if (total === 0) return null

    return createPortal(
        <div className="fixed bottom-6 right-6 w-[340px] bg-surface border border-white/10 rounded-xl shadow-2xl p-4 animate-in slide-in-from-bottom-10 fade-in duration-300 z-50">
            {/* Banner Ad - 300x250 */}
            <div className="w-full flex justify-center mb-4">
                <AdBanner
                    adKey="d573dcb3d46df74a397b72f5f7c75931"
                    width={300}
                    height={250}
                />
            </div>

            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${completed ? 'bg-green-500/20' : 'bg-primary/20'}`}>
                        {completed ? (
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        ) : (
                            <svg className="w-5 h-5 text-primary animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        )}
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-sm">{completed ? 'Conversion Completed' : `Processing ${current} of ${total}`}</h4>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">
                            {completed
                                ? 'All files processed successfully'
                                : `Time: ${elapsed}${remaining && remaining !== '--:--:--' ? ` / ${remaining}` : ''} • ${Math.round(progress)}%`
                            }
                        </p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    {!completed && onStop && (
                        <button onClick={onStop} className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold rounded-lg transition-colors border border-red-500/20">
                            STOP
                        </button>
                    )}
                    {(completed || onClose) && (
                        <button onClick={onClose} className={`text-gray-500 hover:text-white transition-colors ${!completed ? 'opacity-0 pointer-events-none' : ''}`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    )}
                </div>
            </div>

            <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                <div
                    className={`h-full transition-all duration-300 ease-out ${completed ? 'bg-green-500' : 'bg-primary'}`}
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>,
        document.body
    )
}
