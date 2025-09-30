import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path
      d="M15.75 2.25a.75.75 0 00-1.06 1.06l.97.97a.75.75 0 001.06-1.06l-.97-.97zM17.25 6a.75.75 0 000-1.5h-.06a.75.75 0 000 1.5h.06zM19.28 7.47a.75.75 0 00-1.06-1.06l-.97.97a.75.75 0 101.06 1.06l.97-.97zM18 9.75a.75.75 0 00-1.5 0v.06a.75.75 0 001.5 0v-.06zM19.28 12.53a.75.75 0 001.06-1.06l-.97-.97a.75.75 0 00-1.06 1.06l.97.97zM15.75 13.5a.75.75 0 001.5 0h-.06a.75.75 0 00-1.5 0h.06zM14.22 7.47a.75.75 0 001.06 1.06l.97-.97a.75.75 0 10-1.06-1.06l-.97.97z"
    />
    <path
      fillRule="evenodd"
      d="M3 2.25a.75.75 0 01.75-.75h10.5a.75.75 0 01.75.75v19.5a.75.75 0 01-.75.75H3.75a.75.75 0 01-.75-.75V2.25zM4.5 3.75v16.5h9V3.75h-9z"
      clipRule="evenodd"
    />
  </svg>
);

export default LogoIcon;
