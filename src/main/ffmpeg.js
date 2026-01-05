import { spawn } from 'child_process'
import { log } from './logger'
import ffmpeg from 'fluent-ffmpeg'
import ffmpegPath from 'ffmpeg-static'
import { BrowserWindow, app } from 'electron'
import path from 'path'
import fs from 'fs'

// Configure ffmpeg path
// Configure ffmpeg path
let finalFfmpegPath = ffmpegPath.replace('app.asar', 'app.asar.unpacked');

// In production, if the replacement didn't work or file doesn't exist, try to find it manually
if (app.isPackaged) {
    if (!fs.existsSync(finalFfmpegPath)) {
        log(`FFmpeg not found at default unpacked path: ${finalFfmpegPath}`);

        // Try to construct path relative to resources
        // Standard electron-builder unpack structure: resources/app.asar.unpacked/node_modules/ffmpeg-static/bin/win32/x64/ffmpeg.exe
        // ffmpeg-static usually puts binaries in a specific structure. 
        // We'll try to find it in the node_modules of the unpacked asar.

        const platform = process.platform;
        const arch = process.arch;

        const possiblePaths = [
            path.join(process.resourcesPath, 'ffmpeg.exe'), // ExtraResources custom path
            path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'ffmpeg-static', 'ffmpeg.exe'), // Root node_modules
            path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'ffmpeg-static', 'bin', platform, arch, 'ffmpeg.exe'), // Standard structure
            path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'ffmpeg-static', 'bin', 'win32', 'x64', 'ffmpeg.exe'), // Hardcoded win/x64
            finalFfmpegPath // Include original just in case
        ];

        for (const p of possiblePaths) {
            if (fs.existsSync(p)) {
                finalFfmpegPath = p;
                log(`Found FFmpeg at: ${finalFfmpegPath}`);
                break;
            }
        }
    }
}

if (fs.existsSync(finalFfmpegPath)) {
    ffmpeg.setFfmpegPath(finalFfmpegPath);
    log(`FFmpeg Path Configured and Verified: ${finalFfmpegPath}`);
} else {
    log(`CRITICAL: FFmpeg binary NOT found. Searched at: ${finalFfmpegPath} and others.`);
    // Fallback to original just to try
    ffmpeg.setFfmpegPath(ffmpegPath);
}

const activeJobs = new Map()
let cachedHwAccel = null

// File type detection constants
const VIDEO_EXTENSIONS = ['mp4', 'mkv', 'avi', 'mov', 'webm', 'wmv', 'flv', 'm4v']
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tiff']
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a', 'wma', 'aiff']

// Detect file type from input path
function detectFileType(filePath) {
    const ext = filePath.split('.').pop().toLowerCase()
    if (VIDEO_EXTENSIONS.includes(ext)) return 'video'
    if (IMAGE_EXTENSIONS.includes(ext)) return 'image'
    if (AUDIO_EXTENSIONS.includes(ext)) return 'audio'
    return 'unknown'
}

export async function getHardwareAcceleration() {
    if (cachedHwAccel) return cachedHwAccel

    const systems = [
        { codec: 'h264_nvenc', type: 'cuda', device: '0' },
        { codec: 'h264_amf', type: 'amf', device: null },
        { codec: 'h264_qsv', type: 'qsv', device: null }
    ]

    for (const sys of systems) {
        try {
            const isAvailable = await checkEncoder(sys.codec)
            if (isAvailable) {
                console.log(`Hardware acceleration detected: ${sys.codec} (${sys.type})`)
                cachedHwAccel = sys
                return cachedHwAccel
            }
        } catch (e) {
            console.log(`Encoder check failed for ${sys.codec}: ${e}`)
        }
    }

    console.log("No hardware acceleration detected. Using CPU.")
    cachedHwAccel = null
    return null
}

function checkEncoder(codec) {
    return new Promise((resolve) => {
        // ffmpeg -v error -f lavfi -i nullsrc -c:v codec -frames:v 1 -f null -
        const args = [
            '-v', 'error',
            '-f', 'lavfi', '-i', 'nullsrc',
            '-c:v', codec, '-frames:v', '1',
            '-f', 'null', '-'
        ]

        // Spawn ffmpeg directly to check return code
        const child = spawn(finalFfmpegPath, args)
        log(`Spawned check encoder: ${finalFfmpegPath} ${args.join(' ')}`);

        child.on('close', (code) => {
            log(`Check encoder closed with code: ${code}`);
            resolve(code === 0)
        })

        child.on('error', (err) => {
            log(`Check encoder failed to spawn: ${err.message}`);
            resolve(false)
        })
    })
}

