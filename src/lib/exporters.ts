"use client";

import { getSlideTheme, getTemplateSpec } from "./templates";
import type { DemoScriptDoc, LessonPlanDoc, PresentationDoc } from "./types";
import { safeFilename, triggerBlobDownload } from "./utils";

/* ─────────────────────────────── DOCX EXPORT ─────────────────────────────── */

export async function exportLessonPlanDocx(doc: LessonPlanDoc): Promise<void> {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = await import("docx");

  const c = doc.content;
  const tpl = getTemplateSpec(c.templateId);

  const metaCell = (label: string, value: string) =>
    new TableCell({
      width: { size: 50, type: WidthType.PERCENTAGE },
      shading: { fill: "F3F8F6", type: ShadingType.CLEAR, color: "auto" },
      margins: { top: 90, bottom: 90, left: 120, right: 120 },
      children: [
        new Paragraph({
          children: [
            new TextRun({ text: `${label}: `, bold: true, color: "2F7D6D", size: 20 }),
            new TextRun({ text: value, color: "2A2522", size: 20 }),
          ],
        }),
      ],
    });

  const children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: "YOURFRIENDLYTURIO • LESSON PLAN",
          bold: true,
          color: "2F7D6D",
          size: 18,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      heading: HeadingLevel.TITLE,
      spacing: { after: 80 },
      children: [new TextRun({ text: doc.title, bold: true, color: "2A2522", size: 36 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `${tpl.name} • ${c.language}`,
          italics: true,
          color: "6D625A",
          size: 20,
        }),
      ],
    }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 4, color: "C7E5DC" },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: "C7E5DC" },
        left: { style: BorderStyle.SINGLE, size: 4, color: "C7E5DC" },
        right: { style: BorderStyle.SINGLE, size: 4, color: "C7E5DC" },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "E5ECE9" },
        insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "E5ECE9" },
      },
      rows: [
        new TableRow({ children: [metaCell("Subject", c.subject), metaCell("Grade Level", c.gradeLevel)] }),
        new TableRow({ children: [metaCell("Quarter / Term", c.quarterOrTerm), metaCell("Duration", `${c.durationMinutes} minutes`)] }),
        new TableRow({ children: [metaCell("Approach", c.instructionalApproach), metaCell("Template", tpl.shortName)] }),
      ],
    }),
    new Paragraph({ spacing: { before: 220, after: 60 }, heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "Learning Competency", bold: true, color: "2F7D6D", size: 24 })] }),
    new Paragraph({ spacing: { after: 140 }, children: [new TextRun({ text: c.learningCompetency, size: 22, color: "2A2522" })] }),
    new Paragraph({ spacing: { before: 120, after: 60 }, heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "Learning Objectives", bold: true, color: "2F7D6D", size: 24 })] }),
    ...c.objectives.map(
      (obj) =>
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 50 },
          children: [new TextRun({ text: obj, size: 22, color: "2A2522" })],
        })
    ),
    new Paragraph({ spacing: { before: 160, after: 60 }, heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "Instructional Materials", bold: true, color: "2F7D6D", size: 24 })] }),
    ...c.materials.map(
      (mat) =>
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: mat, size: 21, color: "2A2522" })],
        })
    ),
    new Paragraph({ spacing: { before: 200, after: 80 }, heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "Lesson Procedures", bold: true, color: "2F7D6D", size: 26 })] }),
  ];

  for (const sec of c.sections) {
    children.push(
      new Paragraph({
        spacing: { before: 140, after: 40 },
        shading: { fill: "FFF6DF", type: ShadingType.CLEAR, color: "auto" },
        children: [
          new TextRun({
            text: `${sec.title}${sec.durationMinutes ? `  (${sec.durationMinutes} min)` : ""}`,
            bold: true,
            color: "2A2522",
            size: 23,
          }),
        ],
      })
    );
    if (sec.subtitle) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [new TextRun({ text: sec.subtitle, italics: true, color: "6D625A", size: 19 })],
        })
      );
    }
    for (const item of sec.items) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [new TextRun({ text: item, size: 21, color: "2A2522" })],
        })
      );
    }
    if (sec.teacherNote) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          indent: { left: 320 },
          children: [
            new TextRun({ text: "Teacher Tip: ", bold: true, italics: true, color: "C96A2E", size: 19 }),
            new TextRun({ text: sec.teacherNote, italics: true, color: "5E5A54", size: 19 }),
          ],
        })
      );
    }
  }

  if (c.weeklyDays && c.weeklyDays.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "Weekly DLL Matrix", bold: true, color: "2F7D6D", size: 24 })],
      }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            children: ["Day", "Focus", "Activity", "Assessment"].map(
              (h) =>
                new TableCell({
                  shading: { fill: "2F7D6D", type: ShadingType.CLEAR, color: "auto" },
                  margins: { top: 80, bottom: 80, left: 100, right: 100 },
                  children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: "FFFFFF", size: 20 })] })],
                })
            ),
          }),
          ...c.weeklyDays.map(
            (d) =>
              new TableRow({
                children: [d.day, d.focus, d.activity, d.assessment].map(
                  (txt) =>
                    new TableCell({
                      margins: { top: 70, bottom: 70, left: 100, right: 100 },
                      children: [new Paragraph({ children: [new TextRun({ text: txt, size: 19 })] })],
                    })
                ),
              })
          ),
        ],
      })
    );
  }

  children.push(
    new Paragraph({ spacing: { before: 180, after: 50 }, children: [new TextRun({ text: "Assessment Notes", bold: true, color: "2F7D6D", size: 22 })] }),
    new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: c.assessmentNotes, size: 21 })] }),
    new Paragraph({ spacing: { before: 100, after: 50 }, children: [new TextRun({ text: "Assignment / Agreement", bold: true, color: "2F7D6D", size: 22 })] }),
    new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: c.assignment, size: 21 })] }),
    new Paragraph({ spacing: { before: 100, after: 50 }, children: [new TextRun({ text: "Teacher Reflection", bold: true, color: "2F7D6D", size: 22 })] }),
    new Paragraph({ spacing: { after: 140 }, children: [new TextRun({ text: c.reflectionPrompt, italics: true, color: "5E5A54", size: 21 })] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200 },
      children: [new TextRun({ text: "Generated with YourFriendlyTurio • Ready for Future Educators", italics: true, color: "9B8F85", size: 17 })],
    })
  );

  const wordDoc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(wordDoc);
  triggerBlobDownload(blob, safeFilename(doc.title, "docx"));
}

