import { LegalPage, LegalSection } from "@/components/common/LegalPage";
import { SEO } from "@/components/common/SEO";
import { Link } from "react-router-dom";

export function TermsPage() {
    return (
        <>
        <SEO
            title="Terms of Service"
            description="LettuceAI Terms of Service — your responsibilities, acceptable use, and legal terms."
            path="/terms"
        />
        <LegalPage title="Terms of Service" lead="Effective March 29, 2026. The rules for using the app, the website and everything around them." path="/terms">
                    <p className="text-[17px] leading-relaxed text-white/75">
                        These Terms of Service ("Terms") govern your use of the
                        LettuceAI app, website, and related materials provided
                        by LettuceAI ("we," "us," or "our"). By using
                        LettuceAI, you agree to these Terms. If you do not
                        agree, do not use the app.
                    </p>

                    <LegalSection title="1. What LettuceAI Is">
                        <p>
                            LettuceAI is open source, local-first software for
                            roleplay, storytelling, character management, and
                            related AI-assisted features. LettuceAI is not a
                            hosted social network, community platform, or
                            managed account system. We do not currently provide
                            first-party user accounts for ordinary app use.
                        </p>
                    </LegalSection>

                    <LegalSection title="2. Eligibility">
                        <p>
                            You must be at least 18 years old, and legally able
                            to enter into these Terms, to use LettuceAI.
                        </p>
                    </LegalSection>

                    <LegalSection title="3. License">
                        <p>
                            LettuceAI is open source software. Your rights to
                            use, copy, modify, and distribute the code are
                            governed by the open source license published with
                            the repository. These Terms do not replace or narrow
                            rights granted to you under that open source
                            license. If there is a conflict between these Terms
                            and the repository's open source license as to the
                            software code itself, the open source license
                            controls.
                        </p>
                        <p className="mt-3">You may not use the app, website, or related infrastructure to:</p>
                        <ul>
                            <li>Remove or obscure proprietary notices</li>
                            <li>
                                Circumvent security or technical restrictions
                            </li>
                            <li>
                                Interfere with the normal operation of the app,
                                website, or related infrastructure
                            </li>
                            <li>
                                Use LettuceAI in violation of applicable law
                            </li>
                        </ul>
                    </LegalSection>

                    <LegalSection title="4. Your Content And Responsibility">
                        <p>
                            LettuceAI is a tool. You are solely responsible for
                            the content you create, import, store, export, sync,
                            or send through it. This includes:
                        </p>
                        <ul>
                            <li>Chats and prompts</li>
                            <li>
                                Characters, personas, lorebooks, and templates
                            </li>
                            <li>
                                Images, attachments, and generated content
                            </li>
                            <li>
                                API keys, model settings, and connected provider
                                configurations
                            </li>
                            <li>
                                Anything you send to third-party providers
                                through the app
                            </li>
                        </ul>
                        <p className="mt-3">
                            You are also responsible for making sure you have
                            the rights needed to use any content you import,
                            process, or share. You are solely responsible for
                            any sexual, explicit, violent, or otherwise
                            sensitive content you create, import, store, export,
                            sync, process, or send through LettuceAI, whether
                            you are using local models or third-party providers.
                        </p>
                    </LegalSection>

                    <LegalSection title="5. Third-Party Providers And Services">
                        <p>
                            LettuceAI allows you to connect third-party
                            providers and services, including AI model
                            providers, voice providers, discovery sources, model
                            repositories, and custom endpoints. You are solely
                            responsible for:
                        </p>
                        <ul>
                            <li>Choosing which providers to use</li>
                            <li>
                                Your provider accounts, API keys, and billing
                            </li>
                            <li>
                                Reviewing the terms, privacy policies, and
                                content rules of those providers
                            </li>
                            <li>
                                Any data you send to them through the app
                            </li>
                        </ul>
                        <p className="mt-3">
                            We are not responsible for third-party availability,
                            output, pricing, retention, moderation, downtime, or
                            security.
                        </p>
                    </LegalSection>

                    <LegalSection title="6. No App Fee And No First-Party Billing">
                        <p>
                            We do not charge users for access to the LettuceAI
                            app itself. If you use third-party AI, voice, or
                            other services through the app, those providers may
                            charge you directly. Those charges are between you
                            and the provider. We do not process those payments,
                            do not control those prices, and are not responsible
                            for third-party billing.
                        </p>
                    </LegalSection>

                    <LegalSection title="7. Acceptable Use Rules">
                        <p>You may not use LettuceAI:</p>
                        <ul>
                            <li>For unlawful activity</li>
                            <li>
                                To infringe intellectual property, privacy,
                                publicity, or other rights
                            </li>
                            <li>
                                To distribute malware or malicious code
                            </li>
                            <li>
                                To abuse third-party services, rate limits,
                                billing systems, or endpoints
                            </li>
                            <li>
                                To evade provider restrictions or use
                                unauthorized credentials
                            </li>
                            <li>
                                In ways that could harm the app, website, our
                                infrastructure, or other people
                            </li>
                        </ul>
                        <p className="mt-3">
                            If we provide a website, download service, analytics
                            endpoint, or support channel, you may not abuse
                            those services either.
                        </p>
                    </LegalSection>

                    <LegalSection title="8. No Duty To Monitor Local Content">
                        <p>
                            Because LettuceAI is local-first software and not a
                            hosted community service, we do not generally
                            monitor or review content stored only on your
                            device. We generally cannot remove, block, or
                            disclose local content that we do not possess.
                        </p>
                    </LegalSection>

                    <LegalSection title="9. Discovery And Imported Content">
                        <p>
                            LettuceAI may let you browse or import content from
                            third-party sources. That content is provided by
                            third parties, not by us. We do not guarantee that
                            imported or discovered content is accurate, lawful,
                            safe, properly licensed, or appropriate for any
                            audience. You use it at your own risk.
                        </p>
                    </LegalSection>

                    <LegalSection title="10. Backups, Sync, And Device Security">
                        <p>
                            LettuceAI may let you export backups, import
                            backups, and sync data between devices. You are
                            responsible for:
                        </p>
                        <ul>
                            <li>Securing your device</li>
                            <li>
                                Securing exported backups and synced devices
                            </li>
                            <li>
                                Choosing strong passwords for encrypted backups
                            </li>
                            <li>
                                Understanding that backups and sync transfers
                                may include sensitive local data, such as API
                                keys, secrets, chats, and media
                            </li>
                        </ul>
                        <p className="mt-3">
                            We are not responsible for loss, corruption,
                            disclosure, or misuse caused by your handling of
                            local files, backups, sync sessions, or third-party
                            storage.
                        </p>
                    </LegalSection>

                    <LegalSection title="11. AI Output Disclaimer">
                        <p>
                            LettuceAI may generate or help process AI output. AI
                            output can be inaccurate, incomplete, offensive,
                            biased, or otherwise unsuitable. You are solely
                            responsible for reviewing and deciding whether to
                            use any output. Do not rely on LettuceAI or AI
                            output for medical, legal, financial,
                            safety-critical, or other high-risk decisions.
                        </p>
                    </LegalSection>

                    <LegalSection title="12. Intellectual Property">
                        <p>
                            Except for rights granted under the applicable open
                            source license, we retain rights in the LettuceAI
                            name, branding, website materials, and other
                            non-code project materials, except for your own
                            content and any third-party content.
                        </p>
                    </LegalSection>

                    <LegalSection title="13. Open Source And Third-Party Software">
                        <p>
                            LettuceAI may include open source or third-party
                            components subject to separate license terms. Those
                            terms continue to apply to the relevant components.
                        </p>
                    </LegalSection>

                    <LegalSection title="14. Privacy">
                        <p>
                            Our privacy practices are described in our{" "}
                            <Link
                                to="/privacy"
                                className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
                            >
                                Privacy Policy
                            </Link>
                            .
                        </p>
                    </LegalSection>

                    <LegalSection title="15. Suspension, Discontinuation, And Updates">
                        <p>
                            We may modify, suspend, or discontinue the app,
                            website, downloads, or related services at any time.
                            We may also restrict access to any website, support
                            channel, download service, or infrastructure we
                            operate if needed to prevent abuse, address security
                            issues, comply with law, or protect our rights.
                        </p>
                    </LegalSection>

                    <LegalSection title="16. Disclaimers">
                        <p className="text-[15px] uppercase">
                            To the maximum extent permitted by law, LettuceAI is
                            provided "as is" and "as available," without
                            warranties of any kind, whether express, implied,
                            statutory, or otherwise, including implied
                            warranties of merchantability, fitness for a
                            particular purpose, title, non-infringement, and
                            that the app will be uninterrupted, error-free, or
                            secure.
                        </p>
                    </LegalSection>

                    <LegalSection title="17. Limitation Of Liability">
                        <p className="text-[15px] uppercase">
                            To the maximum extent permitted by law, LettuceAI
                            will not be liable for any indirect, incidental,
                            special, consequential, exemplary, or punitive
                            damages, or for any loss of data, profits, revenue,
                            or business opportunity, arising out of or related
                            to LettuceAI or these Terms.
                        </p>
                        <p className="mt-3 text-[15px] uppercase">
                            To the maximum extent permitted by law, our total
                            liability for all claims relating to LettuceAI or
                            these Terms will not exceed the amount you paid us
                            for LettuceAI in the 12 months before the claim
                            arose, which for a free app will generally be zero.
                        </p>
                        <p className="mt-3">
                            Some jurisdictions do not allow certain limitations,
                            so parts of this section may not apply to you.
                        </p>
                    </LegalSection>

                    <LegalSection title="18. Changes To These Terms">
                        <p>
                            We may update these Terms from time to time. If we
                            do, we will post the updated version and update the
                            Effective Date above.
                        </p>
                    </LegalSection>

                    <LegalSection title="19. Contact">
                        <p>
                            Questions about these Terms can be sent to:
                        </p>
                        <p className="mt-2">
                            <span className="font-medium text-white">LettuceAI</span>
                            <br />
                            <a
                                href="mailto:lettuceai.app@gmail.com"
                                className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
                            >
                                lettuceai.app@gmail.com
                            </a>
                        </p>
                    </LegalSection>
        </LegalPage>
        </>
    );
}
