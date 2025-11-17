import AnnualReportDashboard from '@/components/dashboard/annual-report-dashboard'
import MonthlyPaymentDashboard from '@/components/dashboard/monthly-payment-dashboard'
import MonthlyReportDashboard from '@/components/dashboard/monthly-report-dashboard'
import TotalSummaryDashboard from '@/components/dashboard/total-summary-dashboard'
import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const page = () => {
  return (
    <div className=" bg-[#e2f7f0] p-2 sm:p-4 flex flex-col">
      <Tabs defaultValue="annual" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 gap-1 h-auto p-1 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm">
          <TabsTrigger 
            value="annual" 
            className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
          >
            Annual Report
          </TabsTrigger>
          <TabsTrigger 
            value="monthly" 
            className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
          >
            Monthly Report
          </TabsTrigger>
          <TabsTrigger 
            value="payment" 
            className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
          >
            Monthly Payment
          </TabsTrigger>
          <TabsTrigger 
            value="summary" 
            className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
          >
            Total Summary
          </TabsTrigger>
        </TabsList>
        <TabsContent 
          value="annual" 
          className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
        >
          <AnnualReportDashboard />
        </TabsContent>
        <TabsContent 
          value="monthly" 
          className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
        >
          <MonthlyReportDashboard />
        </TabsContent>
        <TabsContent 
          value="payment" 
          className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
        >
          <MonthlyPaymentDashboard />
        </TabsContent>
        <TabsContent 
          value="summary" 
          className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
        >
          <TotalSummaryDashboard />
        </TabsContent>
      </Tabs>


  
    </div>
  )
}

export default page