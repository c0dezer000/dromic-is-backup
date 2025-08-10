"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { CheckCircle, XCircle, MessageSquare, Clock } from "lucide-react"
import { useUserRole } from "./user-role-provider"

interface ValidationComment {
  id: string
  author_name: string
  author_role: string
  message: string
  timestamp: string
  comment_type: "question" | "clarification" | "approval" | "rejection"
}

interface ValidationItem {
  id: string
  incident_name: string
  barangay: string
  city_municipality: string
  province: string
  affected_families: number
  affected_individuals: number
  detail_status: "For Validation" | "Validated" | "Rejected"
  created_by_name: string
  reported_datetime: string
  validation_thread: ValidationComment[]
}

const mockValidationItems: ValidationItem[] = [
  {
    id: "detail-1",
    incident_name: "Typhoon Karding",
    barangay: "Balibago",
    city_municipality: "Santa Rosa",
    province: "Laguna",
    affected_families: 125,
    affected_individuals: 500,
    detail_status: "For Validation",
    created_by_name: "LGU Santa Rosa",
    reported_datetime: "2024-01-15T10:30:00",
    validation_thread: [
      {
        id: "1",
        author_name: "LGU Santa Rosa",
        author_role: "LGU",
        message:
          "Initial report submitted for Brgy. Balibago. Flooding affected 125 families with significant property damage.",
        timestamp: "2024-01-15T10:30:00",
        comment_type: "clarification",
      },
      {
        id: "2",
        author_name: "Juan Dela Cruz",
        author_role: "FO",
        message:
          "Thank you for the report. Can you provide more details about the evacuation status and current water levels?",
        timestamp: "2024-01-15T14:20:00",
        comment_type: "question",
      },
    ],
  },
]

export function ValidationWorkflow() {
  const { userRole } = useUserRole()
  const [validationItems, setValidationItems] = useState(mockValidationItems)
  const [selectedItem, setSelectedItem] = useState<ValidationItem | null>(validationItems[0])
  const [newComment, setNewComment] = useState("")

  const canValidate = userRole === "FO"

  const handleStatusChange = (itemId: string, newStatus: "Validated" | "Rejected") => {
    setValidationItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, detail_status: newStatus } : item)),
    )
    if (selectedItem?.id === itemId) {
      setSelectedItem((prev) => (prev ? { ...prev, detail_status: newStatus } : null))
    }
  }

  const handleAddComment = () => {
    if (!newComment.trim() || !selectedItem) return

    const comment: ValidationComment = {
      id: `comment-${Date.now()}`,
      author_name: userRole === "FO" ? "Juan Dela Cruz" : "LGU Office",
      author_role: userRole,
      message: newComment,
      timestamp: new Date().toISOString(),
      comment_type: "clarification",
    }

    const updatedItem = {
      ...selectedItem,
      validation_thread: [...selectedItem.validation_thread, comment],
    }

    setSelectedItem(updatedItem)
    setValidationItems((prev) => prev.map((item) => (item.id === selectedItem.id ? updatedItem : item)))
    setNewComment("")
  }

  const getCommentTypeIcon = (type: string) => {
    switch (type) {
      case "question":
        return <MessageSquare className="h-4 w-4 text-blue-500" />
      case "approval":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "rejection":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <MessageSquare className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "For Validation":
        return "default"
      case "Validated":
        return "secondary"
      case "Rejected":
        return "destructive"
      default:
        return "outline"
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[800px]">
      {/* Validation Queue */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Validation Queue
          </CardTitle>
          <CardDescription>
            {canValidate ? "Reports awaiting your validation" : "Track validation status of your reports"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {validationItems.map((item) => (
              <div
                key={item.id}
                className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedItem?.id === item.id ? "bg-blue-50 border-l-4 border-l-blue-500" : ""
                }`}
                onClick={() => setSelectedItem(item)}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium text-sm">{item.incident_name}</h4>
                    <Badge variant={getStatusBadgeVariant(item.detail_status)} className="text-xs">
                      {item.detail_status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    Brgy. {item.barangay}, {item.city_municipality}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{item.created_by_name}</span>
                    <span>{item.validation_thread.length} comments</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Validation Details */}
      <Card className="lg:col-span-2">
        {selectedItem ? (
          <>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{selectedItem.incident_name}</CardTitle>
                  <CardDescription>
                    Brgy. {selectedItem.barangay}, {selectedItem.city_municipality}, {selectedItem.province}
                  </CardDescription>
                </div>
                <Badge variant={getStatusBadgeVariant(selectedItem.detail_status)}>{selectedItem.detail_status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Report Summary */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-sm text-gray-600">Affected Families</div>
                  <div className="text-2xl font-bold">{selectedItem.affected_families}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Affected Individuals</div>
                  <div className="text-2xl font-bold">{selectedItem.affected_individuals}</div>
                </div>
              </div>

              {/* Validation Actions */}
              {canValidate && selectedItem.detail_status === "For Validation" && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleStatusChange(selectedItem.id, "Validated")}
                    className="flex items-center gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Validate & Mount
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleStatusChange(selectedItem.id, "Rejected")}
                    className="flex items-center gap-2"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </Button>
                </div>
              )}

              {/* Validation Thread */}
              <div className="space-y-4">
                <h3 className="font-semibold">Validation Communication Thread</h3>
                <div className="space-y-4 max-h-[300px] overflow-y-auto">
                  {selectedItem.validation_thread.map((comment) => (
                    <div key={comment.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          {comment.author_role === "FO" ? "FO" : comment.author_role === "LGU" ? "LG" : "CO"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{comment.author_name}</span>
                          <Badge variant="outline" className="text-xs">
                            {comment.author_role}
                          </Badge>
                          {getCommentTypeIcon(comment.comment_type)}
                          <span className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm">{comment.message}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Comment */}
                <div className="space-y-2">
                  <Textarea
                    placeholder="Add a comment or ask for clarification..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                  />
                  <Button onClick={handleAddComment} disabled={!newComment.trim()} className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Add Comment
                  </Button>
                </div>
              </div>
            </CardContent>
          </>
        ) : (
          <CardContent className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Select an item from the validation queue to view details</p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
