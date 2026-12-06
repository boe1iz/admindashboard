'use client'

import { useState, useEffect } from 'react'
import { db } from '@/lib/firebase'
import { collection, getDocs, limit, query } from 'firebase/firestore'

type NestedCollection = {
  name: string
  count: number
  sample: unknown
}

type DayCollection = NestedCollection & {
  nested: NestedCollection[]
}

type DiagnosisRecord = {
  name?: string
  programId?: string
  count?: number
  samples?: unknown
  subCollections?: DayCollection[]
}

export default function DebugPage() {
  const [results, setResults] = useState<DiagnosisRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function diagnose() {
      const report: DiagnosisRecord[] = []
      try {
        const progSnap = await getDocs(query(collection(db, 'programs'), limit(2)))
        for (const progDoc of progSnap.docs) {
          const progData = progDoc.data()
          const subCollections: DayCollection[] = []
          const dayResults: DiagnosisRecord = { 
            programId: progDoc.id, 
            name: typeof progData.name === 'string' ? progData.name : undefined,
            subCollections,
          }

          const possibleSubs = ['days', 'Days']
          for (const sub of possibleSubs) {
            const subSnap = await getDocs(collection(db, 'programs', progDoc.id, sub))
            if (!subSnap.empty) {
              const dayDoc = subSnap.docs[0]
              const dayData = dayDoc.data()
              
              const dayInfo: DayCollection = {
                name: sub,
                count: subSnap.size,
                sample: dayData,
                nested: []
              }

              const workoutSubs = ['workouts', 'Workouts', 'exercises']
              for (const wSub of workoutSubs) {
                const wSnap = await getDocs(collection(db, 'programs', progDoc.id, sub, dayDoc.id, wSub))
                if (!wSnap.empty) {
                  dayInfo.nested.push({
                    name: wSub,
                    count: wSnap.size,
                    sample: wSnap.docs[0].data()
                  })
                }
              }
              subCollections.push(dayInfo)
            }
          }
          report.push(dayResults)
        }

        const assSnap = await getDocs(query(collection(db, 'assignments'), limit(5)))
        const assResults: DiagnosisRecord = { 
          name: 'Recent Assignments',
          count: assSnap.size,
          samples: assSnap.docs.map(d => ({ 
            _id: d.id, 
            ...d.data(),
            _types: Object.entries(d.data()).reduce((acc, [k, v]) => ({ ...acc, [k]: typeof v }), {})
          }))
        }
        report.push(assResults)

        setResults(report)
      } catch (e: unknown) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    diagnose()
  }, [])

  if (loading) return <div className="p-10 font-black uppercase tracking-widest text-xs animate-pulse text-foreground">Diagnosing database structure...</div>

  return (
    <div className="p-10 font-mono text-[10px]">
      <h1 className="text-2xl font-black mb-8 uppercase tracking-tight text-foreground">Database Diagnosis</h1>
      {results.map((res, i) => (
        <div key={i} className="mb-8 border border-slate-200 dark:border-slate-800 p-6 rounded-[20px] bg-card shadow-sm">
          <p className="font-black text-foreground uppercase tracking-widest mb-4 border-b border-slate-50 dark:border-slate-800 pb-2">{res.name} ({res.programId || 'Collection'})</p>
          {res.samples ? (
             <pre className="mt-2 text-slate-500 dark:text-slate-400 overflow-x-auto">{JSON.stringify(res.samples, null, 2)}</pre>
          ) : (
            (res.subCollections ?? []).length === 0 ? (
              <p className="text-red-500 mt-2 font-bold">No sub-collections found.</p>
            ) : (
              (res.subCollections ?? []).map((sub, j) => (
                <div key={j} className="mt-4 ml-4">
                  <p className="text-primary dark:text-blue-400 font-black uppercase underline">Sub-collection: {sub.name} ({sub.count} docs)</p>
                  <pre className="mt-2 text-slate-500 dark:text-slate-400 overflow-x-auto">{JSON.stringify(sub.sample, null, 2)}</pre>
                  {sub.nested.map((nes, k) => (
                    <div key={k} className="mt-4 ml-8 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <p className="text-blue-400 dark:text-blue-300 font-black uppercase underline">Nested Sub-collection: {nes.name} ({nes.count} docs)</p>
                      <pre className="mt-2 text-slate-400 dark:text-slate-500 overflow-x-auto">{JSON.stringify(nes.sample, null, 2)}</pre>
                    </div>
                  ))}
                </div>
              ))
            )
          )}
        </div>
      ))}
      {results.length === 0 && <p className="font-black uppercase text-slate-400 dark:text-slate-600">No programs found.</p>}
    </div>
  )
}