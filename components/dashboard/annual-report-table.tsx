'use client'
import React, { useState } from 'react'
import { Card, CardHeader } from '../ui/card'
import { Button } from '../ui/button'
import { Table, TableBody, TableFooter, TableHead, TableHeader, TableRow } from '../ui/table'
import DropdownComponent from '../drop-down-selector'

import { DatePicker } from '../date-picker'

import PaginantionDropdownComponent from '../pagination-dropdown-component'
import { FaCaretRight } from "react-icons/fa6";
import { FaCaretLeft } from "react-icons/fa6";
import monthlyReportTableData from './monthly-report-tabel-data'
import { annualReportTableData } from './annual-report-table-data'



const AnnualReportTable = () => {

    const [projectName, setProjectName] = useState('')
    const [lotNumber, setLotNumber] = useState('')
    const [customerName, setCustomerName] = useState('')
const [startYear, setStartYear] = useState('')
const [endYear, setEndYear] = useState('')
    const [itemsPerPage, setItemsPerPage] = useState('10')
    return (
        <div>

            <Card>
                <CardHeader className='flex  p-4 '>
                    <div> Table Two  </div>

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
                            label='Start Year'
                            options={[
                                { value: '2021', label: '2021' },
                                { value: '2022', label: '2022' },
                                { value: '2023', label: '2023' },
                            ]}
                            selectedOption={startYear}
                            onSelect={(value) => setStartYear(value)}
                            placeholder='Select Start Year'
                        />

                        
                        <DropdownComponent
                            label='End Year'
                            options={[
                                { value: '2021', label: '2021' },
                                { value: '2022', label: '2022' },
                                { value: '2023', label: '2023' },
                            ]}
                            selectedOption={endYear}
                            onSelect={(value) => setEndYear(value)}
                            placeholder='Select End Year'
                        />

                        <div className='flex items-end justify-between'>

                            <div className='flex gap-x-2'>
                                <Button>Apply</Button>
                                <Button variant="outline">Clear</Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="w-full px-4">
                    <div className="h-[40vh] overflow-auto scrollbar-hide">
                        <Table className="table-fixed min-w-[1750px] border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '150px' }}>Id</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Project Name</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Lot No</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Year</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>January</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>February</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>March</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>April</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>May</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>June</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>July</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>August</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>September</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>October</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>November</TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>December</TableHead>
                                    <TableHead className="bg-background text-right" style={{ width: '200px' }}>Total</TableHead>

                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {annualReportTableData.map((row, index) => (
                                    <TableRow key={index} className="hover:bg-muted/50 border-0">
                                        <TableHead className=" font-normal" style={{ width: '150px' }}>{row.id}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.projectName}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.lotNo}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.year}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.january}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.february}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.march}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.april}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.may}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.june}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.july}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.august}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.september}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.october}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.november}</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>{row.december}</TableHead>
                                        <TableHead className=" font-normal text-right" style={{ width: '200px' }}>{row.total}</TableHead>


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

export default AnnualReportTable