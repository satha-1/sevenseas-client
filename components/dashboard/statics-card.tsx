
import React from "react";
import { Card } from "../ui/card";


interface StaticsCardProps {
    icon: React.ComponentType<{ className?: string }>;
    value: React.ReactNode;
    label: string;
}

const StaticsCard: React.FC<StaticsCardProps> = ({
    icon: Icon,
    value,
    label,
}) => (
    <Card className="w-full h-full bg-[#e1fedf] flex flex-col p-4 shadow-xl">
        <div className="flex gap-x-2 items-center ">
            <div>
                <Icon className="text-[40px] text-blue-500 border-2 border-black rounded-full p-1" />
            </div>
            <div className="flex flex-col text-[#4b7a35] text-3xl font-bold ">
                <div>{value}</div>
            </div>
        </div>
        <div className="flex flex-col text-xs mt-4 text-gray-700">
            {label}
        </div>
    </Card>
);

export default StaticsCard;