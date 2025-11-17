import React from 'react'
import AnnualReportTable from './annual-report-table'

const AnnualReportDashboard = () => {
  return (
    <div className=' bg-[#e2f7f0] p-4 flex flex-col'>
        
        <AnnualReportTable />
        
        <div className='grid bg-white rounded-xl  shadow-lg p-4  grid-cols-4 lg:grid-cols-8 xl:grid-cols-12  mt-4 text-sm gap-y-4'>
<div>
    <div>January</div>
    <div>3746382</div>
</div>

<div>
    <div>February</div>
    <div>3746382</div>
</div>

<div>
    <div>March</div>
    <div>3746382</div>
</div>

<div>
    <div>April</div>
    <div>3746382</div>
</div>


<div>
    <div>May</div>
    <div>3746382</div>
</div>

<div>
    <div>June</div>
    <div>3746382</div>
</div>

<div>
    <div>July</div>
    <div>3746382</div>
</div>

<div>
    <div>August</div>
    <div>3746382</div>
</div>

<div>
    <div>September</div>
    <div>3746382</div>

</div>

<div>
    <div>October</div>
    <div>3746382</div>
</div>

<div>
    <div>November</div>
    <div>3746382</div>
</div>

<div>
    <div>December</div>
    <div>3746382</div>
</div>

<div>
    <div>Total</div>
    <div>44800000</div>
</div>
        </div>
        
        
        </div>
  )
}

export default AnnualReportDashboard