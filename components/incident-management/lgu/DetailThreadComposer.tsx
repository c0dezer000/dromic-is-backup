"use client";
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

type Props = {
  detailId: string | number
  incidentId: string | number
  onPosted?: (payload: any) => void
}

export default function DetailThreadComposer({ detailId, incidentId, onPosted }: Props) {
  const [text, setText] = useState('')
  const [posting, setPosting] = useState(false)

  const handlePost = async () => {
    if (!text.trim()) return toast.error('Enter a message')
    setPosting(true)
    try {
      const res = await fetch(`/api/incidents/${incidentId}/details/${detailId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: text })
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        toast.error(json?.error || 'Failed to post message')
        return
      }
      setText('')
      toast.success('Message posted')
      onPosted?.(json)
    } catch (e) {
      console.error('Post message error', e)
      toast.error('Failed to post')
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="mt-2">
      <textarea
        className="w-full border rounded-md px-3 py-2 text-sm"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a reply..."
      />
      <div className="mt-2 flex justify-end">
        <Button size="sm" onClick={handlePost} disabled={posting || !text.trim()}>
          {posting ? 'Posting...' : 'Post'}
        </Button>
      </div>
    </div>
  )
}
