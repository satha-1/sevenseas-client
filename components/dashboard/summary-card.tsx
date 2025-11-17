import React from 'react'
import { Card, CardContent, CardHeader } from '../ui/card'

interface SummaryCardProps {
    title: string;
    content: {
        title: string;
        value: number;
    }[]
}

const SummaryCard = ({ title, content }: SummaryCardProps) => {

    


  return (
    <div className='h-full w-full'>

        <Card className='gap-y-0' >

            <CardHeader className='text-md p-4 m-0 '>
                Block Summary
            </CardHeader>

            <CardContent className='px-4 m-0 '>
{content.map((item, index) => (
    <div key={index} className='flex justify-between border-t pt-2'>
        <div className='text-gray-600 text-sm'>{item.title}</div>
        <div className='font-bold text-sm'>{item.value}</div>
    </div>
))}

            </CardContent>

            
        </Card>
        
        





    </div>
  )
}

export default SummaryCard