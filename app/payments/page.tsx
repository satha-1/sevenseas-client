"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { useAgreements } from "@/contexts/agreement-context"
import { usePayments } from "@/hooks/use-payments"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import Link from "next/link"
import Image from "next/image"
import {
  FileText,
  CalendarIcon,
  Upload,
  CreditCard,
  Banknote,
  Building2,
  Wallet,
  Search,
  Clock,
  User,
  MapPin,
  Plus,
  AlertCircle,
  History,
  Receipt,
  Eye,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Filter,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Agreement, Installment } from "@/types/Agreement"
import type { Payment } from "@/types/Payment"

type PaymentMethod = "cheque" | "cash" | "online_transfer" | "cash_deposit"
type PaymentType = "installment" | "downpayment" | "advance"

const PaymentMethodIcon = ({ method }: { method: PaymentMethod }) => {
  switch (method) {
    case "cheque":
      return <FileText className="h-4 w-4" />
    case "cash":
      return <Banknote className="h-4 w-4" />
    case "online_transfer":
      return <CreditCard className="h-4 w-4" />
    case "cash_deposit":
      return <Building2 className="h-4 w-4" />
    default:
      return <Wallet className="h-4 w-4" />
  }
}

const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-500 hover:bg-green-600"
      case "signed":
        return "bg-blue-500 hover:bg-blue-600"
      case "reserved":
        return "bg-yellow-500 hover:bg-yellow-600"
      case "pending":
        return "bg-orange-500 hover:bg-orange-600"
      case "cancelled":
        return "bg-red-500 hover:bg-red-600"
      default:
        return "bg-gray-500 hover:bg-gray-600"
    }
  }

  return <Badge className={cn("text-xs font-medium", getStatusColor(status))}>{status}</Badge>
}

