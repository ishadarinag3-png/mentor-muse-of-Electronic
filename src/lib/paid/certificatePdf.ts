// src/lib/paid/certificatePdf.ts
//
// Paid Course Phase T3 — the certificate PDF (PAID-COURSE-PLAN.md §4.4.2).
//
// Generated IN-PROCESS with pdf-lib from a CertificateRecord, in the
// Exam Pack PDF precedent style (src/lib/paid/exampack/examPackPdf.ts):
// the bytes exist only in memory and will be served by the wiring stage
// exclusively through an authenticated route — a certificate is personal
// data, so it is never written to public/ or any statically-served path,
// and no build step emits it as a file.
//
// The face carries exactly what the plan specifies: the learner's name,
// the course title, the completion date, the verify ID, and — printed on
// the certificate itself, not hidden in terms — the line "Certificate of
// completion — not an accredited qualification." (plan §4.4.3).
//
// SERVER-ONLY, like all of src/lib/paid/.

import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { sanitizePdfText } from './exampack/examPackPdf';
import { CERTIFICATE_DISCLAIMER, type CertificateRecord } from './certificates';
import { PAID_COURSE_LESSON_IDS } from './completion';

// Landscape A4 — a certificate reads as a landscape document.
const PAGE_W = 841.89;
const PAGE_H = 595.28;

const INK = rgb(0.11, 0.13, 0.17);
const MUTED = rgb(0.38, 0.42, 0.48);
const PCB_GREEN = rgb(0.078, 0.325, 0.176);
const COPPER = rgb(0.66, 0.34, 0.12);

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** '2026-11-22T…' → '22 November 2026' (UTC, so the printed date never
 *  shifts with the rendering server's timezone). */
export function formatCertificateDate(issuedAt: string): string {
  const d = new Date(issuedAt);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export async function generateCertificatePdf(cert: CertificateRecord): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Certificate of Completion — ${cert.courseTitle} — ${cert.verifyId}`);
  doc.setCreator('Electronics Engineering Mentor — certificate (generated in-process from the issued record)');
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const oblique = await doc.embedFont(StandardFonts.HelveticaOblique);

  const page = doc.addPage([PAGE_W, PAGE_H]);

  // Double border: PCB-green outer, copper inner — the app's bench colours.
  page.drawRectangle({
    x: 24, y: 24, width: PAGE_W - 48, height: PAGE_H - 48,
    borderColor: PCB_GREEN, borderWidth: 2.5,
  });
  page.drawRectangle({
    x: 37, y: 37, width: PAGE_W - 74, height: PAGE_H - 74,
    borderColor: COPPER, borderWidth: 0.75,
  });

  const center = (raw: string, y: number, size: number, font: PDFFont, color: typeof INK) => {
    const text = sanitizePdfText(raw);
    const w = font.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (PAGE_W - w) / 2, y, size, font, color });
    return w;
  };

  // Issuer + title.
  center('ELECTRONICS ENGINEERING MENTOR', PAGE_H - 108, 13, bold, PCB_GREEN);
  center('Certificate of Completion', PAGE_H - 152, 34, bold, INK);
  page.drawLine({
    start: { x: PAGE_W / 2 - 130, y: PAGE_H - 168 },
    end: { x: PAGE_W / 2 + 130, y: PAGE_H - 168 },
    thickness: 1.25,
    color: COPPER,
  });

  // The learner.
  center('This is to certify that', PAGE_H - 205, 12.5, reg, MUTED);
  const nameWidth = center(cert.displayName, PAGE_H - 248, 30, bold, PCB_GREEN);
  page.drawLine({
    start: { x: PAGE_W / 2 - nameWidth / 2 - 24, y: PAGE_H - 258 },
    end: { x: PAGE_W / 2 + nameWidth / 2 + 24, y: PAGE_H - 258 },
    thickness: 0.75,
    color: MUTED,
  });

  // The achievement.
  center('has completed the course', PAGE_H - 292, 12.5, reg, MUTED);
  center(cert.courseTitle, PAGE_H - 326, 21, bold, INK);
  center(
    `All ${PAID_COURSE_LESSON_IDS.length} lessons of the course completed, including a certificate ` +
      'capstone project, with a pass in the course mock test.',
    PAGE_H - 354, 11, reg, INK,
  );

  // Date.
  center(`Awarded on ${formatCertificateDate(cert.issuedAt)}`, PAGE_H - 396, 12.5, reg, INK);

  // Verify block + the honesty line, on the face of the certificate.
  center(`Verify ID: ${cert.verifyId}`, 108, 12.5, bold, INK);
  center(
    `Check this certificate on the public verify page: /verify/${cert.verifyId}`,
    88, 10, reg, MUTED,
  );
  center(`${CERTIFICATE_DISCLAIMER}.`, 62, 10.5, oblique, MUTED);

  return doc.save();
}