function parseDuration(durationStr) {
    if (!durationStr) return 0;
    const parts = durationStr.split(':');
    if (parts.length === 3) {
        return (+parts[0]) * 3600 + (+parts[1]) * 60 + (+parts[2]);
    }
    return 0;
}

function getUniquePath(dir, base, ext) {
    let finalPath = path.join(dir, `${base}.${ext}`)
    let counter = 1
    while (fs.existsSync(finalPath)) {
        finalPath = path.join(dir, `${base} (${counter}).${ext}`)
        counter++
    }
    return finalPath
}

export function startConversion(job) {
    return new Promise(async (resolve, reject) => {
        log(`startConversion called for job: ${JSON.stringify(job)}`);
        const { id, filePath, outputDir, format, preset, quality, speedLevel } = job

        // Detect input file type for compression mode
        const inputFileType = detectFileType(filePath)
        const inputExt = path.extname(filePath).slice(1).toLowerCase()
        const inputBaseName = path.parse(filePath).name

        // Determine output format early
        let outputFormat = format
        if (!outputFormat || outputFormat === 'auto' || outputFormat === 'same') {
            outputFormat = inputExt
        }

        // Mode Detection
        const isVideo = inputFileType === 'video' || VIDEO_EXTENSIONS.includes(outputFormat)
        const isImage = inputFileType === 'image' || IMAGE_EXTENSIONS.includes(outputFormat)
        const isAudio = inputFileType === 'audio' || AUDIO_EXTENSIONS.includes(outputFormat)
        const isAudioExtraction = inputFileType === 'video' && isAudio

        // Determine Feature Name for folder organization
        let featureName = 'Converted Files'
        if (isAudioExtraction) featureName = 'Extracted Audio'
        else if (isVideo) featureName = 'Converted Videos'
        else if (isAudio) featureName = 'Converted Audio'
        else if (isImage) featureName = 'Converted Images'

        let finalOutputDir = outputDir
        if (!finalOutputDir || finalOutputDir === 'Same as Input') {
            finalOutputDir = path.join(path.dirname(filePath), featureName)
        }

        // Ensure directory exists
        if (!fs.existsSync(finalOutputDir)) {
            fs.mkdirSync(finalOutputDir, { recursive: true })
        }

        // Handle naming suffix
        const suffix = isAudioExtraction ? '_extracted' : '_processed'

        const outputPath = getUniquePath(finalOutputDir, `${inputBaseName}${suffix}`, outputFormat)

        log(`Starting conversion: ${id} -> ${outputPath}`);
        log(`Params: InputType=${inputFileType}, Format=${outputFormat}, Quality=${quality}`);

        // Note: fluent-ffmpeg requires ffprobe binary for ffmpeg.ffprobe().
        // Since we don't have ffprobe-static, we rely on 'codecData' event for duration.
        let totalDurationSec = 0;

        let hwAccel = null
        if (isVideo || isAudioExtraction) {
            hwAccel = await getHardwareAcceleration()
        }


        // Construct FFmpeg command using fluent-ffmpeg
        const command = ffmpeg(filePath)
        let encoderName = 'default'

        // Audio Bitrate check - handle strings like '192k' or numeric quality values
        const rawQuality = job.quality ? String(job.quality) : '23'
        const isExplicitBitrate = rawQuality.includes('k') || job.bitrate
        const crfValue = isExplicitBitrate ? 23 : parseInt(rawQuality)

        if (isVideo && !isAudioExtraction) {
            if (hwAccel) {
                // Add device and hwaccel options
                const hwOptions = [
                    '-hwaccel', hwAccel.type,
                    // '-hwaccel_output_format', hwAccel.type, // REMOVED: Causes crash with software filters (scale)
                    '-thread_queue_size', '1024' // Buffer input to keep GPU fed
                ]
                if (hwAccel.device !== null) {
                    hwOptions.push('-hwaccel_device', hwAccel.device)
                }
                command.inputOption(hwOptions)

                encoderName = hwAccel.codec
                command.videoCodec(encoderName)

                // Specific Encoder Presets
                if (encoderName.includes('nvenc')) {
                    if (job.fastMode) {
                        // Fastest NVENC settings
                        command.outputOptions(['-preset p1', '-rc constqp', `-qp ${crfValue}`, '-pix_fmt yuv420p'])
                    } else {
                        // Fast but balanced quality
                        command.outputOptions(['-preset p4', '-rc constqp', `-qp ${crfValue}`, '-pix_fmt yuv420p'])
                    }
                } else if (encoderName.includes('amf')) {
                    if (job.fastMode) {
                        command.outputOptions(['-usage lowlatency', '-quality speed', '-pix_fmt yuv420p'])
                    } else {
                        command.outputOptions(['-usage transcoding', '-quality balanced', '-pix_fmt yuv420p'])
                    }
                } else if (encoderName.includes('qsv')) {
                    if (job.fastMode) {
                        command.outputOptions([`-global_quality ${crfValue + 5}`, '-preset veryfast', '-pix_fmt yuv420p'])
                    } else {
                        command.outputOptions([`-global_quality ${crfValue}`, '-preset fast', '-pix_fmt yuv420p'])
                    }
                }
            } else {
                // CPU Fallback - use FAST preset by default for better speed
                command.videoCodec('libx264')
                if (job.fastMode) {
                    // Ultra fast CPU encoding
                    command.outputOptions(['-preset ultrafast', `-crf ${crfValue + 5}`, '-pix_fmt yuv420p'])
                } else {
                    // Fast preset (was 'medium', now 'fast' for better speed)
                    command.outputOptions(['-preset fast', `-crf ${crfValue}`, '-pix_fmt yuv420p'])
                }
                encoderName = 'libx264 (CPU)'
            }

            // Resolution handling - use job.resolution if available, fallback to preset
            const resolutionSetting = job.resolution || preset
            if (resolutionSetting === '4k') command.size('3840x2160')
            if (resolutionSetting === '2k') command.size('2560x1440')
            if (resolutionSetting === '1080p') command.size('1920x1080')
            if (resolutionSetting === '720p') command.size('1280x720')
            if (resolutionSetting === '480p') command.size('854x480')
        } else if (isAudioExtraction && hwAccel) {
            // Use HW Accel for DECODING the video during audio extraction
            const hwOptions = [
                '-hwaccel', hwAccel.type,
                // '-hwaccel_output_format', hwAccel.type, 
                '-thread_queue_size', '1024'
            ]
            if (hwAccel.device !== null) {
                hwOptions.push('-hwaccel_device', hwAccel.device)
            }
            command.inputOption(hwOptions)
            log(`GPU Decoding enabled for Audio Extraction using: ${hwAccel.type} (zero-copy enabled)`)
        }

        // Audio Compression / Extraction
        if (isAudio) {
            command.noVideo()

            // Map quality setting to audio bitrate IF not already an explicit bitrate
            let audioBitrate = '192k'
            if (isExplicitBitrate) {
                audioBitrate = job.bitrate || rawQuality
            } else {
                if (crfValue <= 18) audioBitrate = '320k'
                else if (crfValue <= 23) audioBitrate = '256k'
                else if (crfValue <= 28) audioBitrate = '192k'
                else if (crfValue <= 35) audioBitrate = '128k'
                else audioBitrate = '64k'
            }

            command.audioBitrate(audioBitrate)
            encoderName = (isAudioExtraction ? 'GPU Decoded -> ' : '') + `Audio (${audioBitrate})`
            log(`${isAudioExtraction ? 'Extraction' : 'Compression'}: bitrate=${audioBitrate}`)
        }

        // Image Compression
        if (isImage) {
            // Map quality to JPEG/WebP quality (1-100, higher = better)
            // CRF 18 -> 95, 23 -> 85, 28 -> 70, 35 -> 50, 42 -> 30
            let imageQuality = 70
            if (crfValue <= 18) imageQuality = 95
            else if (crfValue <= 23) imageQuality = 85
            else if (crfValue <= 28) imageQuality = 70
            else if (crfValue <= 35) imageQuality = 50
            else imageQuality = 30

            // Apply quality for JPEG/WebP
            if (['jpg', 'jpeg'].includes(outputFormat)) {
                command.outputOptions([`-q:v ${Math.round((100 - imageQuality) / 3)}`]) // FFmpeg uses 2-31 scale for JPEG
            } else if (outputFormat === 'webp') {
                command.outputOptions([`-quality ${imageQuality}`])
            } else if (outputFormat === 'png') {
                // PNG is lossless, use compression level (0-9)
                command.outputOptions([`-compression_level ${Math.round((100 - imageQuality) / 10)}`])
            }

            // Resolution handling for images
            const resolutionSetting = job.resolution || preset
            if (resolutionSetting === '1080p') command.size('1920x?')
            if (resolutionSetting === '720p') command.size('1280x?')
            if (resolutionSetting === '480p') command.size('854x?')

            encoderName = `Image (q=${imageQuality})`
            log(`Image compression: quality=${imageQuality}, resolution=${resolutionSetting || 'original'}`)
        }

        // START TIME CAPTURE
        const startTime = Date.now()

        command
            .output(outputPath)
            .on('start', (cmdLine) => {
                console.log('Spawned Ffmpeg: ' + cmdLine)
                log('Spawned Ffmpeg: ' + cmdLine)
                notifyRenderer(id, 'start', { command: cmdLine, encoder: encoderName })
            })
            .on('codecData', (data) => {
                // Capture duration from the stream metadata
                // Images usually don't have duration, so this might skip for images
                if (data && data.duration) {
                    totalDurationSec = parseDuration(data.duration);
                    log(`Metadata loaded. Duration: ${totalDurationSec}s`);
                }
            })
            .on('progress', (progress) => {
                // Image conversion often finishes instantly without progress events,
                // or just one 'frame=1' event.

                let p = progress.percent

                // Manual fallback calculation if percent is missing
                let processedSeconds = 0
                if (progress.timemark) {
                    processedSeconds = parseDuration(progress.timemark);
                }

                if ((typeof p !== 'number' || isNaN(p) || p === 0) && totalDurationSec > 0) {
                    p = (processedSeconds / totalDurationSec) * 100
                    // log(`Calculated progress manually: ${processedSeconds} / ${totalDurationSec} = ${p}%`);
                }

                if (typeof p !== 'number' || isNaN(p)) p = 0
                if (p < 0) p = 0
                if (p > 100) p = 100

                // For images, force some progress if we see activity
                if (isImage && p === 0) {
                    p = 50 // Show some activity for instant jobs
                }

                // --- Simple Time Calculation (Requested Fix) ---
                // Elapsed Time: Wall-clock time from Date.now()
                const elapsedMillis = Date.now() - startTime
                const elapsedSeconds = elapsedMillis / 1000

                const formatTime = (totalSeconds) => {
                    if (totalSeconds < 0) return '00:00:00'
                    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0')
                    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0')
                    const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0')
                    return `${h}:${m}:${s}`
                }

                const elapsedFormatted = formatTime(elapsedSeconds)

                // Logging occasional progress to debug log
                if (Math.round(p) % 10 === 0) {
                    log(`Progress: ${p.toFixed(2)}% | Time: ${elapsedFormatted}`)
                }

                // Send only elapsed (and percent) to renderer. 
                notifyRenderer(id, 'progress', {
                    percent: p / 100,
                    elapsed: elapsedFormatted
                })
            })
            .on('end', () => {
                // Ensure we send 100% on completion
                notifyRenderer(id, 'progress', { percent: 1, elapsed: '00:00:00' }) // Optional: final generic update
                notifyRenderer(id, 'complete')
                activeJobs.delete(id)
                resolve()
            })
            .on('error', (err) => {
                console.error('Error ' + id + ': ' + err.message)
                log('Error ' + id + ': ' + err.message)
                notifyRenderer(id, 'error', { message: err.message })
                activeJobs.delete(id)
                reject(err)
            })

        command.outputOptions(['-threads', '0']) // Maximize CPU parallelism for non-GPU parts
        command.run()
        activeJobs.set(id, command)
    })
}

export function cancelConversion(jobId) {
    if (activeJobs.has(jobId)) {
        const command = activeJobs.get(jobId)
        command.kill()
        activeJobs.delete(jobId)
    }
}

function notifyRenderer(jobId, status, data = {}) {
    const windows = BrowserWindow.getAllWindows()
    if (windows.length > 0) {
        if (!windows[0].isDestroyed()) {
            windows[0].webContents.send('conversion:update', { jobId, status, ...data })
        }
    }
}
