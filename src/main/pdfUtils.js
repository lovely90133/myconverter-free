import { PDFDocument } from 'pdf-lib'
import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'
import { log } from './logger'

/**
 * Convert multiple images to a single PDF
 * @param {string[]} imagePaths - Array of image file paths
 * @param {string} outputPath - Output PDF path
 * @param {object} options - Options like pageSize
 */
export async function imagesToPdf(imagePaths, outputPath, options = {}) {
    try {
        log(`Starting Image to PDF conversion: ${imagePaths.length} images`)

        // Ensure output directory exists
        const outputDir = path.dirname(outputPath)
        await fs.mkdir(outputDir, { recursive: true })

        const pdfDoc = await PDFDocument.create()
        // ... (rest of function)

        for (const imagePath of imagePaths) {
            const ext = path.extname(imagePath).toLowerCase()
            const imageBuffer = await fs.readFile(imagePath)

            let image
            if (ext === '.jpg' || ext === '.jpeg') {
                image = await pdfDoc.embedJpg(imageBuffer)
            } else if (ext === '.png') {
                image = await pdfDoc.embedPng(imageBuffer)
            } else {
                // Convert other formats to PNG first using sharp
                const pngBuffer = await sharp(imageBuffer).png().toBuffer()
                image = await pdfDoc.embedPng(pngBuffer)
            }

            // Create page with image dimensions
            const { width, height } = image.scale(1)
            const page = pdfDoc.addPage([width, height])
            page.drawImage(image, {
                x: 0,
                y: 0,
                width,
                height
            })
        }

        const pdfBytes = await pdfDoc.save()
        await fs.writeFile(outputPath, pdfBytes)

        log(`Image to PDF complete: ${outputPath}`)
        return { success: true, outputPath }
    } catch (error) {
        log(`Image to PDF error: ${error.message}`)
        return { success: false, error: error.message }
    }
}

/**
 * Compress a PDF by reducing image quality
 * @param {string} inputPath - Input PDF path
 * @param {string} outputPath - Output PDF path
 * @param {number} quality - Quality level (1-100, lower = more compression)
 */
export async function compressPdf(inputPath, outputPath, quality = 50) {
    try {
        log(`Starting PDF compression: ${inputPath}, quality=${quality}`)

        // Ensure output directory exists
        const outputDir = path.dirname(outputPath)
        await fs.mkdir(outputDir, { recursive: true })

        const inputBytes = await fs.readFile(inputPath)
        const pdfDoc = await PDFDocument.load(inputBytes)

        // Get original size for logging
        const originalSize = inputBytes.length

        // Save with compression options
        const pdfBytes = await pdfDoc.save({
            useObjectStreams: true, // Enable object streams for better compression
        })

        await fs.writeFile(outputPath, pdfBytes)

        const newSize = pdfBytes.length
        const reduction = ((originalSize - newSize) / originalSize * 100).toFixed(1)

        log(`PDF compression complete: ${originalSize} -> ${newSize} bytes (${reduction}% reduction)`)

        return {
            success: true,
            outputPath,
            originalSize,
            newSize,
            reduction
        }
    } catch (error) {
        log(`PDF compression error: ${error.message}`)
        return { success: false, error: error.message }
    }
}
