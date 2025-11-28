/// <reference types="vite/client" />
declare global {
  interface Window {
    Razorpay: new (options: any) => {
      open: () => void;
      // Add other Razorpay instance methods as needed
    };
  }
}

export {}; // This file needs to be a module
