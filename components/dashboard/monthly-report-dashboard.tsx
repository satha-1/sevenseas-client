import React from 'react'
import AmountCard from './amount-card'
import { MdOutlineAttachMoney } from 'react-icons/md'
import { Icon } from 'lucide-react'
import { Card } from '../ui/card'
import { BsPeopleFill } from "react-icons/bs";
import SummaryCard from './summary-card'
import MonthlyReportTable from './monthly-report-table'
import StaticsCard from './statics-card'

const MonthlyReportDashboard = () => {
  return (
    <div className=' bg-[#e2f7f0] p-4 flex flex-col'>


        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
            <AmountCard
                amount={500000}
                topic="Total Sales Value"
                icon={MdOutlineAttachMoney}
            />

                      <AmountCard
                amount={500000434}
                topic="Received"
                icon={MdOutlineAttachMoney}
            />

                      <AmountCard
                amount={500000}
                topic="To Receive"
                icon={MdOutlineAttachMoney}
            />

                    <StaticsCard
                        value={209}
                        label="No of Buyers"
                        icon={BsPeopleFill}
                    />

        </div>
        <div className='mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4 '>

            <SummaryCard
                title="Block Summary"
                content={[
                    {
                        title: "Total Blocks",
                        value: 120
                    },
                    {
                        title: "Sold Blocks",
                        value: 80
                    },
                    {
                        title: "Available Blocks",
                        value: 40
                    },
                    {
                        title: "Reserved Blocks",
                        value: 10
                    },
                     {
                        title: "Reserved Blocks",
                        value: 10
                    }
                ]}
            />

            <SummaryCard
                title="Payment Summary"
                content={[{
                    title: "Total Payments",
                    value: 150
                },
                {
                    title: "Completed Payments",
                    value: 120

                }
         
                ]}
            />

             <SummaryCard
                title="Payment Summary"
                content={[{
                    title: "Total Payments",
                    value: 150
                },
                {
                    title: "Completed Payments",
                    value: 120

                }
         
                ]}
            />
                    
        </div>

        <div className='mt-4'>
            <MonthlyReportTable />
        </div>
    </div>
  )
}

export default MonthlyReportDashboard