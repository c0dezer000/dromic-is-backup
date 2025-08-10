"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

type UserRole = "CO" | "FO" | "LGU"

interface UserRoleContextType {
  userRole: UserRole
  setUserRole: (role: UserRole) => void
  userInfo: {
    name: string
    office: string
    jurisdiction: string
  }
}

const UserRoleContext = createContext<UserRoleContextType | undefined>(undefined)

export function useUserRole() {
  const context = useContext(UserRoleContext)
  if (!context) {
    throw new Error("useUserRole must be used within a UserRoleProvider")
  }
  return context
}

const roleInfo = {
  CO: {
    name: "Maria Santos",
    office: "Central Office",
    jurisdiction: "National",
  },
  FO: {
    name: "Juan Dela Cruz",
    office: "Field Office - Region IV-A",
    jurisdiction: "Region IV-A (CALABARZON)",
  },
  LGU: {
    name: "Ana Rodriguez",
    office: "LGU Santa Rosa",
    jurisdiction: "Santa Rosa City, Laguna",
  },
}

export function UserRoleProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>("FO")

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case "CO":
        return "default"
      case "FO":
        return "secondary"
      case "LGU":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <UserRoleContext.Provider
      value={{
        userRole,
        setUserRole,
        userInfo: roleInfo[userRole],
      }}
    >
      <div className="space-y-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{roleInfo[userRole].name}</span>
                    <Badge variant={getRoleBadgeVariant(userRole)}>
                      {userRole === "CO" && "Central Office"}
                      {userRole === "FO" && "Field Officer"}
                      {userRole === "LGU" && "Local Government Unit"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {roleInfo[userRole].office} • {roleInfo[userRole].jurisdiction}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Switch Role:</span>
                <Select value={userRole} onValueChange={(value: UserRole) => setUserRole(value)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CO">Central Office</SelectItem>
                    <SelectItem value="FO">Field Officer</SelectItem>
                    <SelectItem value="LGU">LGU</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        {children}
      </div>
    </UserRoleContext.Provider>
  )
}
