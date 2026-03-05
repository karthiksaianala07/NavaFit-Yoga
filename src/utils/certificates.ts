import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { createClient } from '@/utils/supabase/server'

export async function generateAndUploadCertificate(userId: string, courseId: string, studentName: string, courseTitle: string) {
    const supabase = await createClient()

    // Create a new PDFDocument
    const pdfDoc = await PDFDocument.create()
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

    // Add a page
    const page = pdfDoc.addPage([600, 400])
    const { width, height } = page.getSize()

    // Draw border
    page.drawRectangle({
        x: 20,
        y: 20,
        width: width - 40,
        height: height - 40,
        borderColor: rgb(0.698, 0.675, 0.533), // Sage Green (#B2AC88)
        borderWidth: 5,
    })

    // Add text contents
    page.drawText('Certificate of Completion', {
        x: width / 2 - 130,
        y: height - 80,
        size: 24,
        font: boldFont,
        color: rgb(0.1, 0.1, 0.1),
    })

    page.drawText('This is proudly presented to', {
        x: width / 2 - 90,
        y: height - 130,
        size: 14,
        font,
        color: rgb(0.4, 0.4, 0.4),
    })

    page.drawText(studentName, {
        x: width / 2 - (studentName.length * 6), // Rough center alignment
        y: height - 180,
        size: 28,
        font: boldFont,
        color: rgb(0.698, 0.675, 0.533), // Sage Green
    })

    page.drawText('For successfully completing the course:', {
        x: width / 2 - 110,
        y: height - 230,
        size: 14,
        font,
        color: rgb(0.4, 0.4, 0.4),
    })

    page.drawText(courseTitle, {
        x: width / 2 - (courseTitle.length * 5), // Rough center alignment
        y: height - 270,
        size: 20,
        font: boldFont,
        color: rgb(0.1, 0.1, 0.1),
    })

    const dateStr = new Date().toLocaleDateString()
    page.drawText(`Date: ${dateStr}`, {
        x: width / 2 - 40,
        y: height - 330,
        size: 14,
        font,
        color: rgb(0.4, 0.4, 0.4),
    })

    page.drawText('NavaFit Yoga', {
        x: width - 150,
        y: 50,
        size: 18,
        font: boldFont,
        color: rgb(0.902, 0.902, 0.980), // Lavender
    })

    // Serialize the PDFDocument to bytes
    const pdfBytes = await pdfDoc.save()

    // Upload to Supabase Storage
    const fileName = `certificates/${courseId}_${userId}_${Date.now()}.pdf`

    const { data: uploadData, error: uploadError } = await supabase.storage
        .from('certificates-pdf')
        .upload(fileName, pdfBytes, {
            contentType: 'application/pdf',
            upsert: false
        })

    if (uploadError) {
        console.error('Error uploading certificate:', uploadError)
        return null
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
        .from('certificates-pdf')
        .getPublicUrl(fileName)

    // Insert record to certificates table
    const { error: dbError } = await supabase.from('certificates').insert({
        user_id: userId,
        course_id: courseId,
        certificate_url: publicUrl,
    })

    if (dbError) {
        console.error('Error inserting cert record:', dbError)
    }

    return publicUrl
}
