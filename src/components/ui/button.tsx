import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052C2] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:bg-[#D9E1EC] disabled:text-[#4A5568] cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#E31837] text-white hover:bg-[#C8102E] active:bg-[#A50D24]",
        primary: "bg-[#E31837] text-white hover:bg-[#C8102E] active:bg-[#A50D24]",
        navy: "bg-[#012169] text-white hover:bg-[#00174B] active:bg-[#0B1020]",
        pillNavy: "rounded-full bg-[#012169] text-white hover:bg-[#00174B]",
        destructive: "bg-[#D92D20] text-white hover:bg-[#B42318]",
        success: "bg-[#0F766E] text-white hover:bg-[#115E59]",
        warning: "bg-[#B45309] text-white hover:bg-[#92400E]",
        outline:
          "border border-[#B8C4D6] bg-white text-[#012169] hover:bg-[#F7F9FC] hover:border-[#012169]",
        ghost: "text-[#012169] hover:bg-[#EEF2F7]",
        link: "text-[#0052C2] underline underline-offset-4 hover:text-[#012169] font-normal px-0",
      },
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-8.5 rounded-[4px] px-3.5 text-xs",
        lg: "h-11 rounded-[4px] px-6 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
