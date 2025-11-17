'use client'
import React, { useState } from 'react'
import { Card, CardHeader } from '../ui/card'
import { Button } from '../ui/button'
import { Table, TableBody, TableFooter, TableHead, TableHeader, TableRow } from '../ui/table'
import DropdownComponent from '../drop-down-selector'
import { DateRangePicker } from '../date-range-picker'
import type { DateRange } from "react-day-picker"
import { SwitchButton } from '../switch-button'
import { monthlyPaymentTableData } from './payment-table-data'
import PaginantionDropdownComponent from '../pagination-dropdown-component'
import { FaCaretRight } from "react-icons/fa6";
import { FaCaretLeft } from "react-icons/fa6";


const MonthlyPaymentTable = () => {

    const [projectName, setProjectName] = useState('')
    const [lotNumber, setLotNumber] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [landStatus, setLandStatus] = useState('')
    const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
    const [itemsPerPage, setItemsPerPage] = useState('10')
    return (
        <div>

            <Card>
                <CardHeader className='flex justify-between items-center p-4 flex-row'>
                    <div> Table One  </div>
                    <Button>Download CSV</Button>
                </CardHeader>

                {/* Filter Section */}
                <div className='px-4 pb-4 '>
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-4'>
                        <DropdownComponent
                            label='Project Name'
                            options={[
                                { value: 'project1', label: 'Project 1' },
                                { value: 'project2', label: 'Project 2' },
                            ]}
                            selectedOption={projectName}
                            onSelect={(value) => setProjectName(value)}
                            placeholder='Select Project Name'
                        />

                        <DropdownComponent
                            label='Lot Number'
                            options={[
                                { value: 'lot1', label: 'Lot 1' },
                                { value: 'lot2', label: 'Lot 2' },
                            ]}
                            selectedOption={lotNumber}
                            onSelect={(value) => setLotNumber(value)}
                            placeholder='Select Lot Number'
                        />

                        <DropdownComponent
                            label='Customer Name'
                            options={[
                                { value: 'customer1', label: 'Customer 1' },
                                { value: 'customer2', label: 'Customer 2' },
                            ]}
                            selectedOption={customerName}
                            onSelect={(value) => setCustomerName(value)}
                            placeholder='Select Customer Name'
                        />

                        <DropdownComponent
                            label='Land Status'
                            options={[
                                { value: 'land1', label: 'Land 1' },
                                { value: 'land2', label: 'Land 2' },
                            ]}
                            selectedOption={landStatus}
                            onSelect={(value) => setLandStatus(value)}
                            placeholder='Select Land Status'
                        />

                        <DateRangePicker
                            selectedDate={dateRange}
                            onDateChange={setDateRange}
                            placeholder="Select payment date range"
                            label="Payment Period"
                        />

                        <div className='flex items-end justify-between'>
                            <SwitchButton />
                            <div className='flex gap-x-2'>
                                <Button>Apply</Button>
                                <Button variant="outline">Clear</Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="w-full px-4">
                    <div className="h-[43vh] overflow-auto scrollbar-hide">
                        <Table className="table-fixed min-w-[1750px] border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '250px' }}>Project Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '300px' }}>Customer Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Lot No</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Payment Note</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Payment Type</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Date</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Amount</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Balance</TableHead>
                                    <TableHead className="bg-background text-right" style={{ width: '200px' }}>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {monthlyPaymentTableData.map((row, index) => (
                                    <TableRow key={index} className="hover:bg-muted/50 border-0">
                                        <TableHead className=" font-normal" style={{ width: '250px' }}>{row.projectName}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '300px' }}>{row.customerName}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.lotNo}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.paymentNote}</TableHead>
                                        <TableHead className="font-normal" style={{ width: '200px' }}>{row.paymentType}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.date}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.amount}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.balance}</TableHead>
                                        <TableHead className=" font-normal text-right" style={{ width: '200px' }}>{row.status}</TableHead>
                                    </TableRow>
                                ))}
                            </TableBody>

                        </Table>
                    </div>
                </div>

                <div className='flex h-full w-full items-end lg:justify-end justify-center my-4 '>
                    <div className='  w-auto  gap-x-2  flex items-center justify-center '>
                        
                        <div>
                            Rows Per Page:
                        </div>

                        <div>
                            <PaginantionDropdownComponent
                                label=''
                                options={[
                                    { value: '5', label: '5' },
                                    { value: '10', label: '10' },
                                    { value: '20', label: '20' },
                                ]}
                                selectedOption={itemsPerPage}
                                onSelect={(value) => setItemsPerPage(value)}
                               
                            />
                        </div>

                        <div>
                            1-10 of 100
                        </div>

                        <div className='flex gap-x-2 px-2'>
                           <FaCaretLeft className='cursor-pointer' />
                           <FaCaretRight className='cursor-pointer' />
                        </div>
                    </div>
                </div>





            </Card>


        </div>
    )
}

export default MonthlyPaymentTable