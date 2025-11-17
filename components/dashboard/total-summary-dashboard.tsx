import React from 'react'
import AmountCard from './amount-card'
import { CgFlag } from "react-icons/cg";
import { BsFillHouseDoorFill } from "react-icons/bs";
import { LuLandPlot } from "react-icons/lu";
import { MdOutlineAttachMoney } from 'react-icons/md';
import StaticsCard from './statics-card';
import TotalSummaryTable from './total-summary-table';

const TotalSummaryDashboard = () => {
  return (
    <div className='min-h-screen bg-[#e2f7f0] p-4 flex flex-col'>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'>
           
           <StaticsCard
                value={21}
                label="Total Projects"
                icon={CgFlag}

            />

            <StaticsCard
                value={351}
                label="Total Blocks"
                icon={BsFillHouseDoorFill}
            />

            
            <StaticsCard
                value={3515}
                label="Total Perch"
                icon={LuLandPlot}
            />
      


            <AmountCard
                amount={500000434}
                topic="Total Sales Value"
                icon={MdOutlineAttachMoney}
            />
        </div>
        <div className='mt-4'>
            <TotalSummaryTable />
        </div>




    </div>
  )
}

export default TotalSummaryDashboard