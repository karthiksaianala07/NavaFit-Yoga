'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ADMIN_EMAILS } from '@/lib/constants'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import fs from 'fs'
import path from 'path'

export async function issueCertificate(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user?.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        return redirect('/dashboard')
    }

    const email = (formData.get('email') as string).trim().toLowerCase()
    const course_id = formData.get('course_id') as string

    if (!email || !course_id) {
        return redirect('/admin/certificates?message=Email and Course ID are required.')
    }

    // 1. Validate User
    const { data: studentId, error: studentError } = await supabase.rpc('get_user_id_by_email', {
        lookup_email: email
    })

    if (studentError || !studentId) {
        return redirect('/admin/certificates?message=User not found. Ensure they have signed in at least once.')
    }

    // Fetch the Student's Full Name from Profiles
    const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', studentId).single()
    const studentName = profile?.full_name || email.split('@')[0]

    // Fetch Course Name
    const { data: course } = await supabase.from('courses').select('title').eq('id', course_id).single()
    const courseName = course?.title || 'Yoga Course'

    let redirectPath = '';

    try {
        // --- 2. Programmatically Generate the PDF ---
        const pdfDoc = await PDFDocument.create()
        const page = pdfDoc.addPage([841.89, 595.28]) // A4 Landscape

        const fontRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman)
        const fontRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
        const fontRomanItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic)
        const fontHelvetica = await pdfDoc.embedFont(StandardFonts.Helvetica)

        const { width, height } = page.getSize()

        // Load and embed images
        const bgImagePath = path.join(process.cwd(), 'public', 'background.jpeg')
        const logoImagePath = path.join(process.cwd(), 'public', 'Logo.jpeg')

        const bgImageBytes = await fs.promises.readFile(bgImagePath)
        const logoImageBytes = await fs.promises.readFile(logoImagePath)

        const bgImage = await pdfDoc.embedJpg(bgImageBytes)
        const logoImage = await pdfDoc.embedJpg(logoImageBytes)

        // Draw the background image to cover the whole A4 page, fading it so it's a watermark
        page.drawImage(bgImage, {
            x: 0, y: 0,
            width: width, height: height,
            opacity: 0.25 // Increased watermark intensity
        })

        // Background Color Overlay (Peach Cream, partially transparent)
        page.drawRectangle({
            x: 0, y: 0, width, height,
            color: rgb(1.0, 0.94, 0.88),
            opacity: 0.55 // Blend the image with the peach cream branding
        })

        // Inner Border (Sage Green)
        page.drawRectangle({
            x: 30, y: 30, width: width - 60, height: height - 60,
            borderColor: rgb(0.51, 0.58, 0.53), // #839488
            borderWidth: 4,
            color: rgb(1.0, 0.94, 0.88),
            opacity: 0.15 // Let background image peek through
        })
        page.drawRectangle({
            x: 38, y: 38, width: width - 76, height: height - 76,
            borderColor: rgb(0.51, 0.58, 0.53),
            borderWidth: 1
        })

        // Header Logo
        const logoDims = logoImage.scale(0.12) // Scale down the JPEG logo
        page.drawImage(logoImage, {
            x: width / 2 - logoDims.width / 2,
            y: height - 120, // Positioned at the very top
            width: logoDims.width,
            height: logoDims.height,
            opacity: 0.9
        })

        // Header Text
        const titleText = 'NAVA FIT YOGA STUDIO'
        page.drawText(titleText, {
            x: width / 2 - fontRomanBold.widthOfTextAtSize(titleText, 28) / 2,
            y: height - 155, // Shifted down a bit below the logo
            size: 28,
            font: fontRomanBold,
            color: rgb(0.51, 0.58, 0.53) // Sage Green
        })

        // Subtitle
        const certOfCompletion = 'CERTIFICATE OF COMPLETION'
        page.drawText(certOfCompletion, {
            x: width / 2 - fontHelvetica.widthOfTextAtSize(certOfCompletion, 14) / 2,
            y: height - 200, // Shifted down
            size: 14,
            font: fontHelvetica,
            color: rgb(0.3, 0.3, 0.3),
            lineHeight: 24,
        })

        // "This is proudly presented to"
        const presentedTo = 'This certification is proudly presented to'
        page.drawText(presentedTo, {
            x: width / 2 - fontRomanItalic.widthOfTextAtSize(presentedTo, 18) / 2,
            y: height - 260, // Shifted down
            size: 18,
            font: fontRomanItalic,
            color: rgb(0.4, 0.4, 0.4)
        })

        // Student's Name
        page.drawText(studentName, {
            x: width / 2 - fontRomanBold.widthOfTextAtSize(studentName, 42) / 2,
            y: height - 325, // Shifted down
            size: 42,
            font: fontRomanBold,
            color: rgb(0.51, 0.58, 0.53)
        })

        // Divider Line under Name
        page.drawLine({
            start: { x: width / 2 - 200, y: height - 340 },
            end: { x: width / 2 + 200, y: height - 340 },
            thickness: 1,
            color: rgb(0.8, 0.8, 0.8)
        })

        // "For successfully completing the course:"
        const descriptionPt1 = 'for their exceptional dedication and successful completion of'
        const descriptionPt2 = `the professional training course: ${courseName}`

        page.drawText(descriptionPt1, {
            x: width / 2 - fontRoman.widthOfTextAtSize(descriptionPt1, 16) / 2,
            y: height - 390,
            size: 16,
            font: fontRoman,
            color: rgb(0.3, 0.3, 0.3)
        })

        page.drawText(descriptionPt2, {
            x: width / 2 - fontRomanBold.widthOfTextAtSize(descriptionPt2, 18) / 2,
            y: height - 425,
            size: 18,
            font: fontRomanBold,
            color: rgb(0.2, 0.2, 0.2)
        })

        // Signatures Area
        const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

        // Date Line
        page.drawLine({
            start: { x: 150, y: 70 },
            end: { x: 300, y: 70 },
            thickness: 1,
            color: rgb(0.5, 0.5, 0.5)
        })
        page.drawText('Date Issued', {
            x: 225 - fontHelvetica.widthOfTextAtSize('Date Issued', 10) / 2,
            y: 55, size: 10, font: fontHelvetica, color: rgb(0.4, 0.4, 0.4)
        })
        page.drawText(dateStr, {
            x: 225 - fontRoman.widthOfTextAtSize(dateStr, 14) / 2,
            y: 75, size: 14, font: fontRoman, color: rgb(0.2, 0.2, 0.2)
        })

        // Signature Line
        page.drawLine({
            start: { x: width - 300, y: 70 },
            end: { x: width - 150, y: 70 },
            thickness: 1,
            color: rgb(0.5, 0.5, 0.5)
        })
        page.drawText('Instructor Signature', {
            x: (width - 225) - fontHelvetica.widthOfTextAtSize('Instructor Signature', 10) / 2,
            y: 55, size: 10, font: fontHelvetica, color: rgb(0.4, 0.4, 0.4)
        })
        page.drawText('NavaFit Admin', {
            x: (width - 225) - fontRomanItalic.widthOfTextAtSize('NavaFit Admin', 18) / 2,
            y: 75, size: 18, font: fontRomanItalic, color: rgb(0.51, 0.58, 0.53) // Script-like signature
        })


        // Serialize PDF to Uint8Array
        const pdfBytes = await pdfDoc.save()

        // --- 3. Upload to Supabase Storage ---
        const fileName = `${studentId}_${course_id}_${Date.now()}.pdf`
        const filePath = `issued/${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('certificates-pdf')
            .upload(filePath, pdfBytes, {
                contentType: 'application/pdf',
                upsert: true
            })

        if (uploadError) {
            console.error('PDF Upload Error:', uploadError)
            redirectPath = `/admin/certificates?message=Failed to upload certificate to cloud storage.`
        } else {
            // Get the public URL
            const { data: { publicUrl } } = supabase.storage
                .from('certificates-pdf')
                .getPublicUrl(filePath)

            // --- 4. Database Link via Secure RPC ---
            const { error: issueError } = await supabase.rpc('admin_issue_certificate', {
                p_user_id: studentId,
                p_course_id: course_id,
                p_certificate_url: publicUrl
            })

            if (issueError) {
                redirectPath = `/admin/certificates?message=Failed to link certificate to database: ${encodeURIComponent(issueError.message)}`
            } else {
                redirectPath = `/admin/certificates?message=Certificate successfully generated and issued to ${studentName}!`
            }
        }
    } catch (err: any) {
        console.error('PDF Generation Exception:', err);
        const errMsg = err?.message || String(err);
        redirectPath = `/admin/certificates?message=Internal Error: ${encodeURIComponent(errMsg)}`
    }

    // Call redirect OUTSIDE of the try...catch block to prevent NEXT_REDIRECT swallowing
    if (redirectPath) {
        redirect(redirectPath);
    }
}
