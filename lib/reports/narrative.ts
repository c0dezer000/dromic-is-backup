// Shared narrative generators and annex builders for DROMIC narrative reports
// These functions are used by both the HTML viewer and the DOCX exporter.

export interface Incident {
  reported_datetime?: string | null
  disaster_type?: string | null
  category?: string | null
  incident_name?: string | null
  report_type?: string | null
  summary?: string | null
}

export interface IncidentDetail {
  region?: string | null
  province?: string | null
  city_municipality?: string | null
  barangay?: string | null
  affected_families?: number | string | null
  affected_individuals?: number | string | null
  damaged_houses_assessment?: {
    totally_damaged?: number | string | null
    partially_damaged?: number | string | null
  } | null
}

export interface EvacuationDemographicNow {
  infant_male_now?: number | string | null
  infant_female_now?: number | string | null
  toddler_male_now?: number | string | null
  toddler_female_now?: number | string | null
  preschool_male_now?: number | string | null
  preschool_female_now?: number | string | null
  school_age_male_now?: number | string | null
  school_age_female_now?: number | string | null
  teenage_male_now?: number | string | null
  teenage_female_now?: number | string | null
  adult_male_now?: number | string | null
  adult_female_now?: number | string | null
  elderly_male_now?: number | string | null
  elderly_female_now?: number | string | null
}

export interface EvacuationReport {
  region?: string | null
  province?: string | null
  city_municipality?: string | null
  name_of_evacuation_center?: string | null
  name?: string | null
  inside_ec_families_cumulative?: number | string | null
  inside_ec_families_now?: number | string | null
  inside_ec_persons_cumulative?: number | string | null
  inside_ec_persons_now?: number | string | null
  outside_ec_families_cumulative?: number | string | null
  outside_ec_families_now?: number | string | null
  outside_ec_persons_cumulative?: number | string | null
  outside_ec_persons_now?: number | string | null
  demographics?: EvacuationDemographicNow[] | null
}

export interface AssistanceItem {
  category?: string | null
  sub_category?: string | null
  numeric_cost?: number | string | null
}

export interface AssistanceReport {
  region?: string | null
  province?: string | null
  city_municipality?: string | null
  items?: AssistanceItem[] | null
}

export interface ReportData {
  incident?: Incident | null
  incidentDetails?: IncidentDetail[] | null
  evacuationReports?: EvacuationReport[] | null
  assistanceReports?: AssistanceReport[] | null
}

// Helpers
const aOrAn = (s?: string | null) => {
  if (!s) return 'a'
  const c = s.trim().toLowerCase()[0]
  return ['a', 'e', 'i', 'o', 'u'].includes(c) ? 'an' : 'a'
}

const toNum = (v: unknown): number => {
  const n = typeof v === 'string' ? parseFloat(v) : typeof v === 'number' ? v : 0
  return Number.isFinite(n) ? n : 0
}

