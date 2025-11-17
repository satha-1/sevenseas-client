"use client"

import React, { useState } from "react"
import {
  UserPlus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  Mail,
  Phone,
  Calendar,
  Clock,
} from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RoleGuard } from "@/components/role-guard"
import { useAuth } from "@/contexts/auth-context"
import { UserRole } from "@/types/User"
import { CreateUserDialog } from "@/components/create-user-dialog"
import { EditUserDialog } from "@/components/edit-user-dialog"
import { ChangeRoleDialog } from "@/components/change-role-dialog"
import { DeleteUserDialog } from "@/components/delete-user-dialog"
import { User } from "@/types/User"

export default function UsersPage() {
  const { getAllUsers, hasPermission } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showRoleDialog, setShowRoleDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)

  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  React.useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.resolve(getAllUsers()).then((users) => {
      if (mounted) {
        setAllUsers(users)
        setLoading(false)
      }
    })
    return () => {
      mounted = false
    }
  }, [])

  const filteredUsers = allUsers.filter((user: User) => {
    const matchesSearch =
      searchQuery === "" ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.address && user.address.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.lastActive && user.lastActive.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesRole = selectedRole === "all" || user.role === selectedRole

    return matchesSearch && matchesRole
  })

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "bg-red-100 text-red-800 border-red-200"
      case "admin":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "sales_manager":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "assistant_sales_manager":
        return "bg-green-100 text-green-800 border-green-200"
      case "sales_executive":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return ""
    }
  }

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "Super Admin"
      case "admin":
        return "Admin"
      case "sales_manager":
        return "Sales Manager"
      case "assistant_sales_manager":
        return "Assistant Sales Manager"
      case "sales_executive":
        return "Sales Executive"
      default:
        return role
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "MMM d, yyyy")
    } catch (e) {
      return "Invalid date"
    }
  }

  const formatLastActiveDateTime = (lastActive?: string): string => {
    if (!lastActive) return "N/A"

    const date = new Date(lastActive)
    
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }

    return new Intl.DateTimeFormat('en-US', options).format(date)
  }


  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "MMM d, yyyy h:mm a")
    } catch (e) {
      return "Invalid date"
    }
  }

  // Handle user selection for dialogs
  const handleUserAction = (userId: string, action: "edit" | "role" | "delete") => {
    setSelectedUser(userId)

    switch (action) {
      case "edit":
        setShowEditDialog(true)
        break
      case "role":
        setShowRoleDialog(true)
        break
      case "delete":
        setShowDeleteDialog(true)
        break
    }
  }

  return (
    <RoleGuard requiredPermission="view_users">
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground">Manage system users and their roles</p>
          </div>
          {hasPermission("create_user") && (
            <Button onClick={() => setShowCreateDialog(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          )}
        </div>

        <Tabs defaultValue="all-users" className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="all-users">All Users</TabsTrigger>
              <TabsTrigger value="active-users">Active Users</TabsTrigger>
              <TabsTrigger value="user-activity">User Activity</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search users..."
                  className="w-[250px] pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuItem onClick={() => setSelectedRole("all")}>All Roles</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setSelectedRole("super_admin")}>Super Admin</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("admin")}>Admin</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("sales_manager")}>Sales Manager</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("assistant_sales_manager")}>
                    Assistant Sales Manager
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("sales_executive")}>
                    Sales Executive
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <TabsContent value="all-users" className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead>Join Date</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                          No users found matching your criteria
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user: User) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarImage src={user.avatar || "/placeholder.svg"} />
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                              {getRoleDisplayName(user.role)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.assignedSites && user.assignedSites.length > 0 ? (
                              <p className="text-xs text-muted-foreground">
                                {user.assignedSites.join(", ")}
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground">No assigned sites</p>
                            )}
                          </TableCell>
                          <TableCell>{formatLastActiveDateTime(user.lastActive)}</TableCell>
                          <TableCell>{formatDate(user.joinDate)}</TableCell>
                          <TableCell>{user.contactNumber || "—"}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {hasPermission("edit_user") && (
                                  <DropdownMenuItem onClick={() => handleUserAction(user.id, "edit")}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit User
                                  </DropdownMenuItem>
                                )}
                                {hasPermission("assign_roles") && (
                                  <DropdownMenuItem onClick={() => handleUserAction(user.id, "role")}>
                                    <Shield className="mr-2 h-4 w-4" />
                                    Change Role
                                  </DropdownMenuItem>
                                )}
                                {hasPermission("delete_user") && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleUserAction(user.id, "delete")}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete User
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="active-users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Users</CardTitle>
                <CardDescription>Users who have logged in within the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredUsers
                    .filter((user: User) => {
                      if (!user.lastActive) return false
                      const lastActive = new Date(user.lastActive)
                      const thirtyDaysAgo = new Date()
                      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                      return lastActive >= thirtyDaysAgo
                    })
                    .map((user: User) => (
                      <Card key={user.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={user.avatar || "/placeholder.svg"} />
                              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h3 className="font-medium">{user.name}</h3>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                <span>{user.email}</span>
                              </div>
                              {user.contactNumber && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                  <Phone className="h-3 w-3" />
                                  <span>{user.contactNumber}</span>
                                </div>
                              )}
                              <div className="mt-2">
                                <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                                  {getRoleDisplayName(user.role)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                                <Clock className="h-3 w-3" />
                                <span>Last active: {formatDateTime(user.lastActive)}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="user-activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Activity</CardTitle>
                <CardDescription>Recent user activity and login history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredUsers
                    .sort((a, b) => {
                      const dateA = a.lastActive ? new Date(a.lastActive).getTime() : 0
                      const dateB = b.lastActive ? new Date(b.lastActive).getTime() : 0
                      return dateB - dateA
                    })
                    .slice(0, 10)
                    .map((user) => (
                      <div key={user.id} className="flex items-center gap-4 p-3 border rounded-md">
                        <Avatar>
                          <AvatarImage src={user.avatar || "/placeholder.svg"} />
                          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{user.name}</p>
                            <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                              {getRoleDisplayName(user.role)}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              <span>Joined: {formatDate(user.joinDate)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              <span>Last active: {formatDateTime(user.lastActive)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialogs for user management */}
      {showCreateDialog && <CreateUserDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />}

      {showEditDialog && selectedUser && (
        <EditUserDialog open={showEditDialog} onOpenChange={setShowEditDialog} userId={selectedUser} />
      )}

      {showRoleDialog && selectedUser && (
        <ChangeRoleDialog open={showRoleDialog} onOpenChange={setShowRoleDialog} userId={selectedUser} />
      )}

      {showDeleteDialog && selectedUser && (
        <DeleteUserDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog} userId={selectedUser} />
      )}
    </RoleGuard>
  )
}