export async function exportDemoScriptDocx(doc: DemoScriptDoc): Promise<void> {
  const {
    AlignmentType,
    Document,
    HeadingLevel,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = await import("docx");

  const c = doc.content;
  const wordDoc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: "YOURFRIENDLYTURIO • TEACHING DEMO SCRIPT", bold: true, color: "D15B47", size: 18 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            heading: HeadingLevel.TITLE,
            spacing: { after: 120 },
            children: [new TextRun({ text: doc.title, bold: true, size: 34, color: "2A2522" })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: `${c.subject} • ${c.gradeLevel} • ${c.totalMinutes} Minutes • ${c.teachingStyle}`,
                italics: true,
                color: "6D625A",
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            shading: { fill: "FFECE8", type: ShadingType.CLEAR, color: "auto" },
            spacing: { after: 180 },
            children: [
              new TextRun({ text: "Before You Begin: ", bold: true, color: "B94C38", size: 20 }),
              new TextRun({ text: c.openingAffirmation, italics: true, size: 20 }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: ["Phase / Time", "Teacher Script Cue", "Student Response & Slide Cue"].map(
                  (h) =>
                    new TableCell({
                      shading: { fill: "D15B47", type: ShadingType.CLEAR, color: "auto" },
                      margins: { top: 80, bottom: 80, left: 100, right: 100 },
                      children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: "FFFFFF", size: 20 })] })],
                    })
                ),
              }),
              ...c.phases.map(
                (p) =>
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 22, type: WidthType.PERCENTAGE },
                        margins: { top: 90, bottom: 90, left: 100, right: 100 },
                        children: [
                          new Paragraph({ children: [new TextRun({ text: p.phaseName, bold: true, size: 20 })] }),
                          new Paragraph({ children: [new TextRun({ text: `${p.minutes} min`, color: "D15B47", bold: true, size: 19 })] }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 46, type: WidthType.PERCENTAGE },
                        margins: { top: 90, bottom: 90, left: 100, right: 100 },
                        children: [
                          new Paragraph({ children: [new TextRun({ text: p.teacherScript, size: 19 })] }),
                          new Paragraph({
                            spacing: { before: 60 },
                            children: [
                              new TextRun({ text: "Tip: ", bold: true, italics: true, color: "2F7D6D", size: 18 }),
                              new TextRun({ text: p.classroomTip, italics: true, color: "5E5A54", size: 18 }),
                            ],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 32, type: WidthType.PERCENTAGE },
                        margins: { top: 90, bottom: 90, left: 100, right: 100 },
                        children: [
                          new Paragraph({ children: [new TextRun({ text: p.expectedStudentResponse, size: 19 })] }),
                          new Paragraph({
                            spacing: { before: 60 },
                            children: [
                              new TextRun({ text: "Cue: ", bold: true, color: "6355C7", size: 18 }),
                              new TextRun({ text: p.slideOrBoardCue, size: 18, color: "5E5A54" }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            ],
          }),
          new Paragraph({
            spacing: { before: 200, after: 60 },
            children: [new TextRun({ text: "Materials Checklist", bold: true, color: "2F7D6D", size: 22 })],
          }),
          ...c.materialsChecklist.map(
            (m) =>
              new Paragraph({
                spacing: { after: 35 },
                children: [new TextRun({ text: `${m.checked ? "☑" : "☐"}  ${m.label}`, size: 20 })],
              })
          ),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(wordDoc);
  triggerBlobDownload(blob, safeFilename(doc.title, "docx"));
}

/* ─────────────────────────────── PPTX EXPORT ─────────────────────────────── */

export async function exportPresentationPptx(doc: PresentationDoc): Promise<void> {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.author = "YourFriendlyTurio";
  pptx.subject = `${doc.content.subject} - ${doc.content.gradeLevel}`;
  pptx.title = doc.title;

  const theme = getSlideTheme(doc.content.themeId);

  for (let i = 0; i < doc.content.slides.length; i++) {
    const sl = doc.content.slides[i];
    const slide = pptx.addSlide();
    slide.background = { color: theme.pptxBg };

    // Soft top accent bar
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.14,
      fill: { color: theme.pptxPrimary },
      line: { color: theme.pptxPrimary },
    });

    if (sl.layout === "title") {
      // Cozy center card
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.8,
        y: 1.1,
        w: 8.4,
        h: 3.5,
        rectRadius: 0.25,
        fill: { color: theme.pptxSurface },
        line: { color: theme.pptxAccent, width: 1.5 },
      });
      slide.addText(doc.content.subject.toUpperCase() + "  •  " + doc.content.gradeLevel.toUpperCase(), {
        x: 1.2,
        y: 1.5,
        w: 7.6,
        h: 0.4,
        align: "center",
        fontSize: 13,
        bold: true,
        color: theme.pptxPrimary,
        fontFace: "Calibri",
      });
      slide.addText(sl.title, {
        x: 1.2,
        y: 2.0,
        w: 7.6,
        h: 1.3,
        align: "center",
        valign: "middle",
        fontSize: 34,
        bold: true,
        color: theme.pptxText,
        fontFace: "Calibri",
      });
      if (sl.subtitle) {
        slide.addText(sl.subtitle, {
          x: 1.4,
          y: 3.4,
          w: 7.2,
          h: 0.6,
          align: "center",
          fontSize: 17,
          color: theme.pptxMuted,
          fontFace: "Calibri",
        });
      }
    } else if (sl.layout === "two_column") {
      slide.addText(sl.title, {
        x: 0.6,
        y: 0.45,
        w: 8.8,
        h: 0.7,
        fontSize: 28,
        bold: true,
        color: theme.pptxPrimary,
        fontFace: "Calibri",
      });
      if (sl.subtitle) {
        slide.addText(sl.subtitle, {
          x: 0.6,
          y: 1.05,
          w: 8.8,
          h: 0.4,
          fontSize: 15,
          italic: true,
          color: theme.pptxMuted,
        });
      }
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.6,
        y: 1.6,
        w: 4.2,
        h: 3.4,
        rectRadius: 0.16,
        fill: { color: theme.pptxSurface },
        line: { color: theme.pptxPrimary, width: 1 },
      });
      slide.addText(
        sl.bullets.map((b) => ({ text: b, options: { bullet: true, breakLine: true } })),
        {
          x: 0.85,
          y: 1.9,
          w: 3.7,
          h: 2.8,
          fontSize: 16,
          color: theme.pptxText,
          valign: "top",
          paraSpaceAfter: 10,
        }
      );

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 5.2,
        y: 1.6,
        w: 4.2,
        h: 3.4,
        rectRadius: 0.16,
        fill: { color: theme.pptxSurface },
        line: { color: theme.pptxAccent, width: 1 },
      });
      slide.addText(
        (sl.rightColumn ?? []).map((b) => ({ text: b, options: { bullet: true, breakLine: true } })),
        {
          x: 5.45,
          y: 1.9,
          w: 3.7,
          h: 2.8,
          fontSize: 16,
          color: theme.pptxText,
          valign: "top",
          paraSpaceAfter: 10,
        }
      );
    } else {
      // Standard / objectives / activity / quiz / summary
      slide.addText(sl.layout.toUpperCase(), {
        x: 0.65,
        y: 0.35,
        w: 2.5,
        h: 0.3,
        fontSize: 10,
        bold: true,
        color: theme.pptxAccent,
      });
      slide.addText(sl.title, {
        x: 0.65,
        y: 0.65,
        w: 8.7,
        h: 0.75,
        fontSize: 28,
        bold: true,
        color: theme.pptxPrimary,
        fontFace: "Calibri",
      });
      if (sl.subtitle) {
        slide.addText(sl.subtitle, {
          x: 0.65,
          y: 1.35,
          w: 8.7,
          h: 0.4,
          fontSize: 15,
          italic: true,
          color: theme.pptxMuted,
        });
      }
      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.65,
        y: 1.9,
        w: 8.7,
        h: 3.05,
        rectRadius: 0.18,
        fill: { color: theme.pptxSurface },
        line: { color: theme.pptxSurface },
      });
      slide.addText(
        sl.bullets.map((b) => ({
          text: b,
          options: { bullet: sl.layout !== "quiz", breakLine: true },
        })),
        {
          x: 1.0,
          y: 2.2,
          w: 8.0,
          h: 2.5,
          fontSize: 18,
          color: theme.pptxText,
          valign: "top",
          paraSpaceAfter: 12,
        }
      );
    }

    // Footer
    slide.addText(`YourFriendlyTurio  •  ${doc.title}`, {
      x: 0.6,
      y: 5.2,
      w: 6.5,
      h: 0.3,
      fontSize: 9,
      color: theme.pptxMuted,
    });
    slide.addText(`${i + 1} / ${doc.content.slides.length}`, {
      x: 8.2,
      y: 5.2,
      w: 1.2,
      h: 0.3,
      align: "right",
      fontSize: 10,
      bold: true,
      color: theme.pptxPrimary,
    });

    if (sl.speakerNotes) {
      slide.addNotes(sl.speakerNotes);
    }
  }

  await pptx.writeFile({ fileName: safeFilename(doc.title, "pptx") });
}