const fmtNum = (n: number) => (Number.isFinite(n) ? n.toLocaleString('en-US') : '0')
export const fmtPhp = (n: number) => `₱${(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const uniq = <T,>(arr: T[]) => Array.from(new Set(arr.filter(Boolean)))
const sum = (arr: number[]) => arr.reduce((a, b) => a + (Number(b) || 0), 0)

// Title
export function generateReportTitle(data: ReportData | null) {
  if (!data) return 'DSWD DROMIC Report'
  const incident = data.incident || {}
  const now = new Date()
  const day = now.getDate()
  const month = now.toLocaleString('default', { month: 'long' })
  const year = now.getFullYear()
  const time = now.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })
  const regions = uniq((data.incidentDetails || []).map((d) => d?.region || '').filter(Boolean))
  const regionText = regions.length > 0 ? regions.join(', ') : '(Unknown Region)'
  return `DSWD DROMIC ${incident.report_type || 'Generalized'} Report on the ${incident.incident_name || 'Incident'} in ${regionText} as of ${day} ${month} ${year}, ${time}`
}

// I. Situation Overview
export function generateSituationOverview(data: ReportData | null) {
  if (!data) return 'No incident data available.'
  const incident = data.incident || {}
  const details = data.incidentDetails || []

  let dateText = '[Date]'
  let timeText = '[Time]'
  if (incident.reported_datetime) {
    const dt = new Date(incident.reported_datetime)
    if (!isNaN(dt.getTime())) {
      dateText = dt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      timeText = dt.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', hour12: true })
    }
  }
  const disasterType = incident.disaster_type || incident.category || '[Incident Type]'
  const regions = uniq(details.map((d) => d.region || '').filter(Boolean))
  const locationText = regions.length ? (regions.length === 1 ? regions[0] : regions.join(', ')) : '[Location]'
  const base = `On ${dateText} at around ${timeText}, ${aOrAn(disasterType)} ${String(disasterType).toLowerCase()} occurred at ${locationText}.`
  const summary = (incident.summary || '').trim()
  return summary ? `${base} ${summary}` : base
}

// II. Affected Areas and Population
export function generateSectionIINarrative(data: ReportData | null) {
  if (!data?.incidentDetails?.length) {
    return 'A total of [No Data] families or [No Data] persons are affected in [No Data] barangays in [No Location] (see Annex A).'
  }
  const details = data.incidentDetails || []
  const totalFamilies = sum(details.map((d) => toNum(d.affected_families)))
  const totalPersons = sum(details.map((d) => toNum(d.affected_individuals)))
  const barangays = uniq(details.map((d) => d.barangay || '').filter(Boolean)).length
  const regions = uniq(details.map((d) => d.region || '').filter(Boolean))
  const loc =
    regions.length === 0 ? '[Location]' :
    regions.length === 1 ? regions[0] :
    regions.slice(0, -1).join(', ') + ', and ' + regions[regions.length - 1]

  const fam = totalFamilies > 0 ? fmtNum(totalFamilies) : 'No'
  const per = totalPersons > 0 ? fmtNum(totalPersons) : 'No'
  const brgys = barangays > 0 ? fmtNum(barangays) : 'No'
  return `A total of ${fam} families or ${per} persons are affected in ${brgys} barangays in ${loc} (see Annex A).`
}

// III. Displaced Population
export function generateSectionIIINarratives(data: ReportData | null) {
  if (!data?.evacuationReports?.length) {
    return {
      insideEC: 'There are no families and no persons currently taking temporary shelter in evacuation centers in [Location] (see Annex B).',
      outsideEC: 'There are no families and no persons temporarily staying with their relatives or friends (see Annex C).',
      totalDisplaced: 'There are no families and no persons still displaced in [Location] (see Annex D).',
    }
  }
  const reports = data.evacuationReports || []
  const insideFamNow = sum(reports.map((r) => toNum(r.inside_ec_families_now)))
  const insidePerNow = sum(reports.map((r) => toNum(r.inside_ec_persons_now)))
  const outsideFamNow = sum(reports.map((r) => toNum(r.outside_ec_families_now)))
  const outsidePerNow = sum(reports.map((r) => toNum(r.outside_ec_persons_now)))
  const regions = uniq(reports.map((r) => r.region || '').filter(Boolean))
  const loc =
    regions.length === 0 ? '[Location]' :
    regions.length === 1 ? regions[0] :
    regions.slice(0, -1).join(', ') + ', and ' + regions[regions.length - 1]

  const famTxt = (n: number) => (n === 0 ? 'no families' : n === 1 ? '1 family' : `${fmtNum(n)} families`)
  const perTxt = (n: number) => (n === 0 ? 'no persons' : n === 1 ? '1 person' : `${fmtNum(n)} persons`)
  const conj = (f: number, p: number) => (f === 0 || p === 0 ? 'and' : 'or')

  return {
    insideEC: `There ${insideFamNow + insidePerNow === 1 ? 'is' : 'are'} ${famTxt(insideFamNow)} ${conj(insideFamNow, insidePerNow)} ${perTxt(insidePerNow)} currently taking temporary shelter in evacuation centers in ${loc} (see Annex B).`,
    outsideEC: `There ${outsideFamNow + outsidePerNow === 1 ? 'is' : 'are'} ${famTxt(outsideFamNow)} ${conj(outsideFamNow, outsidePerNow)} ${perTxt(outsidePerNow)} temporarily staying with their relatives or friends (see Annex C).`,
    totalDisplaced: (() => {
      const tf = insideFamNow + outsideFamNow
      const tp = insidePerNow + outsidePerNow
      return `There ${tf + tp === 1 ? 'is' : 'are'} ${famTxt(tf)} ${conj(tf, tp)} ${perTxt(tp)} still displaced in ${loc} (see Annex D).`
    })(),
  }
}

// IV. Damaged Houses
export function generateSectionIV(data: ReportData | null) {
  if (!data?.incidentDetails?.length) {
    return {
      text: 'A total of [No Data] houses were damaged; of which, [No Data] are totally damaged and [No Data] are partially damaged in [No Location] (see Annex E).',
      totalDamaged: 0, totallyDamaged: 0, partiallyDamaged: 0, locations: '[No Location]',
    }
  }
  const details = data.incidentDetails || []
  const totallyDamaged = sum(details.map((d) => toNum(d?.damaged_houses_assessment?.totally_damaged)))
  const partiallyDamaged = sum(details.map((d) => toNum(d?.damaged_houses_assessment?.partially_damaged)))
  const totalDamaged = totallyDamaged + partiallyDamaged
  const regions = uniq(details.map((d) => d.region || '').filter(Boolean))
  const loc =
    regions.length === 0 ? '[Location]' :
    regions.length === 1 ? regions[0] :
    regions.slice(0, -1).join(', ') + ', and ' + regions[regions.length - 1]

  const text = `A total of ${totalDamaged ? fmtNum(totalDamaged) : '[No Data]'} houses were damaged; of which, ${totallyDamaged ? fmtNum(totallyDamaged) : '[No Data]'} are totally damaged and ${partiallyDamaged ? fmtNum(partiallyDamaged) : '[No Data]'} are partially damaged in ${loc} (see Annex E).`
  return { text, totalDamaged, totallyDamaged, partiallyDamaged, locations: loc }
}

// V. Cost of Assistance
export function generateSectionV(data: ReportData | null) {
  if (!data?.assistanceReports?.length) {
    return { text: 'A total of ₱[No Data] worth of assistance was provided to the affected families; of which, ₱[No Data] from DSWD and ₱[No Data] from the Local Government Unit (LGU) (see Annex H).', totalCost: 0, dswdCost: 0, lguCost: 0, ngosCost: 0, othersCost: 0 }
  }
  const reports = data.assistanceReports || []
  let dswd = 0, lgu = 0, ngos = 0, others = 0
  for (const r of reports) {
    for (const it of r.items || []) {
      const cost = toNum(it.numeric_cost)
      const cat = (it.category || '').toUpperCase()
      const dswdCats = ['FOOD ITEMS', 'NON FOOD ITEMS', 'NON-FOOD ITEMS', 'AICS', 'AKAP', 'ECT', 'CFW', 'SLP']
      if (dswdCats.includes(cat)) dswd += cost
      else if (cat === 'LGU') lgu += cost
      else if (cat === 'NGOS' || cat === 'NGO') ngos += cost
      else others += cost
    }
  }
  const total = dswd + lgu + ngos + others
  const agencies = [
    ...(dswd ? [{ name: 'DSWD', amount: dswd }] : []),
    ...(lgu ? [{ name: 'Local Government Unit (LGU)', amount: lgu }] : []),
    ...(ngos ? [{ name: 'NGOs', amount: ngos }] : []),
    ...(others ? [{ name: 'Others', amount: others }] : []),
  ]
  let breakdown = '₱[No Data] from DSWD and ₱[No Data] from the Local Government Unit (LGU)'
  if (agencies.length === 1) breakdown = `${fmtPhp(agencies[0].amount)} from ${agencies[0].name}`
  else if (agencies.length === 2) breakdown = `${fmtPhp(agencies[0].amount)} from ${agencies[0].name} and ${fmtPhp(agencies[1].amount)} from ${agencies[1].name}`
  else if (agencies.length > 2) {
    const last = agencies[agencies.length - 1]
    breakdown = `${agencies.slice(0, -1).map(a => `${fmtPhp(a.amount)} from ${a.name}`).join(', ')}, and ${fmtPhp(last.amount)} from ${last.name}`
  }
  return { text: `A total of ${total ? fmtPhp(total) : '₱[No Data]'} worth of assistance was provided to the affected families; of which, ${breakdown} (see Annex H).`, totalCost: total, dswdCost: dswd, lguCost: lgu, ngosCost: ngos, othersCost: others }
}

// Grouping utilities
type WithChildren<T = unknown> = { children: any[] } & T

function flattenChildren(nodes: any[]): any[] {
  if (!Array.isArray(nodes)) return []
  if (nodes.length === 0) return []
  const first = nodes[0]
  if (first && !('children' in first)) return nodes
  return nodes.flatMap((n: WithChildren) => flattenChildren(n.children || []))
}

// Annex A: Affected (Barangays/Families/Persons)
export function buildAnnexA(data: ReportData | null) {
  const rows = data?.incidentDetails || []
  const mapped = rows.map((d) => ({
    region: d.region || 'Unknown Region',
    province: d.province || 'Unknown Province',
    city_municipality: d.city_municipality || 'Unknown Municipality',
    barangay: d.barangay || 'Unknown Barangay',
    families: toNum(d.affected_families),
    persons: toNum(d.affected_individuals),
  }))

  const regions = new Map<string, Map<string, Map<string, any[]>>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, new Map())
    const cities = provinces.get(r.province)!
    if (!cities.has(r.city_municipality)) cities.set(r.city_municipality, [])
    cities.get(r.city_municipality)!.push(r)
  }

  const hierarchicalData: any[] = []
  for (const [regionName, provinces] of regions) {
    const regionNode: any = { type: 'region', name: regionName, children: [] as any[], barangays: 0, families: 0, persons: 0 }
    for (const [provinceName, cities] of provinces) {
      const provinceNode: any = { type: 'province', name: provinceName, children: [] as any[], barangays: 0, families: 0, persons: 0 }
      for (const [cityName, brgys] of cities) {
        const cityNode: any = { type: 'municipality', name: cityName, children: [] as any[], barangays: brgys.length, families: sum(brgys.map(b => b.families)), persons: sum(brgys.map(b => b.persons)) }
        cityNode.children = brgys
        provinceNode.barangays += cityNode.barangays
        provinceNode.families += cityNode.families
        provinceNode.persons += cityNode.persons
        provinceNode.children.push(cityNode)
      }
      regionNode.barangays += provinceNode.barangays
      regionNode.families += provinceNode.families
      regionNode.persons += provinceNode.persons
      regionNode.children.push(provinceNode)
    }
    hierarchicalData.push(regionNode)
  }

  const totals = {
    barangays: sum(mapped.map(m => (m.barangay ? 1 : 0))),
    families: sum(mapped.map(m => m.families)),
    persons: sum(mapped.map(m => m.persons)),
  }
  return { hierarchicalData, totals }
}

// Annex B: Inside EC (cum/now)
export function buildAnnexB(data: ReportData | null) {
  const rows = data?.evacuationReports || []
  const mapped = rows.map((r) => ({
    region: r.region || 'Unknown Region',
    province: r.province || 'Unknown Province',
    city_municipality: r.city_municipality || 'Unknown Municipality',
    name: r.name_of_evacuation_center || r.name || 'Evacuation Center',
    ec_cum: 1,
    ec_now: (toNum(r.inside_ec_families_now) > 0 || toNum(r.inside_ec_persons_now) > 0) ? 1 : 0,
    fam_cum: toNum(r.inside_ec_families_cumulative),
    fam_now: toNum(r.inside_ec_families_now),
    per_cum: toNum(r.inside_ec_persons_cumulative),
    per_now: toNum(r.inside_ec_persons_now),
  }))

  const regions = new Map<string, Map<string, Map<string, any[]>>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, new Map())
    const cities = provinces.get(r.province)!
    if (!cities.has(r.city_municipality)) cities.set(r.city_municipality, [])
    cities.get(r.city_municipality)!.push(r)
  }

  const hierarchicalData: any[] = []
  for (const [regionName, provinces] of regions) {
    const regionNode: any = { type: 'region', name: regionName, children: [] as any[], evacuationCentersCum: 0, evacuationCentersNow: 0, familiesCum: 0, familiesNow: 0, personsCum: 0, personsNow: 0 }
    for (const [provinceName, cities] of provinces) {
      const provinceNode: any = { type: 'province', name: provinceName, children: [] as any[], evacuationCentersCum: 0, evacuationCentersNow: 0, familiesCum: 0, familiesNow: 0, personsCum: 0, personsNow: 0 }
      for (const [cityName, ecs] of cities) {
        const cityTotals = {
          evacuationCentersCum: sum(ecs.map((e) => e.ec_cum)),
          evacuationCentersNow: sum(ecs.map((e) => e.ec_now)),
          familiesCum: sum(ecs.map((e) => e.fam_cum)),
          familiesNow: sum(ecs.map((e) => e.fam_now)),
          personsCum: sum(ecs.map((e) => e.per_cum)),
          personsNow: sum(ecs.map((e) => e.per_now)),
        }
        const cityNode: any = { type: 'municipality', name: cityName, children: ecs, ...cityTotals }
        ;(['evacuationCentersCum','evacuationCentersNow','familiesCum','familiesNow','personsCum','personsNow'] as const).forEach(k => { provinceNode[k] += cityTotals[k] })
        provinceNode.children.push(cityNode)
      }
      ;(['evacuationCentersCum','evacuationCentersNow','familiesCum','familiesNow','personsCum','personsNow'] as const).forEach(k => { regionNode[k] += provinceNode[k] })
      regionNode.children.push(provinceNode)
    }
    hierarchicalData.push(regionNode)
  }

  const totals = {
    evacuationCentersCum: sum(mapped.map(m => m.ec_cum)),
    evacuationCentersNow: sum(mapped.map(m => m.ec_now)),
    familiesCum: sum(mapped.map(m => m.fam_cum)),
    familiesNow: sum(mapped.map(m => m.fam_now)),
    personsCum: sum(mapped.map(m => m.per_cum)),
    personsNow: sum(mapped.map(m => m.per_now)),
  }
  return { hierarchicalData, totals }
}

// Annex C: Sex & Age distribution inside ECs (NOW)
export function buildAnnexC(data: ReportData | null) {
  const rows = data?.evacuationReports || []
  type Demo = { male: number; female: number }
  type DemoGroups = {
    infant: Demo; toddler: Demo; preschool: Demo; school_age: Demo; teenage: Demo; adult: Demo; elderly: Demo;
  }
  const zero: Demo = { male: 0, female: 0 }
  const zeroGroups = (): DemoGroups => ({
    infant: { ...zero }, toddler: { ...zero }, preschool: { ...zero },
    school_age: { ...zero }, teenage: { ...zero }, adult: { ...zero }, elderly: { ...zero },
  })
  const mapDemo = (eds: EvacuationDemographicNow[] = []) => {
    const g = zeroGroups()
    for (const d of eds) {
      g.infant.male += toNum(d.infant_male_now); g.infant.female += toNum(d.infant_female_now)
      g.toddler.male += toNum(d.toddler_male_now); g.toddler.female += toNum(d.toddler_female_now)
      g.preschool.male += toNum(d.preschool_male_now); g.preschool.female += toNum(d.preschool_female_now)
      g.school_age.male += toNum(d.school_age_male_now); g.school_age.female += toNum(d.school_age_female_now)
      g.teenage.male += toNum(d.teenage_male_now); g.teenage.female += toNum(d.teenage_female_now)
      g.adult.male += toNum(d.adult_male_now); g.adult.female += toNum(d.adult_female_now)
      g.elderly.male += toNum(d.elderly_male_now); g.elderly.female += toNum(d.elderly_female_now)
    }
    return g
  }
  const mapped = rows.map((r) => ({
    region: r.region || 'Unknown Region',
    province: r.province || 'Unknown Province',
    city_municipality: r.city_municipality || 'Unknown Municipality',
    demographics: mapDemo(r.demographics || []),
  }))

  const regions = new Map<string, Map<string, any[]>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, [])
    provinces.get(r.province)!.push(r)
  }

  const add = (a: Demo, b: Demo) => ({ male: a.male + b.male, female: a.female + b.female })
  const rollup = (nodes: any[]): DemoGroups => {
    const leafs = Array.isArray(nodes) && nodes.length && nodes[0]?.demographics
      ? nodes : flattenChildren(nodes)
    const acc = zeroGroups()
    for (const l of leafs) {
      const g = l.demographics || zeroGroups()
      acc.infant = add(acc.infant, g.infant)
      acc.toddler = add(acc.toddler, g.toddler)
      acc.preschool = add(acc.preschool, g.preschool)
      acc.school_age = add(acc.school_age, g.school_age)
      acc.teenage = add(acc.teenage, g.teenage)
      acc.adult = add(acc.adult, g.adult)
      acc.elderly = add(acc.elderly, g.elderly)
    }
    return acc
  }

  const hierarchicalData: any[] = []
  for (const [regionName, provinceMap] of regions) {
    const regionNode: any = { type: 'region', name: regionName, children: [] as any[], demographics: zeroGroups() }
    for (const [pname, list] of provinceMap) {
      const provNode: any = { type: 'province', name: pname, children: list, demographics: rollup(list) }
      regionNode.children.push(provNode)
    }
    // compute region totals from its provinces
    regionNode.demographics = rollup(regionNode.children)
    hierarchicalData.push(regionNode)
  }

  const totals = rollup(mapped)
  return { hierarchicalData, totals }
}

// Annex E: Outside EC (families/persons cum/now)
export function buildAnnexE(data: ReportData | null) {
  const rows = data?.evacuationReports || []
  const mapped = rows.map((r) => ({
    region: r.region || 'Unknown Region',
    province: r.province || 'Unknown Province',
    city_municipality: r.city_municipality || 'Unknown Municipality',
    fam_cum: toNum(r.outside_ec_families_cumulative),
    fam_now: toNum(r.outside_ec_families_now),
    per_cum: toNum(r.outside_ec_persons_cumulative),
    per_now: toNum(r.outside_ec_persons_now),
  }))
  const regions = new Map<string, Map<string, any[]>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, [])
    provinces.get(r.province)!.push(r)
  }
  const hierarchicalData: any[] = []
  for (const [rname, listMap] of regions) {
    const regionNode: any = { type: 'region', name: rname, children: [] as any[], familiesCum: 0, familiesNow: 0, personsCum: 0, personsNow: 0 }
    for (const [pname, rowsP] of listMap) {
      const totals = {
        familiesCum: sum(rowsP.map((x: any) => x.fam_cum)),
        familiesNow: sum(rowsP.map((x: any) => x.fam_now)),
        personsCum: sum(rowsP.map((x: any) => x.per_cum)),
        personsNow: sum(rowsP.map((x: any) => x.per_now)),
      }
      const provNode: any = { type: 'province', name: pname, children: rowsP, ...totals }
      ;(['familiesCum','familiesNow','personsCum','personsNow'] as const).forEach(k => { regionNode[k] += totals[k] })
      regionNode.children.push(provNode)
    }
    hierarchicalData.push(regionNode)
  }
  const totals = {
    familiesCum: sum(mapped.map(m => m.fam_cum)),
    familiesNow: sum(mapped.map(m => m.fam_now)),
    personsCum: sum(mapped.map(m => m.per_cum)),
    personsNow: sum(mapped.map(m => m.per_now)),
  }
  return { hierarchicalData, totals }
}

// Annex F: Total Displaced = Inside + Outside (cum/now)
export function buildAnnexF(data: ReportData | null) {
  const rows = data?.evacuationReports || []
  const mapped = rows.map((r) => ({
    region: r.region || 'Unknown Region',
    province: r.province || 'Unknown Province',
    city_municipality: r.city_municipality || 'Unknown Municipality',
    fam_cum: toNum(r.inside_ec_families_cumulative) + toNum(r.outside_ec_families_cumulative),
    fam_now: toNum(r.inside_ec_families_now) + toNum(r.outside_ec_families_now),
    per_cum: toNum(r.inside_ec_persons_cumulative) + toNum(r.outside_ec_persons_cumulative),
    per_now: toNum(r.inside_ec_persons_now) + toNum(r.outside_ec_persons_now),
  }))
  const regions = new Map<string, Map<string, any[]>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, [])
    provinces.get(r.province)!.push(r)
  }
  const hierarchicalData: any[] = []
  for (const [rname, rowsPMap] of regions) {
    const regionNode: any = { type: 'region', name: rname, children: [] as any[], familiesCum: 0, familiesNow: 0, personsCum: 0, personsNow: 0 }
    for (const [pname, rowsP] of rowsPMap) {
      const totals = {
        familiesCum: sum(rowsP.map((x: any) => x.fam_cum)),
        familiesNow: sum(rowsP.map((x: any) => x.fam_now)),
        personsCum: sum(rowsP.map((x: any) => x.per_cum)),
        personsNow: sum(rowsP.map((x: any) => x.per_now)),
      }
      const provNode: any = { type: 'province', name: pname, children: rowsP, ...totals }
      ;(['familiesCum','familiesNow','personsCum','personsNow'] as const).forEach(k => { regionNode[k] += totals[k] })
      regionNode.children.push(provNode)
    }
    hierarchicalData.push(regionNode)
  }
  const totals = {
    familiesCum: sum(mapped.map(m => m.fam_cum)),
    familiesNow: sum(mapped.map(m => m.fam_now)),
    personsCum: sum(mapped.map(m => m.per_cum)),
    personsNow: sum(mapped.map(m => m.per_now)),
  }
  return { hierarchicalData, totals }
}

// Annex G: Damaged Houses (Total/Totally/Partially)
export function buildAnnexG(data: ReportData | null) {
  const rows = data?.incidentDetails || []
  const mapped = rows.map((d) => ({
    region: d.region || 'Unknown Region',
    province: d.province || 'Unknown Province',
    city_municipality: d.city_municipality || 'Unknown Municipality',
    totally: toNum(d?.damaged_houses_assessment?.totally_damaged),
    partially: toNum(d?.damaged_houses_assessment?.partially_damaged),
  })).map((r) => ({ ...r, total: r.totally + r.partially }))

  const regions = new Map<string, Map<string, any[]>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, [])
    provinces.get(r.province)!.push(r)
  }
  const hierarchicalData: any[] = []
  for (const [rname, rowsP] of regions) {
    const regionNode: any = { type: 'region', name: rname, children: [] as any[], total: 0, totally: 0, partially: 0 }
    for (const [pname, list] of rowsP) {
      const totals = {
        total: sum(list.map((x: any) => x.total)),
        totally: sum(list.map((x: any) => x.totally)),
        partially: sum(list.map((x: any) => x.partially)),
      }
      const provNode: any = { type: 'province', name: pname, children: list, ...totals }
      ;(['total','totally','partially'] as const).forEach(k => { regionNode[k] += totals[k] })
      regionNode.children.push(provNode)
    }
    hierarchicalData.push(regionNode)
  }
  const totals = {
    total: sum(mapped.map(m => m.total)),
    totally: sum(mapped.map(m => m.totally)),
    partially: sum(mapped.map(m => m.partially)),
  }
  return { hierarchicalData, totals }
}

// Annex H: Cost of Assistance by agency
export function buildAnnexH(data: ReportData | null) {
  const rows = data?.assistanceReports || []
  const expand: any[] = []
  for (const r of rows) {
    const base = { region: r.region || 'Unknown Region', province: r.province || 'Unknown Province', city_municipality: r.city_municipality || 'Unknown Municipality' }
    for (const it of r.items || []) {
      const cost = toNum(it.numeric_cost)
      const cat = (it.category || '').toUpperCase()
      let agency = 'OTHERS'
      if (['FOOD ITEMS', 'NON FOOD ITEMS', 'NON-FOOD ITEMS', 'AICS', 'AKAP', 'ECT', 'CFW', 'SLP'].includes(cat)) agency = 'DSWD'
      else if (cat === 'LGU') agency = 'LGU'
      else if (cat === 'NGOS' || cat === 'NGO') agency = 'NGOs'
      expand.push({ ...base, agency, amount: cost })
    }
  }
  const mapped = expand.length ? expand : [{ region: '', province: '', city_municipality: '', agency: 'DSWD', amount: 0 }]

  const regions = new Map<string, Map<string, any[]>>()
  for (const r of mapped) {
    if (!regions.has(r.region)) regions.set(r.region, new Map())
    const provinces = regions.get(r.region)!
    if (!provinces.has(r.province)) provinces.set(r.province, [])
    provinces.get(r.province)!.push(r)
  }

  const hierarchicalData: any[] = []
  for (const [rname, provinceMap] of regions) {
    const regionNode: any = { type: 'region', name: rname, children: [] as any[], dswd: 0, lgu: 0, ngos: 0, others: 0, total: 0 }
    for (const [pname, items] of provinceMap) {
      const dswd = sum(items.filter((l: any) => l.agency === 'DSWD').map((l: any) => l.amount))
      const lgu = sum(items.filter((l: any) => l.agency === 'LGU').map((l: any) => l.amount))
      const ngos = sum(items.filter((l: any) => l.agency === 'NGOs').map((l: any) => l.amount))
      const others = sum(items.filter((l: any) => l.agency === 'OTHERS').map((l: any) => l.amount))
      const total = dswd + lgu + ngos + others
      const provNode: any = { type: 'province', name: pname, children: items, dswd, lgu, ngos, others, total }
      regionNode.dswd += dswd; regionNode.lgu += lgu; regionNode.ngos += ngos; regionNode.others += others; regionNode.total += total
      regionNode.children.push(provNode)
    }
    hierarchicalData.push(regionNode)
  }

  const totals = {
    dswd: sum(mapped.filter((m: any) => m.agency === 'DSWD').map((m: any) => m.amount)),
    lgu: sum(mapped.filter((m: any) => m.agency === 'LGU').map((m: any) => m.amount)),
    ngos: sum(mapped.filter((m: any) => m.agency === 'NGOs').map((m: any) => m.amount)),
    others: sum(mapped.filter((m: any) => m.agency === 'OTHERS').map((m: any) => m.amount)),
  }
  return { hierarchicalData, totals: { ...totals, total: totals.dswd + totals.lgu + totals.ngos + totals.others } }
}

export function buildFileName(data: ReportData | null) {
  if (!data) return 'DSWD_DROMIC_Report.docx'
  const incident = data.incident || {}
  const now = new Date()
  const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return `DSWD_DROMIC_${incident.report_type || 'Report'}_${(incident.incident_name || 'Incident').replace(/\s+/g, '_')}_${formatted}.docx`
}
