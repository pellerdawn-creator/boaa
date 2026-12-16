import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3.5 py-2.5 text-sm text-[#1A202C] placeholder:text-[#8D9BB3] focus:outline-none focus:border-[#E31837] focus:ring-1 focus:ring-[#E31837] disabled:cursor-not-allowed disabled:bg-[#EEF2F7] disabled:text-[#4A5568]",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3.5 py-2.5 text-sm text-[#1A202C] placeholder:text-[#8D9BB3] focus:outline-none focus:border-[#E31837] focus:ring-1 focus:ring-[#E31837] disabled:cursor-not-allowed disabled:bg-[#EEF2F7]",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "block text-sm font-bold text-[#1A202C] leading-[1.2] peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
      className
    )}
    {...props}
  />
));
Label.displayName = "Label";
