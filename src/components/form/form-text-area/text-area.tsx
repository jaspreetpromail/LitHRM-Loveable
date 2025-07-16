// import cn from "@/utils/cn";
// import React from "react";

// const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
//   ({ className, ...props }, ref) => {
//     const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
//       e.target.style.height = 'auto'; // reset height
//       e.target.style.height = `${e.target.scrollHeight}px`; // adjust height
//     };

//     return (
//       <textarea
//         {...props}
//         ref={ref}
//         onInput={handleInput}
//         className={cn(
//           'w-full overflow-hidden resize-none rounded-md border border-input-border bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed',
//           className
//         )}
//         rows={1}
//       />
//     );
//   }
// );

// Textarea.displayName = 'Textarea';
// export default Textarea;
