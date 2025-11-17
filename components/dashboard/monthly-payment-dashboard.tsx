import React from 'react'
import AmountCard from './amount-card'
import MonthlyPaymentTable from './monthly-payment-table'
import { MdOutlineAttachMoney } from 'react-icons/md'

const MonthlyPaymentDashboard = () => {
  return (
    <div className=' bg-[#e2f7f0] p-4 flex flex-col'>
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
  <AmountCard
  icon={MdOutlineAttachMoney}
  amount={228342103}
  topic="To Receive"
  startDate="01-09-2024"
  endDate="26-09-2024"
/>  

    <AmountCard
    icon={MdOutlineAttachMoney}
    amount={123456789}
    topic="Received"
    startDate="01-09-2024"
    endDate="26-09-2024"
/>

    <AmountCard
      icon={MdOutlineAttachMoney} 
    amount={10456789}
    topic="Total Ammount"
    startDate="01-09-2024"
    endDate="26-09-2024"
/>

</div>

<div className='mt-8'>
  <MonthlyPaymentTable />
</div>


    </div>
  )
}

export default MonthlyPaymentDashboard
