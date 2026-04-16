import Header from "@/components/header";
import Footer from "@/components/footer";
import WhatsAppFloating from "@/components/whatsappFloating";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
        {children}
        <WhatsAppFloating />
      <Footer />
    </>
  );
}