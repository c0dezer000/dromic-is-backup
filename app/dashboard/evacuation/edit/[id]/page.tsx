import EditEvacuationClient from '@/components/evacuation/EditEvacuationClient'

interface Props {
  params: { id: string }
}

export default function Page({ params }: Props) {
  const { id } = params
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit Evacuation Center</h1>
      <EditEvacuationClient id={id} />
    </div>
  )
}
