import type { SVGProps } from "react";

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg {...props} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 15.75L9 12M9 12L12 15.75M9 12V3.75M17.25 9.75L15 12M15 12L12.75 9.75M15 12V20.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9 3.75C9 3.75 6.75 3.75 5.25 5.25C3.75 6.75 3.75 9 3.75 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15 20.25C15 20.25 17.25 20.25 18.75 18.75C20.25 17.25 20.25 15 20.25 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
};
