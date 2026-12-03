package ml.seneprime.app.util

import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import androidx.core.content.FileProvider
import ml.seneprime.app.model.CertificateData
import java.io.File
import java.io.FileOutputStream

object PdfCertificateGenerator {
    val QR_MATRIX = listOf(
        listOf(1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1),
        listOf(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1),
        listOf(1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1),
        listOf(1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1),
        listOf(1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1),
        listOf(1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1),
        listOf(1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1),
        listOf(0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0),
        listOf(1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1),
        listOf(0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 1),
        listOf(1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0),
        listOf(0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1),
        listOf(1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1),
        listOf(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0),
        listOf(1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1),
        listOf(1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1),
        listOf(1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1)
    )

    fun generateAndSharePdf(context: Context, data: CertificateData): Boolean {
        return try {
            // A4 Landscape in 72 dpi points: 842 x 595
            val doc = PdfDocument()
            val pageInfo = PdfDocument.PageInfo.Builder(842, 595, 1).create()
            val page = doc.startPage(pageInfo)
            val canvas: Canvas = page.canvas

            val whitePaint = Paint().apply { color = Color.WHITE }
            canvas.drawRect(0f, 0f, 842f, 595f, whitePaint)

            val emeraldStroke = Paint().apply {
                color = Color.rgb(5, 150, 105)
                style = Paint.Style.STROKE
                strokeWidth = 5f
            }
            canvas.drawRect(24f, 24f, 818f, 571f, emeraldStroke)

            val amberStroke = Paint().apply {
                color = Color.rgb(217, 119, 6)
                style = Paint.Style.STROKE
                strokeWidth = 1.5f
            }
            canvas.drawRect(34f, 34f, 808f, 561f, amberStroke)

            val mutedPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(100, 116, 139)
                textSize = 11f
                textAlign = Paint.Align.CENTER
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText("RÉPUBLIQUE DU MALI - MINISTÈRE DE L'AGRICULTURE & DU DÉVELOPPEMENT RURAL", 421f, 64f, mutedPaint)
            canvas.drawText("SENEPRIME AGRI-INVEST CAPITAL - PLATEFORME AGRÉÉE UEMOA", 421f, 80f, mutedPaint)

            val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(15, 23, 42)
                textSize = 24f
                textAlign = Paint.Align.CENTER
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText("CERTIFICAT D'ACTIONNARIAT AGRICOLE", 421f, 118f, titlePaint)

            val subTitlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(5, 150, 105)
                textSize = 12f
                textAlign = Paint.Align.CENTER
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText("TITRE DE PARTICIPATION & GARANTIE FONCIÈRE NUMÉROTÉE", 421f, 138f, subTitlePaint)

            val metaPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(100, 116, 139)
                textSize = 10f
            }
            canvas.drawText("Certificat N° : ${data.certificateNumber}", 56f, 168f, metaPaint)
            canvas.drawText("Date d'émission : ${data.date}", 630f, 168f, metaPaint)

            val linePaint = Paint().apply {
                color = Color.rgb(226, 232, 240)
                strokeWidth = 1.5f
            }
            canvas.drawLine(56f, 178f, 786f, 178f, linePaint)

            val bodyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(15, 23, 42)
                textSize = 12f
            }
            canvas.drawText("Par la présente, la société d'investissement SenePrime ML atteste que l'actionnaire ci-dessous :", 56f, 204f, bodyPaint)

            val boxBg = Paint().apply { color = Color.rgb(248, 250, 252) }
            canvas.drawRect(56f, 216f, 786f, 272f, boxBg)
            val boldDark = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(15, 23, 42)
                textSize = 14f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText(data.investorName, 70f, 238f, boldDark)
            canvas.drawText("Identifiant Juridique (CNI / NINA / Passeport) : ${data.investorDocId}", 70f, 258f, metaPaint)

            canvas.drawText("détient régulièrement des parts d'investissement agricole productif dans l'exploitation :", 56f, 298f, bodyPaint)

            val greenBg = Paint().apply { color = Color.rgb(236, 253, 245) }
            canvas.drawRect(56f, 310f, 786f, 405f, greenBg)
            val projTitlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(4, 120, 87)
                textSize = 14f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText(data.projectName, 70f, 334f, projTitlePaint)
            canvas.drawText("Localisation : ${data.projectRegion}  |  Réf. Cadastre : ${data.cadastralRef}", 70f, 356f, bodyPaint)
            canvas.drawText("Nombre de parts : ${data.shares} Part(s)  |  Capital investi : ${Formatters.formatFCFA(data.amountXof)}", 70f, 376f, bodyPaint)
            canvas.drawText(
                "Dividendes nets projetés : +${Formatters.formatFCFA(data.expectedReturnXof - data.amountXof)} (+${data.roiPercent}%)  |  Maturité : ${data.maturityDate}",
                70f,
                395f,
                bodyPaint
            )

            canvas.drawText("GARANTIE JURIDIQUE : ${data.guaranteeType}", 56f, 434f, boldDark)
            canvas.drawText("Fonds cantonnés sous séquestre notarié UEMOA avec couverture mutuelle Takaful 100% Halal.", 56f, 452f, metaPaint)

            // Draw QR Block on Bottom Left
            val cellSize = 4f
            val qrOriginX = 56f
            val qrOriginY = 474f
            val qrPaint = Paint().apply { color = Color.rgb(15, 23, 42) }
            QR_MATRIX.forEachIndexed { r, row ->
                row.forEachIndexed { c, cell ->
                    if (cell == 1) {
                        canvas.drawRect(
                            qrOriginX + c * cellSize,
                            qrOriginY + r * cellSize,
                            qrOriginX + (c + 1) * cellSize,
                            qrOriginY + (r + 1) * cellSize,
                            qrPaint
                        )
                    }
                }
            }

            canvas.drawText("Directeur des Opérations", 180f, 495f, boldDark)
            canvas.drawText("${data.managerName} [Signature Certifiée ✓]", 180f, 514f, metaPaint)

            canvas.drawText("Direction Juridique SenePrime Capital", 440f, 495f, boldDark)
            canvas.drawText("Me. Oumar Traoré [Sceau Notarié UEMOA ✓]", 440f, 514f, metaPaint)

            // Circular stamp bottom right
            canvas.drawCircle(735f, 502f, 38f, amberStroke)
            val stampPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = Color.rgb(217, 119, 6)
                textSize = 8.5f
                textAlign = Paint.Align.CENTER
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText("SENEPRIME", 735f, 494f, stampPaint)
            canvas.drawText("CERTIFIÉ CONFORME", 735f, 506f, stampPaint)
            canvas.drawText("BAMAKO - MALI", 735f, 518f, stampPaint)

            doc.finishPage(page)

            val dir = File(context.cacheDir, "certificates").apply { mkdirs() }
            val outFile = File(dir, "Certificat-${data.certificateNumber}.pdf")
            FileOutputStream(outFile).use { fos ->
                doc.writeTo(fos)
            }
            doc.close()

            val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", outFile)
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "application/pdf"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, "Certificat SenePrime ML - ${data.certificateNumber}")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(Intent.createChooser(shareIntent, "Exporter le Certificat PDF"))
            true
        } catch (_: Exception) {
            false
        }
    }
}
