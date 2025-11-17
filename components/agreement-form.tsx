"use client"

import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { CardContent } from "@/components/ui/card"
import { Card } from "@/components/ui/card"
import type React from "react"
// import { useRouter } from 'next/router'
import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { format, addDays, parseISO, addMonths, isBefore } from "date-fns"
import { useMediaQuery } from "@/hooks/use-media-query"
import { UserProvider, useUsers } from "@/contexts/user-context"
import { useAuth } from "@/contexts/auth-context"
import { useAgreements } from "@/contexts/agreement-context"
import type { Agreement } from "@/types/Agreement"
import type { ClientTitle } from "@/types/Client"
import type { Lot } from "@/types/Lot"
import type { Discount } from "@/types/Discount"
import {
  CalendarIcon,
  DollarSignIcon,
  UserIcon,
  HomeIcon,
  PlusCircleIcon,
  XCircleIcon,
  AlertCircleIcon,
  CakeIcon,
} from "lucide-react"
import type { InstallmentWithError as Installment } from "@/types/Agreement"
import { useDiscounts } from "@/hooks/use-discounts"
import { useQuotationForLots } from "@/contexts/quotation-context"





interface AgreementFormProps {
  selectedLots: Lot[]
  siteId: string
  projectName: string
  teamId: string
  onClose: () => void
  onSubmit: (agreementData: any) => void
}

export function AgreementForm(props: AgreementFormProps) {
  return (
    <UserProvider>
      <AgreementFormContent {...props} />
    </UserProvider>
  )
}

function formatNumber(value: string) {
  const num = Number.parseFloat(value.replace(/,/g, ""))
  if (isNaN(num)) return ""
  return num.toLocaleString()
}

// Helper function to safely convert date strings/objects
function safeParseDate(date: string | Date | undefined, fallback: Date): Date {
  if (!date) return fallback
  if (date instanceof Date) return date
  try {
    return parseISO(date)
  } catch {
    return fallback
  }
}

