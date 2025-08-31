import { NextResponse } from 'next/server'
import { getIncidentReport } from '@/lib/integrationController'
import { Document, Packer, Paragraph, HeadingLevel, Table, TableRow, TableCell, WidthType, TextRun, AlignmentType, convertInchesToTwip, BorderStyle } from 'docx'
import { buildFileName, generateReportTitle, generateSituationOverview, generateSectionIINarrative, generateSectionIIINarratives, generateSectionIV, generateSectionV, buildAnnexA, buildAnnexB, buildAnnexC, buildAnnexE, buildAnnexF, buildAnnexG, buildAnnexH } from '@/lib/reports/narrative'

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params
    const report = await getIncidentReport(id)
    // Helpers to keep styling consistent with Section 6 guidance
    const titlePara = (text: string) => new Paragraph({
      children: [new TextRun({ text, font: 'Arial', size: 32, bold: true })], // 16pt
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
    const headingPara = (text: string) => new Paragraph({
      children: [new TextRun({ text, font: 'Arial', size: 28, bold: true })], // 14pt
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 100 },
    })
    const bodyPara = (text: string) => new Paragraph({
      children: [new TextRun({ text, font: 'Arial', size: 24 })], // 12pt
      alignment: AlignmentType.LEFT,
      spacing: { before: 100, after: 200 },
    })

    const headerCell = (text: string) => new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text, font: 'Arial', size: 24, bold: true })] })],
      shading: { fill: 'EEEEEE', color: 'auto' },
    })
    const cell = (text: string) => new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text, font: 'Arial', size: 24 })] })],
    })

    const fullWidth = { size: 100, type: WidthType.PERCENTAGE }
    const tableWithBorders = (rows: TableRow[]) => new Table({
      rows,
      width: fullWidth,
      borders: {
        top: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
        bottom: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
        left: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
        right: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
        insideVertical: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
      },
    })
    const children: any[] = [
      titlePara(generateReportTitle(report)),
      headingPara('I. Situation Overview'),
      bodyPara(generateSituationOverview(report)),
      headingPara('II. Affected Areas and Population'),
      bodyPara(generateSectionIINarrative(report)),
      headingPara('III. Displaced Population'),
      ...(() => {
        const s3 = generateSectionIIINarratives(report)
        return [bodyPara(s3.insideEC), bodyPara(s3.outsideEC), bodyPara(s3.totalDisplaced)]
      })(),
      headingPara('IV. Damaged Houses'),
      ...(() => {
        const s4 = generateSectionIV(report)
        return [bodyPara(s4.text)]
      })(),
      headingPara('V. Cost of Assistance'),
      ...(() => {
        const s5 = generateSectionV(report)
        return [bodyPara(s5.text)]
      })(),
    ]

    // Annex A
    const annexA = buildAnnexA(report)
    children.push(headingPara('Annex A. Affected Areas and Population'))
    const rowsA: TableRow[] = []
    rowsA.push(new TableRow({ children: ['Region','Barangays','Families','Persons'].map(h => headerCell(h)) }))
    for (const region of annexA.hierarchicalData) {
      rowsA.push(new TableRow({ children: [
        cell(region.name),
        cell(String(region.barangays || 0)),
        cell(String(region.families || 0)),
        cell(String(region.persons || 0)),
      ] }))
    }
    // Totals row
    rowsA.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexA.totals.barangays || 0)),
      cell(String(annexA.totals.families || 0)),
      cell(String(annexA.totals.persons || 0)),
    ] }))
    children.push(tableWithBorders(rowsA))

    // Annex B
    const annexB = buildAnnexB(report)
    children.push(headingPara('Annex B. Inside Evacuation Centers (Cumulative/Now)'))
    const rowsB: TableRow[] = []
    rowsB.push(new TableRow({ children: ['Region','EC (Cum)','EC (Now)','Families (Cum)','Families (Now)','Persons (Cum)','Persons (Now)'].map(h => headerCell(h)) }))
    for (const region of annexB.hierarchicalData) {
      rowsB.push(new TableRow({ children: [
        cell(region.name),
        cell(String(region.evacuationCentersCum || 0)),
        cell(String(region.evacuationCentersNow || 0)),
        cell(String(region.familiesCum || 0)),
        cell(String(region.familiesNow || 0)),
        cell(String(region.personsCum || 0)),
        cell(String(region.personsNow || 0)),
      ] }))
    }
    rowsB.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexB.totals.evacuationCentersCum || 0)),
      cell(String(annexB.totals.evacuationCentersNow || 0)),
      cell(String(annexB.totals.familiesCum || 0)),
      cell(String(annexB.totals.familiesNow || 0)),
      cell(String(annexB.totals.personsCum || 0)),
      cell(String(annexB.totals.personsNow || 0)),
    ] }))
    children.push(tableWithBorders(rowsB))

    // Annex C
    const annexC = buildAnnexC(report)
    children.push(headingPara('Annex C. Sex and Age Distribution of Inside EC (Now)'))
    const headerC = ['Region','Infant M','Infant F','Toddler M','Toddler F','Preschool M','Preschool F','School-age M','School-age F','Teenage M','Teenage F','Adult M','Adult F','Elderly M','Elderly F']
    const rowsC: TableRow[] = []
    rowsC.push(new TableRow({ children: headerC.map(h => headerCell(h)) }))
    for (const region of annexC.hierarchicalData) {
      const g = region.demographics
      rowsC.push(new TableRow({ children: [
        cell(region.name),
        cell(String(g.infant.male)),
        cell(String(g.infant.female)),
        cell(String(g.toddler.male)),
        cell(String(g.toddler.female)),
        cell(String(g.preschool.male)),
        cell(String(g.preschool.female)),
        cell(String(g.school_age.male)),
        cell(String(g.school_age.female)),
        cell(String(g.teenage.male)),
        cell(String(g.teenage.female)),
        cell(String(g.adult.male)),
        cell(String(g.adult.female)),
        cell(String(g.elderly.male)),
        cell(String(g.elderly.female)),
      ] }))
    }
    // Totals row for Annex C
    rowsC.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexC.totals.infant.male)),
      cell(String(annexC.totals.infant.female)),
      cell(String(annexC.totals.toddler.male)),
      cell(String(annexC.totals.toddler.female)),
      cell(String(annexC.totals.preschool.male)),
      cell(String(annexC.totals.preschool.female)),
      cell(String(annexC.totals.school_age.male)),
      cell(String(annexC.totals.school_age.female)),
      cell(String(annexC.totals.teenage.male)),
      cell(String(annexC.totals.teenage.female)),
      cell(String(annexC.totals.adult.male)),
      cell(String(annexC.totals.adult.female)),
      cell(String(annexC.totals.elderly.male)),
      cell(String(annexC.totals.elderly.female)),
    ] }))
    children.push(tableWithBorders(rowsC))

    // Annex E
    const annexE = buildAnnexE(report)
    children.push(headingPara('Annex E. Outside EC (Cumulative/Now)'))
    const rowsE: TableRow[] = []
    rowsE.push(new TableRow({ children: ['Region','Families (Cum)','Families (Now)','Persons (Cum)','Persons (Now)'].map(h => headerCell(h)) }))
    for (const region of annexE.hierarchicalData) {
      rowsE.push(new TableRow({ children: [
        cell(region.name),
        cell(String(region.familiesCum || 0)),
        cell(String(region.familiesNow || 0)),
        cell(String(region.personsCum || 0)),
        cell(String(region.personsNow || 0)),
      ] }))
    }
    rowsE.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexE.totals.familiesCum || 0)),
      cell(String(annexE.totals.familiesNow || 0)),
      cell(String(annexE.totals.personsCum || 0)),
      cell(String(annexE.totals.personsNow || 0)),
    ] }))
    children.push(tableWithBorders(rowsE))

    // Annex F
    const annexF = buildAnnexF(report)
    children.push(headingPara('Annex F. Total Displaced (Cumulative/Now)'))
    const rowsF: TableRow[] = []
    rowsF.push(new TableRow({ children: ['Region','Families (Cum)','Families (Now)','Persons (Cum)','Persons (Now)'].map(h => headerCell(h)) }))
    for (const region of annexF.hierarchicalData) {
      rowsF.push(new TableRow({ children: [
        cell(region.name),
        cell(String(region.familiesCum || 0)),
        cell(String(region.familiesNow || 0)),
        cell(String(region.personsCum || 0)),
        cell(String(region.personsNow || 0)),
      ] }))
    }
    rowsF.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexF.totals.familiesCum || 0)),
      cell(String(annexF.totals.familiesNow || 0)),
      cell(String(annexF.totals.personsCum || 0)),
      cell(String(annexF.totals.personsNow || 0)),
    ] }))
    children.push(tableWithBorders(rowsF))

    // Annex G
    const annexG = buildAnnexG(report)
    children.push(headingPara('Annex G. Damaged Houses'))
    const rowsG: TableRow[] = []
    rowsG.push(new TableRow({ children: ['Region','Total','Totally','Partially'].map(h => headerCell(h)) }))
    for (const region of annexG.hierarchicalData) {
      rowsG.push(new TableRow({ children: [
        cell(region.name),
        cell(String(region.total || 0)),
        cell(String(region.totally || 0)),
        cell(String(region.partially || 0)),
      ] }))
    }
    rowsG.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexG.totals.total || 0)),
      cell(String(annexG.totals.totally || 0)),
      cell(String(annexG.totals.partially || 0)),
    ] }))
    children.push(tableWithBorders(rowsG))

    // Annex H
    const annexH = buildAnnexH(report)
    children.push(headingPara('Annex H. Cost of Assistance by Agency'))
    const rowsH: TableRow[] = []
    rowsH.push(new TableRow({ children: ['Region','DSWD','LGU','NGOs','Others','Total'].map(h => headerCell(h)) }))
    for (const region of annexH.hierarchicalData) {
      rowsH.push(new TableRow({ children: [
        cell(region.name),
        cell(String(region.dswd || 0)),
        cell(String(region.lgu || 0)),
        cell(String(region.ngos || 0)),
        cell(String(region.others || 0)),
        cell(String(region.total || 0)),
      ] }))
    }
    rowsH.push(new TableRow({ children: [
      headerCell('Total'),
      cell(String(annexH.totals.dswd || 0)),
      cell(String(annexH.totals.lgu || 0)),
      cell(String(annexH.totals.ngos || 0)),
      cell(String(annexH.totals.others || 0)),
      cell(String(annexH.totals.total || 0)),
    ] }))
    children.push(tableWithBorders(rowsH))

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
            },
          },
        },
        children,
      }],
    })

  const buffer = await Packer.toBuffer(doc)
    const fileName = buildFileName(report)
  return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    })
  } catch (e: any) {
    console.error('GET /api/reports/incidents/[id]/docx error:', e)
    return NextResponse.json({ error: e?.message || 'Failed to generate DOCX' }, { status: 500 })
  }
}
