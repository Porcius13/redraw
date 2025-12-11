import { HTMLAttributes, forwardRef } from "react";
import { cn } from "./Button";

const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                "bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50 overflow-hidden",
                className
            )}
            {...props}
        />
    )
);
Card.displayName = "Card";

export { Card };