/* ─────────────────────────────── PDF EXPORT ─────────────────────────────── */

export async function exportLessonPlanPdf(doc: LessonPlanDoc): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const c = doc.content;
  const tpl = getTemplateSpec(c.templateId);

  pdf.setFillColor(47, 125, 109);
  pdf.rect(0, 0, 595, 78, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(9);
  pdf.text(`YOURFRIENDLYTURIO  •  ${tpl.name.toUpperCase()}`, 40, 28);
  pdf.setFontSize(17);
  pdf.text(doc.title.slice(0, 62), 40, 54);

  autoTable(pdf, {
    startY: 94,
    theme: "grid",
    headStyles: { fillColor: [231, 244, 240], textColor: [47, 125, 109] },
    styles: { fontSize: 9.5, cellPadding: 6, textColor: [42, 37, 34] },
    body: [
      ["Subject", c.subject, "Grade Level", c.gradeLevel],
      ["Quarter / Term", c.quarterOrTerm, "Duration", `${c.durationMinutes} min`],
      ["Approach", c.instructionalApproach, "Language", c.language],
    ],
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let y = ((pdf as any).lastAutoTable?.finalY ?? 170) + 18;
  const pageWidth = 515;

  const writeHeading = (title: string) => {
    if (y > 760) {
      pdf.addPage();
      y = 48;
    }
    pdf.setFontSize(11.5);
    pdf.setTextColor(47, 125, 109);
    pdf.text(title, 40, y);
    y += 14;
  };

  const writeWrapped = (text: string, indent = 40, color: [number, number, number] = [42, 37, 34]) => {
    pdf.setFontSize(9.5);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(text, pageWidth - (indent - 40));
    for (const line of lines) {
      if (y > 790) {
        pdf.addPage();
        y = 48;
      }
      pdf.text(line, indent, y);
      y += 13;
    }
  };

  writeHeading("Learning Competency");
  writeWrapped(c.learningCompetency);
  y += 8;

  writeHeading("Learning Objectives");
  c.objectives.forEach((o) => writeWrapped(`• ${o}`, 46));
  y += 8;

  writeHeading("Materials");
  c.materials.forEach((m) => writeWrapped(`• ${m}`, 46));
  y += 10;

  writeHeading("Lesson Procedures");
  for (const sec of c.sections) {
    writeHeading(`${sec.title}${sec.durationMinutes ? ` (${sec.durationMinutes} min)` : ""}`);
    sec.items.forEach((it) => writeWrapped(`• ${it}`, 46));
    if (sec.teacherNote) {
      writeWrapped(`Tip: ${sec.teacherNote}`, 52, [180, 95, 45]);
    }
    y += 6;
  }

  writeHeading("Assessment & Assignment");
  writeWrapped(`Assessment: ${c.assessmentNotes}`);
  y += 4;
  writeWrapped(`Assignment: ${c.assignment}`);

  pdf.save(safeFilename(doc.title, "pdf"));
}

export async function exportPresentationPdf(doc: PresentationDoc): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: [720, 405] });
  const theme = getSlideTheme(doc.content.themeId);

  const hexToRgb = (hex: string): [number, number, number] => {
    const clean = hex.replace("#", "");
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };

  const bg = hexToRgb(theme.bg);
  const surface = hexToRgb(theme.surface);
  const primary = hexToRgb(theme.primary);
  const text = hexToRgb(theme.text);
  const muted = hexToRgb(theme.muted);

  doc.content.slides.forEach((sl, idx) => {
    if (idx > 0) pdf.addPage([720, 405], "landscape");
    pdf.setFillColor(...bg);
    pdf.rect(0, 0, 720, 405, "F");
    pdf.setFillColor(...primary);
    pdf.rect(0, 0, 720, 10, "F");

    pdf.setFillColor(...surface);
    pdf.roundedRect(44, sl.layout === "title" ? 80 : 120, 632, sl.layout === "title" ? 235 : 225, 16, 16, "F");

    pdf.setTextColor(...primary);
    pdf.setFontSize(sl.layout === "title" ? 28 : 22);
    const titleLines = pdf.splitTextToSize(sl.title, 600);
    pdf.text(titleLines, 64, sl.layout === "title" ? 160 : 58);

    if (sl.subtitle) {
      pdf.setTextColor(...muted);
      pdf.setFontSize(13);
      pdf.text(pdf.splitTextToSize(sl.subtitle, 590), 64, sl.layout === "title" ? 225 : 92);
    }

    if (sl.layout !== "title") {
      pdf.setTextColor(...text);
      pdf.setFontSize(13);
      let by = 158;
      sl.bullets.forEach((b) => {
        const lines = pdf.splitTextToSize(`• ${b}`, 575);
        pdf.text(lines, 72, by);
        by += lines.length * 18 + 8;
      });
    }

    pdf.setTextColor(...muted);
    pdf.setFontSize(9);
    pdf.text(`YourFriendlyTurio • ${doc.title}`, 44, 382);
    pdf.text(`${idx + 1} / ${doc.content.slides.length}`, 640, 382);
  });

  pdf.save(safeFilename(doc.title, "pdf"));
}