function AgreementFormContent({ selectedLots, siteId, projectName, teamId, onSubmit, onClose }: AgreementFormProps) {
  // Quotation context integration
  const { quotationData, hasQuotation, saveData, clearData } = useQuotationForLots(selectedLots, siteId)
  
  // Track if quotation data was loaded when form initially opened (not during typing)
  const [wasQuotationLoaded] = useState<boolean>(!!quotationData)
  

  
  const { users, getUsersByName, addUser } = useUsers()
  // const router = useRouter()
  const { hasPermission } = useAuth()
  const { createAgreement } = useAgreements()

  const { discounts: siteDiscounts, isLoading: siteDiscountsLoading } = useDiscounts({
    siteId: siteId,
    prefetch: true,
  })

  const { discounts: globalDiscounts, isLoading: globalDiscountsLoading } = useDiscounts({
    siteId: "null",
    prefetch: true,
  })

  const canCreateUser = hasPermission("create_user")
  const canViewUsers = hasPermission("view_users")

  const [customerName, setCustomerName] = useState(quotationData?.customerName || "")
  const [advancePayment, setAdvancePayment] = useState<number>(quotationData?.advancePayment || 0)
  const [downPayment, setDownPayment] = useState<number>(quotationData?.downPayment || 0)
  const [paymentType, setPaymentType] = useState<"full" | "plan" | "custom">(quotationData?.paymentType || "plan")
  const [installments, setInstallments] = useState<Installment[]>(
    quotationData?.installments?.map(installment => ({
      ...installment,
      date: typeof installment.date === 'string' ? safeParseDate(installment.date, new Date()) : installment.date
    })) || []
  )
  const [isFormValid, setIsFormValid] = useState(false)
  const [formErrors, setFormErrors] = useState<{
    customerName?: string
    advancePayment?: string
    downPayment?: string
    installments?: string
    planStartDate?: string
    planMonths?: string
  }>({})

  const [planStartDate, setPlanStartDate] = useState<Date>(
    safeParseDate(quotationData?.planStartDate, addDays(new Date(), 30))
  )
  const [planMonths, setPlanMonths] = useState<number>(quotationData?.planMonths || 12)

  const [userSuggestions, setUserSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any | null>(quotationData?.selectedUser || null)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(quotationData?.selectedUser?._id || null)
  const [saveUserDetails, setSaveUserDetails] = useState(quotationData?.saveUserDetails || false)
  const [userFormData, setUserFormData] = useState({
    title: (quotationData?.userFormData?.title || quotationData?.selectedUser?.title || "Mr") as ClientTitle,
    firstName: quotationData?.userFormData?.firstName || quotationData?.selectedUser?.firstName || "",
    lastName: quotationData?.userFormData?.lastName || quotationData?.selectedUser?.lastName || "",
    initials: quotationData?.userFormData?.initials || quotationData?.selectedUser?.initials || "",
    email: quotationData?.userFormData?.email || quotationData?.selectedUser?.email || "",
    mobile: quotationData?.userFormData?.mobile || quotationData?.selectedUser?.mobile || "",
    birthdate: quotationData?.userFormData?.birthdate || quotationData?.selectedUser?.birthdate || "",
  })

  const [downPaymentInstallments, setDownPaymentInstallments] = useState<Installment[]>(
    quotationData?.downPaymentInstallments?.map(installment => ({
      ...installment,
      date: typeof installment.date === 'string' ? safeParseDate(installment.date, new Date()) : installment.date
    })) || []
  )
  const [showDownPaymentInstallments, setShowDownPaymentInstallments] = useState(
    quotationData?.showDownPaymentInstallments || false
  )
  const [newDownPaymentInstallment, setNewDownPaymentInstallment] = useState<{
    date: Date
    amount: number
  }>({
    date: addDays(new Date(), 7),
    amount: 0,
  })

  const [customPaymentPeriods, setCustomPaymentPeriods] = useState<
    {
      amount: number
      months: number
      id: string
    }[]
  >(quotationData?.customPaymentPeriods || [])
  const [newCustomPeriod, setNewCustomPeriod] = useState({
    amount: 0,
    months: 1,
  })
  const [remainderMonths, setRemainderMonths] = useState(quotationData?.remainderMonths || 1)

  const suggestionRef = useRef<HTMLDivElement>(null)
  const isMobile = useMediaQuery("(max-width: 640px)")
  const today = format(new Date(), "yyyy-MM-dd")
  
  // Track if form has been initialized with initial data
  const [hasInitialized, setHasInitialized] = useState(false)

  const totalLandValue = useMemo(() => selectedLots.reduce((sum, lot) => sum + lot.listingPrice, 0), [selectedLots])

  const combinedPaymentPercentage = useMemo(
    () => (totalLandValue > 0 ? ((advancePayment + downPayment) / totalLandValue) * 100 : 0),
    [totalLandValue, advancePayment, downPayment],
  )

  const remainingAmount = useMemo(
    () => Math.max(0, totalLandValue - advancePayment - downPayment),
    [totalLandValue, advancePayment, downPayment],
  )

  const { discount, discountAmount, discountsUsed } = useMemo(() => {
    let discountArray: Discount[] = []
    let discountSource = "none"

    if (
      siteDiscounts &&
      Array.isArray(siteDiscounts) &&
      siteDiscounts.length > 0
    ) {
      discountArray = siteDiscounts
      discountSource = "site-specific"
      // console.log("Using site-specific discounts:", discountArray)
    }

    else if (
      globalDiscounts &&
      Array.isArray(globalDiscounts) &&
      globalDiscounts.length > 0
    ) {
      discountArray = globalDiscounts
      discountSource = "global"
      // console.log("Using global discounts:", discountArray)
    }

    if (discountArray.length === 0) {
      // console.log("No discounts available - site response:", siteDiscounts, "global response:", globalDiscounts)
      return { discount: 0, discountAmount: 0, discountsUsed: "none" }
    }

    if (paymentType === "full") {
      const fullPaymentDiscount = discountArray.find((d: Discount) => d.type === "full_payment")
      if (fullPaymentDiscount) {
        const discountAmount = (remainingAmount * fullPaymentDiscount.percentage) / 100
        // console.log(`Applied ${discountSource} full payment discount:`, fullPaymentDiscount.percentage, "%")
        return { discount: fullPaymentDiscount.percentage, discountAmount, discountsUsed: discountSource }
      }
    }

    const totalPaidAmount = advancePayment + downPayment
    const totalPaidPercentage = totalLandValue > 0 ? (totalPaidAmount / totalLandValue) * 100 : 0

    // console.log("Total paid percentage (advance + down):", totalPaidPercentage)

    const applicableDiscount = discountArray.find((d: Discount) => {
      // console.log("Checking discount:", d)

      if (d.type !== "range") return false
      if (!d.minValue || !d.maxValue) return false

      return totalPaidPercentage >= d.minValue && totalPaidPercentage <= d.maxValue
    })

    if (applicableDiscount) {
      const discountAmount = (remainingAmount * applicableDiscount.percentage) / 100
      // console.log(
      //   `Applied ${discountSource} range discount:`,
      //   applicableDiscount.percentage,
      //   "% on remaining amount:",
      //   remainingAmount,
      // )
      return { discount: applicableDiscount.percentage, discountAmount, discountsUsed: discountSource }
    }

    return { discount: 0, discountAmount: 0, discountsUsed: discountSource }
  }, [siteDiscounts, globalDiscounts, paymentType, remainingAmount, advancePayment, downPayment, totalLandValue])

  const finalAmount = useMemo(() => remainingAmount - discountAmount, [remainingAmount, discountAmount])

  const formatCurrency = useCallback(
    (amount: number) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "LKR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount),
    [],
  )

  const calculateCustomPaymentTotal = useCallback(() => {
    return customPaymentPeriods.reduce((total, period) => total + period.amount * period.months, 0)
  }, [customPaymentPeriods])

  const calculateRemainingAmount = useCallback(() => {
    const customTotal = calculateCustomPaymentTotal()
    return Math.max(0, finalAmount - customTotal)
  }, [finalAmount, calculateCustomPaymentTotal])

  // Installment management
  const generateInstallments = useCallback(() => {
    if (paymentType === "full") {
      return [
        {
          date: addDays(new Date(), 7),
          amount: finalAmount,
          paid: false,
          type: "regular" as const,
        },
      ]
    }

    if (paymentType === "custom") {
      const installments: Installment[] = []
      let currentDate = new Date(planStartDate)

      // Add custom period installments
      customPaymentPeriods.forEach((period) => {
        for (let i = 0; i < period.months; i++) {
          installments.push({
            date: new Date(currentDate),
            amount: period.amount,
            paid: false,
            type: "regular" as const,
          })
          currentDate = addMonths(currentDate, 1)
        }
      })

      // Add remainder installments
      const customTotal = customPaymentPeriods.reduce((total, period) => total + period.amount * period.months, 0)
      const remainingAmount = Math.max(0, finalAmount - customTotal)

      if (remainingAmount > 0 && remainderMonths > 0) {
        const monthlyRemainder = remainingAmount / remainderMonths
        for (let i = 0; i < remainderMonths; i++) {
          installments.push({
            date: new Date(currentDate),
            amount: monthlyRemainder,
            paid: false,
            type: "regular" as const,
          })
          currentDate = addMonths(currentDate, 1)
        }
      }

      return installments.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    }

    // Regular payment plan
    const monthlyAmount = finalAmount / planMonths
    return Array.from({ length: planMonths }, (_, i) => ({
      date: addMonths(planStartDate, i),
      amount: monthlyAmount,
      paid: false,
      type: "regular" as const,
    }))
  }, [paymentType, planStartDate, planMonths, finalAmount, customPaymentPeriods, remainderMonths, advancePayment, downPayment, totalLandValue, remainingAmount, discountAmount])

  const handleAddCustomPeriod = () => {
    if (newCustomPeriod.amount <= 0 || newCustomPeriod.months <= 0) return

    const newPeriod = {
      ...newCustomPeriod,
      id: Date.now().toString(),
    }

    setCustomPaymentPeriods([...customPaymentPeriods, newPeriod])
    setNewCustomPeriod({ amount: 0, months: 1 })
  }

  const handleRemoveCustomPeriod = (id: string) => {
    setCustomPaymentPeriods(customPaymentPeriods.filter((period) => period.id !== id))
  }

  // Form validation
  useEffect(() => {
    const errors: typeof formErrors = {}
    // Only count regular installments (not advance/down payment installments)
    const regularInstallments = installments.filter(i => i.type === "regular" || !i.type)
    const totalRegularInstallments = regularInstallments.reduce((sum, i) => sum + i.amount, 0)
    const expectedTotal = finalAmount

    if (!customerName.trim() && !saveUserDetails) errors.customerName = "Required"
    if (
      saveUserDetails &&
      (!userFormData.firstName.trim() ||
        !userFormData.lastName.trim() ||
        !userFormData.email.trim() ||
        !userFormData.mobile.trim() ||
        !userFormData.initials.trim())
    ) {
      errors.customerName = "Complete all required fields for new customer"
    }
    if (advancePayment < 0) errors.advancePayment = "Cannot be negative"
    if (advancePayment > totalLandValue) errors.advancePayment = "Exceeds total value"
    if (downPayment < 0) errors.downPayment = "Cannot be negative"
    if (advancePayment + downPayment > totalLandValue) errors.downPayment = "Exceeds remaining value"
    if (paymentType !== "full" && Math.abs(totalRegularInstallments - expectedTotal) > 1) {
      errors.installments = "Installments don't match final amount"
    }
    if (installments.some((i) => isBefore(i.date, new Date()))) {
      errors.installments = "Contains past dates"
    }
    if (paymentType === "plan") {
      if (!planStartDate || isBefore(planStartDate, new Date())) {
        errors.planStartDate = "Invalid start date"
      }
      if (planMonths < 1 || planMonths > 240) {
        errors.planMonths = "Must be 1-240 months"
      }
    }

    setFormErrors(errors)
    setIsFormValid(Object.keys(errors).length === 0)
  }, [
    customerName,
    advancePayment,
    downPayment,
    installments,
    totalLandValue,
    paymentType,
    planStartDate,
    planMonths,
    finalAmount,
    saveUserDetails,
    userFormData.firstName,
    userFormData.lastName,
    userFormData.email,
    userFormData.mobile,
    userFormData.initials,
  ])

  // Auto-save form data to quotation context whenever any field changes
  useEffect(() => {
    // Only save if we have some meaningful data to save
    const hasData = customerName || 
                   advancePayment > 0 || 
                   downPayment > 0 || 
                   selectedUser || 
                   saveUserDetails ||
                   customPaymentPeriods.length > 0 ||
                   downPaymentInstallments.length > 0

    if (hasData) {
      const quotationData = {
        customerName,
        selectedUser,
        saveUserDetails,
        userFormData,
        advancePayment,
        downPayment,
        paymentType,
        showDownPaymentInstallments,
        downPaymentInstallments,
        planStartDate,
        planMonths,
        customPaymentPeriods,
        remainderMonths,
        installments: installments.length > 0 ? installments : undefined
      }
      
      // Use a small delay to avoid excessive saves during rapid typing
      const timeoutId = setTimeout(() => {
        saveData(quotationData)
      }, 500)
      
      return () => clearTimeout(timeoutId)
    }
  }, [
    customerName,
    selectedUser,
    saveUserDetails,
    userFormData,
    advancePayment,
    downPayment,
    paymentType,
    showDownPaymentInstallments,
    downPaymentInstallments,
    planStartDate,
    planMonths,
    customPaymentPeriods,
    remainderMonths,
    installments,
    saveData
  ])

  // User handling
  const handleCustomerNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCustomerName(value)
    setSelectedUser(null)

    if (value.length >= 2 && canViewUsers) {
      setUserSuggestions(getUsersByName(value))
      setShowSuggestions(true)
    } else {
      setUserSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleSelectUser = (user: any) => {
    setSelectedUser(user)
    setCustomerName(`${user.fullName}`)
    setUserFormData({
      title: user.title,
      firstName: user.firstName,
      lastName: user.lastName,
      initials: user.initials || "",
      email: user.email,
      mobile: user.mobile,
      birthdate: user.birthdate || "",
    })
    setShowSuggestions(false)
  }

  const handleAddDownPaymentInstallment = () => {
    if (newDownPaymentInstallment.amount <= 0) return

    const totalDownPaymentInstallments = downPaymentInstallments.reduce((sum, i) => sum + i.amount, 0)
    const remainingDownPayment = downPayment - totalDownPaymentInstallments

    if (newDownPaymentInstallment.amount > remainingDownPayment) {
      return
    }

    setDownPaymentInstallments([
      ...downPaymentInstallments,
      {
        ...newDownPaymentInstallment,
        paid: false,
        type: "downpayment",
      },
    ])

    setNewDownPaymentInstallment({
      date: addDays(new Date(), 7),
      amount: 0,
    })
  }

  const handleRemoveDownPaymentInstallment = (index: number) => {
    setDownPaymentInstallments(downPaymentInstallments.filter((_, i) => i !== index))
  }

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid || (!selectedUser && !saveUserDetails)) return

    try {
      let buyerId = selectedUser?._id
      if (saveUserDetails && !selectedUser && canCreateUser) {
        const newUser = await addUser(userFormData)
        buyerId = newUser._id
      } else if (!selectedUser && !saveUserDetails) {
        throw new Error("No customer selected")
      }

      const allPayments = [
        ...(advancePayment > 0
          ? [
              {
                date: new Date(),
                amount: advancePayment,
                paid: false,
                type: "advancedpayment" as const,
              },
            ]
          : []),
        ...(downPayment > 0
          ? showDownPaymentInstallments && downPaymentInstallments.length > 0
            ? downPaymentInstallments
            : [
                {
                  date: addDays(new Date(), 7),
                  amount: downPayment,
                  paid: false,
                  type: "downpayment" as const,
                },
              ]
          : []),
        ...installments,
      ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      // Create agreement data
      const agreementData: Omit<Agreement, "id" | "createdAt" | "updatedAt"> = {
        siteId,
        teamId,
        advancedPayment: advancePayment,
        downPayment: advancePayment + downPayment,
        totalBeforeDiscount: totalLandValue,
        totalPayment: totalLandValue - discountAmount,
        discountPercentage: discount,
        discountAmount: discountAmount,
        lotIds: selectedLots.map((lot) => lot.id),
        buyerId: buyerId ?? "",
        installments: allPayments.map((i) => ({
          date: i.date instanceof Date ? i.date.toISOString() : i.date,
          amount: i.amount,
          paid: i.paid,
          type: i.type || "regular",
        })),
        status: "Pending",
        nextPaymentDate:
          allPayments[0]?.date instanceof Date ? allPayments[0].date.toISOString() : allPayments[0]?.date,
      }

      // console.log("Creating agreement with data:", agreementData)
      await createAgreement(agreementData)
      
      // Clear quotation data after successful agreement creation
      clearData()
      
      onClose()
      // router.push('/agreements')
    } catch (error) {
      console.error("Error creating agreement:", error)
    }
  }

  // Recalculate installments when payment amounts change
  useEffect(() => {
    if (finalAmount > 0) {
      const newInstallments = generateInstallments()
      setInstallments(newInstallments)
    }
  }, [finalAmount, paymentType, planStartDate, planMonths, customPaymentPeriods, remainderMonths, generateInstallments])

  // Initialize form when quotationData changes or on mount
  useEffect(() => {
    if (quotationData && !hasInitialized) {
      // Set customer name display based on quotation data
      if (quotationData.selectedUser) {
        setCustomerName(quotationData.selectedUser.fullName)
      } else if (quotationData.customerName) {
        setCustomerName(quotationData.customerName)
      }
      
      // If we have pre-calculated installments, use them with proper date conversion
      if (quotationData.installments && quotationData.installments.length > 0) {
        const convertedInstallments = quotationData.installments.map(installment => ({
          ...installment,
          date: typeof installment.date === 'string' ? safeParseDate(installment.date, new Date()) : installment.date
        }))
        setInstallments(convertedInstallments)
        setHasInitialized(true)
        return
      }
      
      setHasInitialized(true)
    }
  }, [quotationData, hasInitialized])

  const discountsLoading = siteDiscountsLoading || globalDiscountsLoading

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Quotation Data Indicator */}
      {wasQuotationLoaded && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
          <div className="flex items-center gap-2 text-blue-700">
            <AlertCircleIcon className="h-4 w-4" />
            <span className="text-sm font-medium">Draft Quotation Loaded</span>
          </div>
          <p className="text-xs text-blue-600 mt-1">
            Your previous quotation data for these lots has been restored. Continue editing or create a new agreement.
          </p>
        </div>
      )}
      
      {/* Customer Information */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-primary" />
            Customer Information
          </h3>

          <div className="space-y-2 relative">
            <label htmlFor="customerName" className="text-sm text-muted-foreground">
              Customer Name{" "}
              {formErrors.customerName && <span className="text-red-500 text-xs">({formErrors.customerName})</span>}
            </label>
            <input
              id="customerName"
              type="text"
              className={`w-full rounded-md border ${
                formErrors.customerName ? "border-red-500" : "border-input"
              } px-3 py-2 text-sm`}
              value={customerName}
              onChange={handleCustomerNameChange}
            />

            {showSuggestions && (
              <div ref={suggestionRef} className="absolute z-10 mt-1 w-full rounded-md border bg-background shadow-lg">
                {userSuggestions.map((user) => (
                  <div
                    key={user._id}
                    className="px-3 py-2 text-sm cursor-pointer hover:bg-muted"
                    onClick={() => handleSelectUser(user)}
                  >
                    {user.fullName}
                  </div>
                ))}
              </div>
            )}
          </div>

          {!selectedUser && canCreateUser && (
            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                id="saveUser"
                checked={saveUserDetails}
                onChange={(e) => setSaveUserDetails(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <label htmlFor="saveUser" className="text-sm">
                Save as new customer
              </label>
            </div>
          )}

          {saveUserDetails && !selectedUser && (
            <div className="space-y-4 border p-4 rounded-md mt-4 bg-muted/50">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="title" className="text-sm text-muted-foreground">
                    Title*
                  </label>
                  <select
                    id="title"
                    className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                    value={userFormData.title}
                    onChange={(e) => setUserFormData((prev) => ({ ...prev, title: e.target.value as ClientTitle }))}
                    required
                  >
                    <option value="Mr">Mr</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Miss">Miss</option>
                    <option value="Dr">Dr</option>
                    <option value="Rev">Rev</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="initials" className="text-sm text-muted-foreground">
                    Initials*
                  </label>
                  <input
                    id="initials"
                    type="text"
                    className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                    value={userFormData.initials}
                    onChange={(e) => setUserFormData((prev) => ({ ...prev, initials: e.target.value }))}
                    required
                    maxLength={5}
                  />
                </div>
                <div>
                  <label htmlFor="firstName" className="text-sm text-muted-foreground">
                    First Name*
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                    value={userFormData.firstName}
                    onChange={(e) => setUserFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="text-sm text-muted-foreground">
                    Last Name*
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                    value={userFormData.lastName}
                    onChange={(e) => setUserFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="text-sm text-muted-foreground">
                    Email*
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                    value={userFormData.email}
                    onChange={(e) => setUserFormData((prev) => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="mobile" className="text-sm text-muted-foreground">
                    Phone*
                  </label>
                  <input
                    id="mobile"
                    type="tel"
                    className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                    value={userFormData.mobile}
                    onChange={(e) => setUserFormData((prev) => ({ ...prev, mobile: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="birthdate" className="text-sm text-muted-foreground">
                    Birthday
                  </label>
                  <div className="relative">
                    <input
                      id="birthdate"
                      type="date"
                      className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                      value={userFormData.birthdate}
                      onChange={(e) => setUserFormData((prev) => ({ ...prev, birthdate: e.target.value }))}
                    />
                    <CakeIcon className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Advance Payment */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <DollarSignIcon className="h-4 w-4 text-primary" />
            Advance Payment (Reservation)
          </h3>

          <div className="space-y-2">
            <label htmlFor="advancePayment" className="text-sm text-muted-foreground">
              Amount{" "}
              {formErrors.advancePayment && <span className="text-red-500 text-xs">({formErrors.advancePayment})</span>}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="advancePayment"
                type="text"
                className={`w-full rounded-md border ${
                  formErrors.advancePayment ? "border-red-500" : "border-input"
                } px-3 py-2 text-sm`}
                value={formatNumber(String(advancePayment))}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/,/g, "")
                  setAdvancePayment(Number(rawValue))
                }}
                min="0"
                max={totalLandValue}
              />
              <div className="text-sm text-muted-foreground whitespace-nowrap">{formatCurrency(advancePayment)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Down Payment */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <DollarSignIcon className="h-4 w-4 text-primary" />
            Down Payment
          </h3>

          <div className="space-y-2">
            <label htmlFor="downPayment" className="text-sm text-muted-foreground">
              Amount{" "}
              {formErrors.downPayment && <span className="text-red-500 text-xs">({formErrors.downPayment})</span>}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="downPayment"
                type="text"
                className={`w-full rounded-md border ${
                  formErrors.downPayment ? "border-red-500" : "border-input"
                } px-3 py-2 text-sm`}
                value={formatNumber(String(downPayment))}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/,/g, "")
                  setDownPayment(Number(rawValue))
                }}
                min="0"
                max={totalLandValue - advancePayment}
              />
              <div className="text-sm text-muted-foreground whitespace-nowrap">
                {formatCurrency(downPayment)} (Combined: {combinedPaymentPercentage.toFixed(1)}%)
              </div>
            </div>
          </div>

          {/* Down Payment Installments */}
          <div className="mt-4">
            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                id="showDownPaymentInstallments"
                checked={showDownPaymentInstallments}
                onChange={(e) => setShowDownPaymentInstallments(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <label htmlFor="showDownPaymentInstallments" className="text-sm">
                Pay down payment in installments
              </label>
            </div>

            {showDownPaymentInstallments && (
              <div className="mt-4 space-y-4">
                <div className="rounded-md border p-4 bg-muted/50">
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <CalendarIcon className="h-4 w-4 text-primary" />
                    Down Payment Installments
                  </h4>

                  {downPaymentInstallments.length > 0 && (
                    <div className="space-y-2 max-h-40 overflow-auto mb-4">
                      {downPaymentInstallments.map((installment, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center text-sm p-2 rounded-md border hover:bg-muted transition-colors"
                        >
                          <span>{format(installment.date, "MMM d, yyyy")}</span>
                          <div className="flex items-center gap-2">
                            <span>{formatCurrency(installment.amount)}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveDownPaymentInstallment(index)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <XCircleIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="downPaymentInstallmentDate" className="text-sm text-muted-foreground">
                        Payment Date
                      </label>
                      <input
                        id="downPaymentInstallmentDate"
                        type="date"
                        className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                        value={format(newDownPaymentInstallment.date, "yyyy-MM-dd")}
                        onChange={(e) =>
                          setNewDownPaymentInstallment((prev) => ({
                            ...prev,
                            date: parseISO(e.target.value),
                          }))
                        }
                        //min={today}
                      />
                    </div>
                    <div>
                      <label htmlFor="downPaymentInstallmentAmount" className="text-sm text-muted-foreground">
                        Amount
                      </label>
                      <input
                        id="downPaymentInstallmentAmount"
                        type="text"
                        className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                        value={formatNumber(String(newDownPaymentInstallment.amount))}
                        onChange={(e) => {
                          const rawValue = e.target.value.replace(/,/g, "")
                          setNewDownPaymentInstallment((prev) => ({ ...prev, amount: Number(rawValue) }))
                        }}
                        min="0"
                        max={downPayment - downPaymentInstallments.reduce((sum, i) => sum + i.amount, 0)}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex justify-between items-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddDownPaymentInstallment}
                      disabled={newDownPaymentInstallment.amount <= 0}
                      className="mt-2 flex items-center gap-1 bg-transparent"
                    >
                      <PlusCircleIcon className="h-4 w-4" />
                      Add Installment
                    </Button>
                    <div className="text-sm text-muted-foreground">
                      Remaining:{" "}
                      {formatCurrency(downPayment - downPaymentInstallments.reduce((sum, i) => sum + i.amount, 0))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Discount Display */}
            <div className="rounded-md bg-primary/5 p-4 space-y-2 mt-4">
              {discountsLoading && <div className="text-sm text-muted-foreground">Loading discounts...</div>}
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Discount Rate:</span>
                <span className="font-semibold text-primary">{discount}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Discount Amount:</span>
                <span className="font-semibold">{formatCurrency(discountAmount)}</span>
              </div>
              {discountsUsed !== "none" && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Discount Source:</span>
                  <span className="text-xs text-muted-foreground capitalize">{discountsUsed}</span>
                </div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between">
                <span className="text-sm font-medium">Remaining Amount:</span>
                <span className="font-semibold text-primary">{formatCurrency(finalAmount)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Type */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <DollarSignIcon className="h-4 w-4 text-primary" />
            Payment Type
          </h3>

          <div className="grid grid-cols-3 gap-4">
            <label
              className={`flex flex-col items-center justify-between p-4 border-2 rounded-md cursor-pointer ${
                paymentType === "full" ? "border-primary bg-primary/5" : "border-muted"
              }`}
            >
              <input
                type="radio"
                name="paymentType"
                value="full"
                checked={paymentType === "full"}
                onChange={() => setPaymentType("full")}
                className="hidden"
              />
              <span className="text-sm font-medium">Full Payment</span>
              <span className="text-xs text-muted-foreground">Pay remaining amount in full</span>
            </label>

            <label
              className={`flex flex-col items-center justify-between p-4 border-2 rounded-md cursor-pointer ${
                paymentType === "plan" ? "border-primary bg-primary/5" : "border-muted"
              }`}
            >
              <input
                type="radio"
                name="paymentType"
                value="plan"
                checked={paymentType === "plan"}
                onChange={() => setPaymentType("plan")}
                className="hidden"
              />
              <span className="text-sm font-medium">Payment Plan</span>
              <span className="text-xs text-muted-foreground">Pay in installments</span>
            </label>

            <label
              className={`flex flex-col items-center justify-between p-4 border-2 rounded-md cursor-pointer ${
                paymentType === "custom" ? "border-primary bg-primary/5" : "border-muted"
              }`}
            >
              <input
                type="radio"
                name="paymentType"
                value="custom"
                checked={paymentType === "custom"}
                onChange={() => setPaymentType("custom")}
                className="hidden"
              />
              <span className="text-sm font-medium">Custom Plan</span>
              <span className="text-xs text-muted-foreground">Flexible payment schedule</span>
            </label>
          </div>

          {/* Installment Plan */}
          {paymentType === "plan" && (
            <div className="space-y-4 mt-4 pt-4 border-t">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="planStartDate" className="text-sm text-muted-foreground">
                    Start Date{" "}
                    {formErrors.planStartDate && (
                      <span className="text-red-500 text-xs">({formErrors.planStartDate})</span>
                    )}
                  </label>
                  <input
                    id="planStartDate"
                    type="date"
                    className={`w-full rounded-md border ${
                      formErrors.planStartDate ? "border-red-500" : "border-input"
                    } px-3 py-2 text-sm mt-1`}
                    value={format(planStartDate, "yyyy-MM-dd")}
                    onChange={(e) => setPlanStartDate(parseISO(e.target.value))}
                    //min={today}
                  />
                </div>
                <div>
                  <label htmlFor="planMonths" className="text-sm text-muted-foreground">
                    Duration (Months){" "}
                    {formErrors.planMonths && <span className="text-red-500 text-xs">({formErrors.planMonths})</span>}
                  </label>
                  <input
                    id="planMonths"
                    type="number"
                    className={`w-full rounded-md border ${
                      formErrors.planMonths ? "border-red-500" : "border-input"
                    } px-3 py-2 text-sm mt-1`}
                    value={planMonths}
                    onChange={(e) => setPlanMonths(Number(e.target.value))}
                    min="1"
                    max="240"
                  />
                </div>
              </div>

              {/* Installment Preview */}
              <div className="rounded-md border p-4 bg-muted/50">
                <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4 text-primary" />
                  Payment Schedule Preview
                </h4>
                <div className="space-y-2 max-h-60 overflow-auto">
                  {installments.filter(i => i.type === "regular" || !i.type).map((installment, index) => (
                    <div
                      key={index}
                      className="flex justify-between text-sm p-2 rounded-md border hover:bg-muted transition-colors"
                    >
                      <span>{format(installment.date, "MMM d, yyyy")}</span>
                      <span>{formatCurrency(installment.amount)}</span>
                    </div>
                  ))}
                </div>

                {formErrors.installments && (
                  <div className="mt-2 text-sm text-red-500 flex items-center gap-1.5 bg-red-50 p-2 rounded">
                    <AlertCircleIcon className="h-4 w-4" />
                    {formErrors.installments}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Custom Payment Plan */}
          {paymentType === "custom" && (
            <div className="space-y-4 mt-4 pt-4 border-t">
              <div>
                <label htmlFor="customPlanStartDate" className="text-sm text-muted-foreground">
                  Start Date{" "}
                  {formErrors.planStartDate && (
                    <span className="text-red-500 text-xs">({formErrors.planStartDate})</span>
                  )}
                </label>
                <input
                  id="customPlanStartDate"
                  type="date"
                  className={`w-full rounded-md border ${
                    formErrors.planStartDate ? "border-red-500" : "border-input"
                  } px-3 py-2 text-sm mt-1`}
                  value={format(planStartDate, "yyyy-MM-dd")}
                  onChange={(e) => setPlanStartDate(parseISO(e.target.value))}
                  //min={today}
                />
              </div>

              {/* Custom Payment Periods */}
              <div className="rounded-md border p-4 bg-muted/50">
                <h4 className="text-sm font-medium mb-4 flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4 text-primary" />
                  Custom Payment Periods
                </h4>

                {customPaymentPeriods.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {customPaymentPeriods.map((period) => (
                      <div
                        key={period.id}
                        className="flex justify-between items-center text-sm p-3 rounded-md border bg-background hover:bg-muted transition-colors"
                      >
                        <span>
                          {formatCurrency(period.amount)} × {period.months} months ={" "}
                          {formatCurrency(period.amount * period.months)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomPeriod(period.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <XCircleIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="customPeriodAmount" className="text-sm text-muted-foreground">
                      Monthly Amount
                    </label>
                    <input
                      id="customPeriodAmount"
                      type="text"
                      className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                      value={formatNumber(String(newCustomPeriod.amount))}
                      onChange={(e) => {
                        const rawValue = e.target.value.replace(/,/g, "")
                        setNewCustomPeriod((prev) => ({ ...prev, amount: Number(rawValue) }))
                      }}
                      placeholder="Enter amount"
                    />
                  </div>
                  <div>
                    <label htmlFor="customPeriodMonths" className="text-sm text-muted-foreground">
                      Number of Months
                    </label>
                    <input
                      id="customPeriodMonths"
                      type="number"
                      className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                      value={newCustomPeriod.months}
                      onChange={(e) => setNewCustomPeriod((prev) => ({ ...prev, months: Number(e.target.value) }))}
                      min="1"
                      max="60"
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddCustomPeriod}
                  disabled={newCustomPeriod.amount <= 0 || newCustomPeriod.months <= 0}
                  className="flex items-center gap-1 bg-transparent"
                >
                  <PlusCircleIcon className="h-4 w-4" />
                  Add Payment Period
                </Button>

                {/* Remainder Section */}
                <div className="mt-6 pt-4 border-t">
                  <h5 className="text-sm font-medium mb-2">Remaining Amount</h5>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="remainingAmount" className="text-sm text-muted-foreground">
                        Amount to Distribute
                      </label>
                      <input
                        id="remainingAmount"
                        type="text"
                        className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1 bg-muted"
                        value={formatCurrency(calculateRemainingAmount())}
                        readOnly
                      />
                    </div>
                    <div>
                      <label htmlFor="remainderMonths" className="text-sm text-muted-foreground">
                        Divide Equally Over (Months)
                      </label>
                      <input
                        id="remainderMonths"
                        type="number"
                        className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                        value={remainderMonths}
                        onChange={(e) => setRemainderMonths(Number(e.target.value))}
                        min="1"
                        max="60"
                      />
                    </div>
                  </div>
                  {calculateRemainingAmount() > 0 && remainderMonths > 0 && (
                    <div className="mt-2 text-sm text-muted-foreground">
                      Monthly remainder payment: {formatCurrency(calculateRemainingAmount() / remainderMonths)}
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="mt-4 pt-4 border-t bg-primary/5 p-3 rounded-md">
                  <div className="flex justify-between text-sm">
                    <span>Custom periods total:</span>
                    <span>{formatCurrency(calculateCustomPaymentTotal())}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Remaining amount:</span>
                    <span>{formatCurrency(calculateRemainingAmount())}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium border-t pt-2 mt-2">
                    <span>Total:</span>
                    <span>{formatCurrency(calculateCustomPaymentTotal() + calculateRemainingAmount())}</span>
                  </div>
                </div>
              </div>

              {/* Custom Payment Schedule Preview */}
              <div className="rounded-md border p-4 bg-muted/50">
                <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                  <CalendarIcon className="h-4 w-4 text-primary" />
                  Payment Schedule Preview
                </h4>
                <div className="space-y-2 max-h-60 overflow-auto">
                  {installments.filter(i => i.type === "regular" || !i.type).map((installment, index) => (
                    <div
                      key={index}
                      className="flex justify-between text-sm p-2 rounded-md border hover:bg-muted transition-colors"
                    >
                      <span>{format(installment.date, "MMM d, yyyy")}</span>
                      <span>{formatCurrency(installment.amount)}</span>
                    </div>
                  ))}
                </div>

                {formErrors.installments && (
                  <div className="mt-2 text-sm text-red-500 flex items-center gap-1.5 bg-red-50 p-2 rounded">
                    <AlertCircleIcon className="h-4 w-4" />
                    {formErrors.installments}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Property Details */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <HomeIcon className="h-4 w-4 text-primary" />
            Property Details
          </h3>

          <div className="rounded-md bg-muted/50 p-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-muted-foreground">Total Property Value</span>
              <span className="text-xl font-bold text-primary">{formatCurrency(totalLandValue)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {selectedLots.map((lot) => (
                <div
                  key={lot.id}
                  className="flex items-center p-3 rounded-md bg-background border hover:border-primary transition-colors"
                >
                  <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center mr-2 text-white">
                    {lot.lotNumber}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{lot.lotNumber.startsWith("Lot") ? lot.lotNumber : `Lot ${lot.lotNumber}`}</div>
                    <div className="text-xs text-muted-foreground">{formatCurrency(lot.listingPrice)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex justify-between items-center">
        {wasQuotationLoaded && (
          <Button 
            type="button" 
            variant="ghost" 
            size="sm"
            onClick={() => {
              if (confirm('Are you sure you want to clear the saved quotation data?')) {
                clearData()
                window.location.reload() // Refresh to reset form
              }
            }}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Clear Saved Data
          </Button>
        )}
        
        <div className="flex gap-4 ml-auto">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isFormValid} variant={isFormValid ? "default" : "secondary"}>
            Create Agreement
          </Button>
        </div>
      </div>
    </form>
  )
}
