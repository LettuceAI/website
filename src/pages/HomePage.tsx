import { SEO } from "@/components/common/SEO";
import { organizationSchema, softwareSchema, websiteSchema } from "@/config/schemas";
import {
    HeroSection,
    WhySection,
    FeaturesSection,
    CommunitySection,
    GetStartedSection,
} from "@/components/landing";

export function HomePage() {
    return (
        <>
            <SEO
                path="/"
                description="Free, open source AI roleplay app for Android and desktop. Characters with long-term memory, group chats and companions. Use your own API key or local models."
                jsonLd={[organizationSchema, softwareSchema, websiteSchema]}
            />
            <HeroSection />
            <FeaturesSection />
            <WhySection />
            <CommunitySection />
            <GetStartedSection />
        </>
    );
}
