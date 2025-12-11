import { ButtonHTMLAttributes, forwardRef } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", ...props }, ref) => {
        const variants = {
            primary: "bg-primary text-white hover:bg-red-700 shadow-md",
            secondary: "bg-white text-gray-900 hover:bg-gray-50 border border-gray-200 shadow-sm",
            outline: "border-2 border-primary text-primary hover:bg-red-50",
            ghost: "hover:bg-red-50 text-primary",
        };

        const sizes = {
            sm: "h-9 px-4 text-sm rounded-lg",
            md: "h-11 px-6 text-base rounded-xl",
            lg: "h-14 px-8 text-lg rounded-2xl",
        };

        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flexitems-center justify-center font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none active:scale-95",
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button, cn };
