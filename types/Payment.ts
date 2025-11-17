export interface Payment {
  _id: string
  paymentType: "installment" | "downpayment" | "advance"
  installmentId: string
  paymentMethod: "cheque" | "cash" | "online_transfer" | "cash_deposit"
  paymentAmount: number
  date: string
  notes?: string
  filePath?: string // Backend returns filePath instead of receiptImage
  status?: "pending" | "completed" | "failed"
  createdAt?: string
  updatedAt?: string
  createdBy?: string
}

export interface CreatePaymentRequest {
  paymentType: "installment" | "downpayment" | "advance"
  installmentId: string
  paymentMethod: "cheque" | "cash" | "online_transfer" | "cash_deposit"
  paymentAmount: string
  date: string
  notes?: string
  file?: File // Updated to match backend field name
}
