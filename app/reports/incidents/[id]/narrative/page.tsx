"use client"
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import {
  generateReportTitle,
  generateSituationOverview,
  generateSectionIINarrative,
  generateSectionIIINarratives,
  generateSectionIV,
  generateSectionV,
  buildAnnexA,
  buildAnnexB,
  buildAnnexC,
  buildAnnexE,
  buildAnnexF,
  buildAnnexG,
  buildAnnexH,
  fmtPhp,
} from '@/lib/reports/narrative'

export default function NarrativeViewerPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetch(`/api/reports/incidents/${encodeURIComponent(String(id))}/data`)
      .then(async (r) => {
        const json = await r.json()
        if (!r.ok) throw new Error(json?.error || 'Failed to load report data')
        setData(json)
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm flex items-center justify-center">
        <div className="bg-white rounded-lg p-6 shadow-lg flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <div>
            <p className="font-medium">Generating report...</p>
            <p className="text-sm text-gray-500">Please wait. Don’t close or navigate away.</p>
          </div>
        </div>
      </div>
    )
  }
  if (error) return <div className="p-6 text-sm text-red-600">{error}</div>
  if (!data) return <div className="p-6 text-sm text-gray-600">No data available.</div>

  const s3 = generateSectionIIINarratives(data)
  const s4 = generateSectionIV(data)
  const s5 = generateSectionV(data)
  const annexA = buildAnnexA(data)
  const annexB = buildAnnexB(data)
  const annexC = buildAnnexC(data)
  const annexE = buildAnnexE(data)
  const annexF = buildAnnexF(data)
  const annexG = buildAnnexG(data)
  const annexH = buildAnnexH(data)

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-3xl font-bold text-center flex-1">{generateReportTitle(data)}</h1>
        <Button asChild className="shrink-0">
          <Link href={`/api/reports/incidents/${encodeURIComponent(String(id))}/docx`} target="_blank">Download to Word</Link>
        </Button>
      </div>

      <section>
        <h2 className="text-2xl font-semibold mb-3">I. Situation Overview</h2>
        <p className="text-base leading-relaxed text-gray-800">{generateSituationOverview(data)}</p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-3">II. Affected Areas and Population</h2>
        <p className="text-base leading-relaxed text-gray-800">{generateSectionIINarrative(data)}</p>
        <div className="mt-3 overflow-auto">
          <table className="min-w-full text-sm border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left border-b">Region</th>
                <th className="px-3 py-2 text-right border-b">Barangays</th>
                <th className="px-3 py-2 text-right border-b">Families</th>
                <th className="px-3 py-2 text-right border-b">Persons</th>
              </tr>
            </thead>
            <tbody>
              {annexA.hierarchicalData.length === 0 ? (
                <tr><td colSpan={4} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
              ) : annexA.hierarchicalData.map((r: any, idx: number) => (
                <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-3 py-2 border-b">{r.name}</td>
                  <td className="px-3 py-2 border-b text-right">{(r.barangays||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-b text-right">{(r.families||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-b text-right">{(r.persons||0).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-medium">
                <td className="px-3 py-2 border-t">Total</td>
                <td className="px-3 py-2 border-t text-right">{(annexA.totals.barangays||0).toLocaleString('en-US')}</td>
                <td className="px-3 py-2 border-t text-right">{(annexA.totals.families||0).toLocaleString('en-US')}</td>
                <td className="px-3 py-2 border-t text-right">{(annexA.totals.persons||0).toLocaleString('en-US')}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-3">III. Displaced Population</h2>
        <ul className="list-disc ml-6 text-base leading-relaxed text-gray-800 space-y-1">
          <li>{s3.insideEC}</li>
          <li>{s3.outsideEC}</li>
          <li>{s3.totalDisplaced}</li>
        </ul>
        <div className="mt-3 grid gap-6">
          <div className="overflow-auto">
            <h3 className="font-medium mb-2">Annex B. Inside EC (Cumulative/Now)</h3>
            <table className="min-w-full text-sm border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b">Region</th>
                  <th className="px-3 py-2 text-right border-b">EC (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">EC (Now)</th>
                  <th className="px-3 py-2 text-right border-b">Families (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">Families (Now)</th>
                  <th className="px-3 py-2 text-right border-b">Persons (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">Persons (Now)</th>
                </tr>
              </thead>
              <tbody>
                {annexB.hierarchicalData.length === 0 ? (
                  <tr><td colSpan={7} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
                ) : annexB.hierarchicalData.map((r: any, idx: number) => (
                  <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 border-b">{r.name}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.evacuationCentersCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.evacuationCentersNow||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.familiesCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.familiesNow||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.personsCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.personsNow||0).toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-medium">
                  <td className="px-3 py-2 border-t">Total</td>
                  <td className="px-3 py-2 border-t text-right">{(annexB.totals.evacuationCentersCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexB.totals.evacuationCentersNow||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexB.totals.familiesCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexB.totals.familiesNow||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexB.totals.personsCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexB.totals.personsNow||0).toLocaleString('en-US')}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="overflow-auto">
            <h3 className="font-medium mb-2">Annex C. Sex and Age Distribution (Inside EC Now)</h3>
            <table className="min-w-full text-sm border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b">Region</th>
                  <th className="px-3 py-2 text-right border-b">Infant M</th>
                  <th className="px-3 py-2 text-right border-b">Infant F</th>
                  <th className="px-3 py-2 text-right border-b">Toddler M</th>
                  <th className="px-3 py-2 text-right border-b">Toddler F</th>
                  <th className="px-3 py-2 text-right border-b">Preschool M</th>
                  <th className="px-3 py-2 text-right border-b">Preschool F</th>
                  <th className="px-3 py-2 text-right border-b">School-age M</th>
                  <th className="px-3 py-2 text-right border-b">School-age F</th>
                  <th className="px-3 py-2 text-right border-b">Teenage M</th>
                  <th className="px-3 py-2 text-right border-b">Teenage F</th>
                  <th className="px-3 py-2 text-right border-b">Adult M</th>
                  <th className="px-3 py-2 text-right border-b">Adult F</th>
                  <th className="px-3 py-2 text-right border-b">Elderly M</th>
                  <th className="px-3 py-2 text-right border-b">Elderly F</th>
                </tr>
              </thead>
              <tbody>
                {annexC.hierarchicalData.length === 0 ? (
                  <tr><td colSpan={15} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
                ) : annexC.hierarchicalData.map((r: any, idx: number) => (
                  <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 border-b">{r.name}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.infant.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.infant.female.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.toddler.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.toddler.female.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.preschool.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.preschool.female.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.school_age.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.school_age.female.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.teenage.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.teenage.female.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.adult.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.adult.female.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.elderly.male.toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{r.demographics.elderly.female.toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-medium">
                  <td className="px-3 py-2 border-t">Total</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.infant.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.infant.female.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.toddler.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.toddler.female.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.preschool.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.preschool.female.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.school_age.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.school_age.female.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.teenage.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.teenage.female.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.adult.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.adult.female.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.elderly.male.toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{annexC.totals.elderly.female.toLocaleString('en-US')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-3">IV. Damaged Houses</h2>
        <p className="text-base leading-relaxed text-gray-800">{s4.text}</p>
        <div className="mt-3 overflow-auto">
          <h3 className="font-medium mb-2">Annex G. Damaged Houses</h3>
          <table className="min-w-full text-sm border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left border-b">Region</th>
                <th className="px-3 py-2 text-right border-b">Total</th>
                <th className="px-3 py-2 text-right border-b">Totally</th>
                <th className="px-3 py-2 text-right border-b">Partially</th>
              </tr>
            </thead>
            <tbody>
              {annexG.hierarchicalData.length === 0 ? (
                <tr><td colSpan={4} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
              ) : annexG.hierarchicalData.map((r: any, idx: number) => (
                <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-3 py-2 border-b">{r.name}</td>
                  <td className="px-3 py-2 border-b text-right">{(r.total||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-b text-right">{(r.totally||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-b text-right">{(r.partially||0).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-medium">
                <td className="px-3 py-2 border-t">Total</td>
                <td className="px-3 py-2 border-t text-right">{(annexG.totals.total||0).toLocaleString('en-US')}</td>
                <td className="px-3 py-2 border-t text-right">{(annexG.totals.totally||0).toLocaleString('en-US')}</td>
                <td className="px-3 py-2 border-t text-right">{(annexG.totals.partially||0).toLocaleString('en-US')}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-3">V. Cost of Assistance</h2>
        <p className="text-base leading-relaxed text-gray-800">{s5.text}</p>
        <div className="mt-3 overflow-auto">
          <h3 className="font-medium mb-2">Annex H. Cost of Assistance by Agency</h3>
          <table className="min-w-full text-sm border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left border-b">Region</th>
                <th className="px-3 py-2 text-right border-b">DSWD</th>
                <th className="px-3 py-2 text-right border-b">LGU</th>
                <th className="px-3 py-2 text-right border-b">NGOs</th>
                <th className="px-3 py-2 text-right border-b">Others</th>
                <th className="px-3 py-2 text-right border-b">Total</th>
              </tr>
            </thead>
            <tbody>
              {annexH.hierarchicalData.length === 0 ? (
                <tr><td colSpan={6} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
              ) : annexH.hierarchicalData.map((r: any, idx: number) => (
                <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-3 py-2 border-b">{r.name}</td>
                  <td className="px-3 py-2 border-b text-right">{fmtPhp(r.dswd||0)}</td>
                  <td className="px-3 py-2 border-b text-right">{fmtPhp(r.lgu||0)}</td>
                  <td className="px-3 py-2 border-b text-right">{fmtPhp(r.ngos||0)}</td>
                  <td className="px-3 py-2 border-b text-right">{fmtPhp(r.others||0)}</td>
                  <td className="px-3 py-2 border-b text-right">{fmtPhp(r.total||0)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-medium">
                <td className="px-3 py-2 border-t">Total</td>
                <td className="px-3 py-2 border-t text-right">{fmtPhp(annexH.totals.dswd||0)}</td>
                <td className="px-3 py-2 border-t text-right">{fmtPhp(annexH.totals.lgu||0)}</td>
                <td className="px-3 py-2 border-t text-right">{fmtPhp(annexH.totals.ngos||0)}</td>
                <td className="px-3 py-2 border-t text-right">{fmtPhp(annexH.totals.others||0)}</td>
                <td className="px-3 py-2 border-t text-right">{fmtPhp(annexH.totals.total||0)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-6 grid gap-6">
          <div className="overflow-auto">
            <h3 className="font-medium mb-2">Annex E. Outside EC (Cumulative/Now)</h3>
            <table className="min-w-full text-sm border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b">Region</th>
                  <th className="px-3 py-2 text-right border-b">Families (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">Families (Now)</th>
                  <th className="px-3 py-2 text-right border-b">Persons (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">Persons (Now)</th>
                </tr>
              </thead>
              <tbody>
                {annexE.hierarchicalData.length === 0 ? (
                  <tr><td colSpan={5} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
                ) : annexE.hierarchicalData.map((r: any, idx: number) => (
                  <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 border-b">{r.name}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.familiesCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.familiesNow||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.personsCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.personsNow||0).toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-medium">
                  <td className="px-3 py-2 border-t">Total</td>
                  <td className="px-3 py-2 border-t text-right">{(annexE.totals.familiesCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexE.totals.familiesNow||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexE.totals.personsCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexE.totals.personsNow||0).toLocaleString('en-US')}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="overflow-auto">
            <h3 className="font-medium mb-2">Annex F. Total Displaced (Cumulative/Now)</h3>
            <table className="min-w-full text-sm border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b">Region</th>
                  <th className="px-3 py-2 text-right border-b">Families (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">Families (Now)</th>
                  <th className="px-3 py-2 text-right border-b">Persons (Cum)</th>
                  <th className="px-3 py-2 text-right border-b">Persons (Now)</th>
                </tr>
              </thead>
              <tbody>
                {annexF.hierarchicalData.length === 0 ? (
                  <tr><td colSpan={5} className="px-3 py-2 text-center text-gray-500">No data</td></tr>
                ) : annexF.hierarchicalData.map((r: any, idx: number) => (
                  <tr key={r.name} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 border-b">{r.name}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.familiesCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.familiesNow||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.personsCum||0).toLocaleString('en-US')}</td>
                    <td className="px-3 py-2 border-b text-right">{(r.personsNow||0).toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 font-medium">
                  <td className="px-3 py-2 border-t">Total</td>
                  <td className="px-3 py-2 border-t text-right">{(annexF.totals.familiesCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexF.totals.familiesNow||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexF.totals.personsCum||0).toLocaleString('en-US')}</td>
                  <td className="px-3 py-2 border-t text-right">{(annexF.totals.personsNow||0).toLocaleString('en-US')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
