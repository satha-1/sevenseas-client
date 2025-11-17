export type AgreementStatus = 'Pending' | 'Reserved' | 'Completed' | 'Cancelled' | 'Signed' 
export type AgreementType = 'downpayment' | 'regular' | 'advancedpayment'

export type Installment = {
  date: string | Date
  amount: number
  paid: boolean
  type?: AgreementType
}

export interface InstallmentWithError extends Installment {
  error?: string
}

export type Agreement = {
  id: string;
  buyerId: {
    _id: string;
    lastName: string;
    fullName: string;
    email: string;
    mobile: string;
    address: string;
    nic: string;
  };
  siteId: {
    _id: string;
    name: string;
    address: string;
    deedDate: string;
    deedNumber: string;
    lawyerName: string;
    planNumber: string;
    planDate: string;
    surveyorName: string;
    id: string;
  };
  lotIds: {
    _id: string;
    lotNumber: string;
    size: number;
    listingPrice: number;
    pricePerPerch: number;
    status: string;
    id: string;
  }[];
  advancedPayment: number;
  totalBeforeDiscount: number;
  discountPercentage: number;
  discountAmount: number;
  totalPayment: number;
  downPayment: number;
  advancePaid?: boolean;
  teamId?: {
    _id: string;
    name: string;
  };
  installments: Installment[];
  status: AgreementStatus;
  nextPaymentDate?: string | Date;
  createdBy: {
    id: string;
    _id?: string;
    name?: string;
  };
  createdAt?: string;
  paymentTermMonths?: number;
};
