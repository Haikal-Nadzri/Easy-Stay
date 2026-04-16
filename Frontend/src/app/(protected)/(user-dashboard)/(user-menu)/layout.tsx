"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import UserMenu from "@/components/user-menu";
import Header from "@/components/header2";
import Footer from "@/components/footer";
import WhatsAppFloating from "@/components/whatsappFloating";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
 

  return (
    <>
      <Header />
          {children}
          <WhatsAppFloating />
      <Footer />
    </>
  );
}
