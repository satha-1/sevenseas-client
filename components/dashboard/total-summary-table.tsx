'use client'
import { useState } from 'react'
import DropdownComponent from '../drop-down-selector'
import { Button } from '../ui/button'
import { Card, CardHeader } from '../ui/card'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../ui/table'
// import { DateRangePicker } from '../date-range-picker'
import { FaCaretLeft, FaCaretRight } from "react-icons/fa6"
import { DatePicker } from '../date-picker'
import PaginantionDropdownComponent from '../pagination-dropdown-component'
import monthlyReportTableData from './monthly-report-tabel-data'



const TotalSummaryTable = () => {

    const [projectName, setProjectName] = useState('')
    const [lotNumber, setLotNumber] = useState('')
    const [customerName, setCustomerName] = useState('')

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
    const [itemsPerPage, setItemsPerPage] = useState('10')
    return (
        <div>

            <Card>
                <CardHeader className='flex p-4 '>
                    <div> Land Agreement Amounts </div>
                   
                </CardHeader>

                {/* Filter Section */}
                <div className='px-4 pb-4 '>
                    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-4'>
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

                     

                       



                        <DatePicker
                            selectedDate={selectedDate}
                            onDateChange={setSelectedDate}
                            placeholder="Land Owner Agreement Date"
                            label="Land Owner Agreement Date"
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
                    <div className=" overflow-auto scrollbar-hide">
                        <Table className="table-fixed  border-0">
                            <TableHeader className="sticky top-0 bg-background z-10 border-0">
                                <TableRow>
                                    <TableHead className="bg-background" style={{ width: '350px' }}></TableHead>
                                    <TableHead className="bg-background" style={{ width: '200px' }}>Description</TableHead>
                                    <TableHead className="bg-background" style={{ width: '300px' }}>Date</TableHead>
                                    <TableHead className="bg-background " style={{ width: '200px' }}>Amount</TableHead>
                                   

                                </TableRow>
                            </TableHeader>
                            <TableBody>
                              
                                    <TableRow key={1} className="hover:bg-muted/50 border-0">
                                        <TableHead className=" font-normal" style={{ width: '150px' }}>To Receive Before</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>-</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '300px' }}>-</TableHead>
                                        <TableHead className=" font-normal " style={{ width: '200px' }}>-</TableHead>
                                        

                                       
                                    </TableRow>
                                                         <TableRow key={2} className="hover:bg-muted/50 border-0">
                                        <TableHead className=" font-normal" style={{ width: '150px' }}>To Receive After</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '200px' }}>-</TableHead>
                                        <TableHead className=" font-normal" style={{ width: '300px' }}>-</TableHead>
                                        <TableHead className=" font-normal " style={{ width: '200px' }}>-</TableHead>
                                        

                                       
                                    </TableRow>
                             
                            </TableBody>

                        </Table>
                    </div>
                </div>

               





            </Card>


        </div>
    )
}

export default TotalSummaryTable