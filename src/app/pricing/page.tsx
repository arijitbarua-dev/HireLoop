import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PricingView from "@/app/components/PricingView";

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-[#08080a]">
            <Navbar />
            <PricingView />
            <Footer />
        </div>
    );
}