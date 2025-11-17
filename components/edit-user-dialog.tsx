"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuth, type User } from "@/contexts/auth-context"

interface EditUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function EditUserDialog({ open, onOpenChange, userId }: EditUserDialogProps) {
  const { getUserById, updateUser } = useAuth()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [userData, setUserData] = useState<Partial<User>>({})

  useEffect(() => {
    if (open && userId) {
      const user = getUserById(userId)
      if (user) {
        setUserData({
          name: user.name,
          email: user.email,
          department: user.department || "",
          position: user.position || "",
          contactNumber: user.contactNumber || "",
        })
      }
    }
  }, [open, userId, getUserById])

  const handleChange = (field: string, value: string) => {
    setUserData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!userData.name || !userData.email) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Please fill in all required fields.",
        })
        setIsSubmitting(false)
        return
      }

      // Get current user data
      const currentUser = getUserById(userId)
      if (!currentUser) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "User not found.",
        })
        setIsSubmitting(false)
        return
      }

      // Update user
      updateUser({
        ...currentUser,
        name: userData.name || currentUser.name,
        email: userData.email || currentUser.email,
        department: userData.department,
        position: userData.position,
        contactNumber: userData.contactNumber,
      })

      toast({
        title: "User Updated",
        description: `${userData.name} has been updated successfully.`,
      })
      onOpenChange(false)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Update user information. Role changes must be done separately.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={userData.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={userData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={userData.department || ""}
                onChange={(e) => handleChange("department", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={userData.position || ""}
                onChange={(e) => handleChange("position", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contactNumber">Contact Number</Label>
              <Input
                id="contactNumber"
                value={userData.contactNumber || ""}
                onChange={(e) => handleChange("contactNumber", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
