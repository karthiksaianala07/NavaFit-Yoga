const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

async function test() {
    try {
        const studentName = "Jane Doe";
        const courseName = "Yoga Basics";
        const pdfDoc = await PDFDocument.create()
        const page = pdfDoc.addPage([841.89, 595.28]) // A4 Landscape

        const fontRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman)
        const fontRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
        const fontRomanItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic)
        const fontHelvetica = await pdfDoc.embedFont(StandardFonts.Helvetica)

        const { width, height } = page.getSize()

        // Background Color (Beige)
        page.drawRectangle({
            x: 0, y: 0, width, height,
            color: rgb(0.96, 0.95, 0.93)
        })

        // Inner Border
        page.drawRectangle({
            x: 30, y: 30, width: width - 60, height: height - 60,
            borderColor: rgb(0.51, 0.58, 0.53),
            borderWidth: 4,
            color: rgb(0.96, 0.95, 0.93)
        })
        page.drawRectangle({
            x: 38, y: 38, width: width - 76, height: height - 76,
            borderColor: rgb(0.51, 0.58, 0.53),
            borderWidth: 1
        })

        // Header
        const titleText = 'NAVA FIT YOGA STUDIO'
        page.drawText(titleText, {
            x: width / 2 - fontRomanBold.widthOfTextAtSize(titleText, 28) / 2,
            y: height - 120, size: 28, font: fontRomanBold, color: rgb(0.51, 0.58, 0.53)
        })

        console.log("PDF Drawn Successfully!");

        const pdfBytes = await pdfDoc.save()
        const pdfBuffer = Buffer.from(pdfBytes)
        console.log("PDF Saved! Buffer size:", pdfBuffer.length);

    } catch (e) {
        console.error("FAILED:", e);
    }
}
test();