export async function exportDemoScriptPdf(doc: DemoScriptDoc): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const c = doc.content;

  pdf.setFillColor(209, 91, 71);
  pdf.rect(0, 0, 595, 76, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(9);
  pdf.text(`YOURFRIENDLYTURIO  •  TEACHING DEMO SCRIPT (${c.totalMinutes} MIN)`, 40, 28);
  pdf.setFontSize(16);
  pdf.text(doc.title.slice(0, 62), 40, 52);

  pdf.setTextColor(94, 90, 84);
  pdf.setFontSize(9.5);
  pdf.text(pdf.splitTextToSize(`Affirmation: ${c.openingAffirmation}`, 515), 40, 98);

  autoTable(pdf, {
    startY: 126,
    head: [["Phase", "Min", "Teacher Script", "Student Response & Cue"]],
    headStyles: { fillColor: [209, 91, 71], textColor: [255, 255, 255] },
    styles: { fontSize: 8.5, cellPadding: 6, valign: "top" },
    columnStyles: {
      0: { cellWidth: 95 },
      1: { cellWidth: 34, halign: "center" },
      2: { cellWidth: 230 },
      3: { cellWidth: 156 },
    },
    body: c.phases.map((p) => [
      p.phaseName,
      String(p.minutes),
      `${p.teacherScript}\n\nTip: ${p.classroomTip}`,
      `${p.expectedStudentResponse}\n\nCue: ${p.slideOrBoardCue}`,
    ]),
  });

  pdf.save(safeFilename(doc.title, "pdf"));
}
