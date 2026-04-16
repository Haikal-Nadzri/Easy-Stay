// src/components/icons/index.tsx
import React, { useId } from "react";

type IconProps = {
  className?: string;
};

/* ================= SOCIAL ================= */

export function InstagramIcon({ className = "" }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7.5 2.75h9A4.75 4.75 0 0 1 21.25 7.5v9A4.75 4.75 0 0 1 16.5 21.25h-9A4.75 4.75 0 0 1 2.75 16.5v-9A4.75 4.75 0 0 1 7.5 2.75Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M17.5 6.6h.01"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function InstagramTrueIcon({ className }: IconProps) {
  const id = useId();
  const gradId = `ig-grad-${id}`;

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="20" x2="20" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="25%" stopColor="#FEDA77" />
          <stop offset="50%" stopColor="#DD2A7B" />
          <stop offset="75%" stopColor="#8134AF" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>

      <path
        d="M7.5 2.75h9A4.75 4.75 0 0 1 21.25 7.5v9A4.75 4.75 0 0 1 16.5 21.25h-9A4.75 4.75 0 0 1 2.75 16.5v-9A4.75 4.75 0 0 1 7.5 2.75Z"
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
      />
      <path
        d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
      />
      <path
        d="M17.5 6.6h.01"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FacebookIcon({ className = "" }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 8.5V7.2c0-.9.6-1.4 1.5-1.4H17V3h-2.2C12.7 3 11 4.6 11 6.8v1.7H9v3h2V21h3v-9.5h2.3l.7-3H14Z"
        fill="currentColor"
        opacity="0.95"
      />
    </svg>
  );
}

export function FacebookTrueIcon({ className }: IconProps) {
  const id = useId();
  const gradId = `fb-grad-${id}`;

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="24" x2="24" y2="0">
          <stop offset="0%" stopColor="#1877F2" />
          <stop offset="100%" stopColor="#0A5ED7" />
        </linearGradient>
      </defs>

      <path
        d="M14 8.5V7.2c0-.9.6-1.4 1.5-1.4H17V3h-2.2C12.7 3 11 4.6 11 6.8v1.7H9v3h2V21h3v-9.5h2.3l.7-3H14Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

export function FacebookFillIcon({ className = "" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1C0 18.1 4.4 23 10.1 24v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.7 4.6-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.4l-.5 3.5h-2.9V24C19.6 23 24 18.1 24 12.1z"
      />
    </svg>
  );
}

export function TikTokIcon({ className = "" }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14.5 3c.5 3.2 2.5 5.2 5.6 5.6v3.1c-1.9 0-3.6-.6-5.1-1.7v6.2c0 3.6-2.9 6.5-6.5 6.5S2 19.8 2 16.2s2.9-6.5 6.5-6.5c.5 0 1 .1 1.5.2v3.4c-.5-.2-1-.3-1.5-.3-1.8 0-3.2 1.4-3.2 3.2s1.4 3.2 3.2 3.2 3.2-1.4 3.2-3.2V3h3.3Z"
        fill="currentColor"
        opacity="0.95"
      />
    </svg>
  );
}

export function TikTokTrueIcon({ className }: IconProps) {
  const id = useId();
  const gradId = `tt-grad-${id}`;

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Cyan shadow (left/up) */}
      <g transform="translate(-0.7,-0.7)">
        <path
          d="M14.5 3c.5 3.2 2.5 5.2 5.6 5.6v3.1c-1.9 0-3.6-.6-5.1-1.7v6.2c0 3.6-2.9 6.5-6.5 6.5S2 19.8 2 16.2s2.9-6.5 6.5-6.5c.5 0 1 .1 1.5.2v3.4c-.5-.2-1-.3-1.5-.3-1.8 0-3.2 1.4-3.2 3.2s1.4 3.2 3.2 3.2 3.2-1.4 3.2-3.2V3h3.3Z"
          fill="#25F4EE"
        />
      </g>

      {/* Pink shadow (right/down) */}
      <g transform="translate(0.7,0.7)">
        <path
          d="M14.5 3c.5 3.2 2.5 5.2 5.6 5.6v3.1c-1.9 0-3.6-.6-5.1-1.7v6.2c0 3.6-2.9 6.5-6.5 6.5S2 19.8 2 16.2s2.9-6.5 6.5-6.5c.5 0 1 .1 1.5.2v3.4c-.5-.2-1-.3-1.5-.3-1.8 0-3.2 1.4-3.2 3.2s1.4 3.2 3.2 3.2 3.2-1.4 3.2-3.2V3h3.3Z"
          fill="#FE2C55"
        />
      </g>

      {/* Black main */}
      <path
        d="M14.5 3c.5 3.2 2.5 5.2 5.6 5.6v3.1c-1.9 0-3.6-.6-5.1-1.7v6.2c0 3.6-2.9 6.5-6.5 6.5S2 19.8 2 16.2s2.9-6.5 6.5-6.5c.5 0 1 .1 1.5.2v3.4c-.5-.2-1-.3-1.5-.3-1.8 0-3.2 1.4-3.2 3.2s1.4 3.2 3.2 3.2 3.2-1.4 3.2-3.2V3h3.3Z"
        fill="#0B0F10"
      />
    </svg>
  );
}

export function GoogleIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.7 1.23 9.2 3.25l6.9-6.9C35.9 2.1 30.4 0 24 0 14.6 0 6.6 5.4 2.6 13.2l8 6.2C12.5 13.3 17.8 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.14-2.8-.43-4H24v7.6h12.7c-.26 2-1.7 5-4.9 7l7.5 5.8c4.4-4.1 7.2-10.1 7.2-16.4z"
      />
      <path
        fill="#FBBC05"
        d="M10.6 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-8-6.2C.9 16.1 0 19 0 24s.9 7.9 2.6 10.8l8-6.2z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.4 0 11.9-2.1 15.9-5.7l-7.5-5.8c-2 1.4-4.7 2.4-8.4 2.4-6.2 0-11.5-3.8-13.4-9.2l-8 6.2C6.6 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}


/* ================= CONTACT ================= */

export function EmailIcon({ className = "" }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 6h16v12H4z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PhoneIcon({ className = "" }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 4h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2-9 0-16-7-16-16 0-1 1-2 2-2Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function LocationIcon({ className = "" }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="12"
        cy="10"
        r="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
