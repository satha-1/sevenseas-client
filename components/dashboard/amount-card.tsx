import React from 'react'
import { Card } from '../ui/card'


interface AmountCardProps {
    icon?: React.ComponentType<{ className?: string }>
    amount: number
    topic: string
    startDate?: string
    endDate?: string
}
const AmountCard = ({ amount, topic, startDate, endDate , icon: Icon }: AmountCardProps) => {
    return (
        <Card className='w-full h-full bg-[#e1fedf] flex flex-col p-4 shadow-xl'>
            <div className='flex gap-x-2 items-center '>
                <div>
                    {Icon && <Icon className='text-[40px] text-blue-500 border-2 border-black rounded-full p-1' />}
                </div>
                <div className='flex flex-col text-[#4b7a35] text-md font-bold '>
                    <div>LKR</div>
                    <div>{amount}</div>
                </div>
            </div>
           <div className='flex flex-col text-xs mt-4 text-gray-700'>
                <div>{topic}</div>
                {startDate && endDate && <div>{startDate} - {endDate}</div>}
            </div>
        </Card>
    )
}

export default AmountCard