const AgreementCard = ({
  agreement,
  onSelect,
  isSelected,
}: {
  agreement: Agreement
  onSelect: () => void
  isSelected: boolean
}) => {
  const unpaidInstallments = agreement.installments.filter((inst) => !inst.paid)
  const nextPayment = unpaidInstallments.length > 0 ? unpaidInstallments[0] : null

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-md border overflow-hidden",
        isSelected && "ring-2 ring-primary shadow-lg",
      )}
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex justify-between items-start">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-medium text-primary">
                    {agreement.buyerId.fullName ? agreement.buyerId.fullName[0] : "U"}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{agreement.buyerId.fullName}</p>
                  <p className="text-xs text-muted-foreground">#{agreement.id.slice(-6)}</p>
                </div>
              </div>
            </div>
            <StatusBadge status={agreement.status} />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="font-medium truncate">{agreement.siteId.name}</span>
          </div>

          <div className="flex flex-wrap gap-1">
            {agreement.lotIds.slice(0, 2).map((lot, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                Lot {lot.lotNumber}
              </Badge>
            ))}
            {agreement.lotIds.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{agreement.lotIds.length - 2}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Total Value</p>
              <p className="text-sm font-semibold">LKR {agreement.totalPayment.toLocaleString()}</p>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-sm font-semibold">{unpaidInstallments.length}</p>
            </div>
          </div>

          {nextPayment && (
            <div className="bg-muted/30 p-3 rounded-lg border">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-muted-foreground">Next Payment Due</span>
                <span className="text-sm font-semibold">LKR {nextPayment.amount.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{format(new Date(nextPayment.date), "MMM d, yyyy")}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const InstallmentSelector = ({
  agreement,
  selectedInstallment,
  onSelect,
}: {
  agreement: Agreement
  selectedInstallment: Installment | null
  onSelect: (installment: Installment) => void
}) => {
  const unpaidInstallments = agreement.installments.filter((inst) => !inst.paid)

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Select Installment</Label>
        <Badge variant="outline" className="text-xs">
          {unpaidInstallments.length} pending
        </Badge>
      </div>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
        {unpaidInstallments.map((installment, index) => {
          const installmentNumber = agreement.installments.indexOf(installment) + 1
          const isOverdue = new Date(installment.date) < new Date()
          const isSelected = selectedInstallment === installment

          return (
            <Card
              key={index}
              className={cn(
                "cursor-pointer transition-all duration-200 hover:shadow-md border",
                isSelected && "ring-2 ring-primary shadow-lg",
                isOverdue && !isSelected && "border-red-200 bg-red-50/50",
              )}
              onClick={() => onSelect(installment)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium",
                        isSelected && "bg-primary text-primary-foreground",
                        isOverdue && !isSelected && "bg-red-100 text-red-700",
                        !isOverdue && !isSelected && "bg-muted text-muted-foreground",
                      )}
                    >
                      {installmentNumber}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">Installment #{installmentNumber}</p>
                        {installment.type && (
                          <Badge variant="outline" className="text-xs capitalize">
                            {installment.type}
                          </Badge>
                        )}
                        {isOverdue && <Badge className="text-xs bg-red-500">Overdue</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        Due: {format(new Date(installment.date), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-lg font-semibold">LKR {installment.amount.toLocaleString()}</p>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-orange-500" />
                      <span className="text-xs text-orange-600 font-medium">Pending</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {unpaidInstallments.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="text-sm font-medium">All installments completed</p>
            <p className="text-xs">This agreement is fully paid</p>
          </div>
        )}
      </div>
    </div>
  )
}

const PaymentHistoryCard = ({ payment }: { payment: Payment }) => {
  const [showImage, setShowImage] = useState(false)

  return (
    <Card className="hover:shadow-md transition-all duration-200 border">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <PaymentMethodIcon method={payment.paymentMethod} />
            </div>
            <div>
              <p className="font-semibold text-lg">LKR {payment.paymentAmount.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground capitalize font-medium">
                {payment.paymentMethod.replace("_", " ")} • {payment.paymentType}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground font-medium">{format(new Date(payment.date), "MMM d, yyyy")}</p>
            <Badge className="text-xs bg-green-500 mt-1">Completed</Badge>
          </div>
        </div>

        {payment.notes && (
          <div className="mb-4 p-3 bg-muted/30 rounded-lg">
            <p className="text-sm text-muted-foreground">{payment.notes}</p>
          </div>
        )}

        {payment.filePath && (
          <div className="flex items-center justify-between pt-3 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Receipt className="h-4 w-4" />
              Receipt attached
            </div>
            <Button variant="ghost" size="sm" className="h-8 px-3 text-sm" onClick={() => setShowImage(!showImage)}>
              <Eye className="h-4 w-4 mr-1" />
              {showImage ? "Hide" : "View"}
            </Button>
          </div>
        )}

        {showImage && payment.filePath && (
          <div className="mt-4 pt-4 border-t">
            <div className="relative w-full h-40 bg-muted/30 rounded-lg overflow-hidden border">
              <Image
                src={`http://localhost:5002${payment.filePath}` || "/placeholder.svg"}
                alt="Payment receipt"
                fill
                className="object-contain"
                onError={() => setShowImage(false)}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function PaymentsPage() {
  const { agreements, isLoading, isError, error, refresh, updateAgreement } = useAgreements()
  const { createPayment, isLoading: isCreatingPayment } = usePayments()
  const { payments, isLoading: isLoadingPayments, refresh: refreshPayments } = usePayments()
  const { toast } = useToast()

  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState<"name" | "site" | "status" | "pending">("pending")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const itemsPerPage = 12

  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null)
  const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null)
  const [paymentType, setPaymentType] = useState<PaymentType>("installment")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash")
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentDate, setPaymentDate] = useState<Date>(new Date())
  const [specialNotes, setSpecialNotes] = useState("")
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [showPaymentForm, setShowPaymentForm] = useState(false)

  const filteredAndSortedAgreements = useMemo(() => {
    if (!agreements) return []

    const filtered = agreements.filter((agreement) => {
      const matchesSearch =
        agreement.buyerId.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agreement.siteId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agreement.id.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || agreement.status === statusFilter

      return matchesSearch && matchesStatus
    })

    filtered.sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortBy) {
        case "name":
          aValue = a.buyerId.fullName.toLowerCase()
          bValue = b.buyerId.fullName.toLowerCase()
          break
        case "site":
          aValue = a.siteId.name.toLowerCase()
          bValue = b.siteId.name.toLowerCase()
          break
        case "status":
          aValue = a.status.toLowerCase()
          bValue = b.status.toLowerCase()
          break
        case "pending":
          aValue = a.installments.filter((inst) => !inst.paid).length
          bValue = b.installments.filter((inst) => !inst.paid).length
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1
      return 0
    })

    return filtered
  }, [agreements, searchTerm, sortBy, sortOrder, statusFilter])

  const totalPages = Math.ceil(filteredAndSortedAgreements.length / itemsPerPage)
  const paginatedAgreements = filteredAndSortedAgreements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  )

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }

  const handleSortChange = (newSortBy: typeof sortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(newSortBy)
      setSortOrder("desc")
    }
    setCurrentPage(1)
  }

  const handleAgreementSelect = (agreement: Agreement) => {
    setSelectedAgreement(agreement)
    setSelectedInstallment(null)
    setPaymentAmount("")
    setShowPaymentForm(true)
  }

  const handleInstallmentSelect = (installment: Installment) => {
    setSelectedInstallment(installment)
    setPaymentAmount(installment.amount.toString())
  }

  const handlePaymentTypeChange = (type: PaymentType) => {
    setPaymentType(type)
    setSelectedInstallment(null)
    setPaymentAmount("")
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedImage(file)
    }
  }

  const handleSubmitPayment = async () => {
    if (!selectedAgreement) return

    if (paymentType === "installment" && !selectedInstallment) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select an installment to pay.",
      })
      return
    }

    if (!paymentAmount || Number.parseFloat(paymentAmount) <= 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a valid payment amount.",
      })
      return
    }

    try {
      const formData = new FormData()
      formData.append("paymentType", paymentType)
      formData.append("installmentId", selectedInstallment?.id || selectedAgreement.id)
      formData.append("paymentMethod", paymentMethod)
      formData.append("paymentAmount", paymentAmount)
      formData.append("date", paymentDate.toISOString())
      formData.append("notes", specialNotes)

      if (uploadedImage) {
        formData.append("file", uploadedImage)
      }

      await createPayment(formData)

      toast({
        title: "Payment Recorded",
        description: `Payment of LKR${Number.parseFloat(paymentAmount).toLocaleString()} has been recorded successfully.`,
      })

      setSelectedAgreement(null)
      setSelectedInstallment(null)
      setPaymentAmount("")
      setSpecialNotes("")
      setUploadedImage(null)
      setShowPaymentForm(false)

      refreshPayments()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error?.message || "Failed to record payment. Please try again.",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading agreements...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Failed to Load</h2>
            <p className="text-muted-foreground text-center mb-6">Failed to load agreements. Please try again.</p>
            <Button onClick={refresh} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-4">
              {/* <div className="flex items-center">
                <h1 className="text-xl font-semibold">Payment Management</h1>
              </div> */}
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-full max-w-[280px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search agreements..."
                  className="w-full pl-9"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
              <Link href="/agreements">
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  New Payment
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold tracking-tight mb-2">Payments</h2>
              <p className="text-muted-foreground text-lg">Record and manage customer payments with ease</p>
            </div>

            <Tabs defaultValue="make-payment" className="space-y-8">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="make-payment" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Make Payment
                </TabsTrigger>
                <TabsTrigger value="payment-history" className="flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Payment History
                </TabsTrigger>
              </TabsList>

              <TabsContent value="make-payment" className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    <Card>
                      <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold">Select Agreement</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {filteredAndSortedAgreements.length} found
                          </Badge>
                        </div>

                        <div className="space-y-3 pt-2">
                          <div className="flex gap-2">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                              <SelectTrigger className="h-9 text-xs">
                                <Filter className="h-3 w-3 mr-1" />
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="signed">Signed</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="reserved">Reserved</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                              </SelectContent>
                            </Select>

                            <Select value={sortBy} onValueChange={handleSortChange}>
                              <SelectTrigger className="h-9 text-xs">
                                <ArrowUpDown className="h-3 w-3 mr-1" />
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending Payments</SelectItem>
                                <SelectItem value="name">Customer Name</SelectItem>
                                <SelectItem value="site">Site Name</SelectItem>
                                <SelectItem value="status">Status</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto">
                          {paginatedAgreements.map((agreement) => (
                            <AgreementCard
                              key={agreement.id}
                              agreement={agreement}
                              onSelect={() => handleAgreementSelect(agreement)}
                              isSelected={selectedAgreement?.id === agreement.id}
                            />
                          ))}

                          {paginatedAgreements.length === 0 && !isLoading && (
                            <div className="text-center py-12 text-muted-foreground">
                              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                <User className="h-8 w-8" />
                              </div>
                              <p className="text-sm font-medium">No agreements found</p>
                              <p className="text-xs">Try adjusting your search or filters</p>
                            </div>
                          )}
                        </div>

                        {totalPages > 1 && (
                          <div className="flex items-center justify-between pt-4 border-t">
                            <p className="text-xs text-muted-foreground font-medium">
                              Page {currentPage} of {totalPages}
                            </p>
                            <div className="flex gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 bg-transparent"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 bg-transparent"
                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                disabled={currentPage === totalPages}
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <div className="lg:col-span-3 space-y-6">
                    {selectedAgreement && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-xl font-semibold">Payment Details</CardTitle>
                          <p className="text-sm text-muted-foreground">
                            Configure payment information for {selectedAgreement.buyerId.fullName}
                          </p>
                        </CardHeader>
                        <CardContent className="space-y-6 p-6">
                          <div className="space-y-2">
                            <Label className="text-sm font-medium">Payment Type</Label>
                            <Select
                              value={paymentType}
                              onValueChange={(value: PaymentType) => handlePaymentTypeChange(value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="installment">Installment Payment</SelectItem>
                                <SelectItem value="downpayment">Down Payment</SelectItem>
                                <SelectItem value="advance">Advance Payment</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {paymentType === "installment" && (
                            <InstallmentSelector
                              agreement={selectedAgreement}
                              selectedInstallment={selectedInstallment}
                              onSelect={handleInstallmentSelect}
                            />
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Payment Method</Label>
                              <Select
                                value={paymentMethod}
                                onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="cash">
                                    <div className="flex items-center gap-2">
                                      <Banknote className="h-4 w-4" />
                                      Cash
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="cheque">
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4" />
                                      Cheque
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="online_transfer">
                                    <div className="flex items-center gap-2">
                                      <CreditCard className="h-4 w-4" />
                                      Online Transfer
                                    </div>
                                  </SelectItem>
                                  <SelectItem value="cash_deposit">
                                    <div className="flex items-center gap-2">
                                      <Building2 className="h-4 w-4" />
                                      Cash Deposit
                                    </div>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Payment Amount (LKR)</Label>
                              <Input
                                type="number"
                                placeholder="Enter amount"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                className="text-lg font-semibold"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Payment Date</Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full justify-start text-left font-normal",
                                      !paymentDate && "text-muted-foreground",
                                    )}
                                  >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {paymentDate ? format(paymentDate, "PPP") : "Select date"}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={paymentDate}
                                    onSelect={(date) => date && setPaymentDate(date)}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Upload Receipt (Optional)</Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleImageUpload}
                                  className="hidden"
                                  id="image-upload"
                                />
                                <Label
                                  htmlFor="image-upload"
                                  className="flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer hover:bg-muted/50 transition-colors flex-1"
                                >
                                  <Upload className="h-4 w-4" />
                                  <span className="text-sm font-medium">Choose Image</span>
                                </Label>
                              </div>
                              {uploadedImage && (
                                <p className="text-sm text-muted-foreground bg-muted/30 p-2 rounded border">
                                  📎 {uploadedImage.name}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-sm font-medium">Special Notes</Label>
                            <Textarea
                              placeholder="Add any special notes about this payment..."
                              value={specialNotes}
                              onChange={(e) => setSpecialNotes(e.target.value)}
                              rows={3}
                            />
                          </div>

                          <Button
                            onClick={handleSubmitPayment}
                            className="w-full font-semibold py-3"
                            disabled={
                              !paymentAmount ||
                              (paymentType === "installment" && !selectedInstallment) ||
                              isCreatingPayment
                            }
                          >
                            {isCreatingPayment ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                                Recording Payment...
                              </>
                            ) : (
                              <>
                                <CreditCard className="mr-2 h-4 w-4" />
                                Record Payment
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    )}

                    {!selectedAgreement && (
                      <Card>
                        <CardContent className="flex items-center justify-center py-16">
                          <div className="text-center text-muted-foreground">
                            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                              <CreditCard className="h-10 w-10" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">Select an Agreement</h3>
                            <p>Choose an agreement from the left panel to record a payment</p>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="payment-history" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-xl font-semibold">Payment History</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">View all recorded payments and receipts</p>
                      </div>
                      <Button variant="outline" onClick={refreshPayments}>
                        <History className="h-4 w-4 mr-2" />
                        Refresh
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {isLoadingPayments ? (
                      <div className="flex items-center justify-center py-16">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                          <p className="text-muted-foreground font-medium">Loading payment history...</p>
                        </div>
                      </div>
                    ) : payments.length > 0 ? (
                      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {payments.map((payment) => (
                          <PaymentHistoryCard key={payment._id} payment={payment} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16 text-muted-foreground">
                        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                          <Receipt className="h-10 w-10" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">No Payment History</h3>
                        <p>Payments will appear here once recorded</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
