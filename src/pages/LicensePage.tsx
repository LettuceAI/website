import { LegalPage, LegalSection } from "@/components/common/LegalPage";
import { SEO } from "@/components/common/SEO";
import { ArrowUpRight } from "lucide-react";
import { links } from "@/config/links";

export function LicensePage() {
    return (
        <>
        <SEO
            title="License"
            description="LettuceAI is open source under AGPL-3.0. View the full license."
            path="/license"
        />
        <LegalPage title="Open source license" lead="LettuceAI is free to use, change and share under AGPL-3.0." path="/license">
                    <LegalSection title="About the License">
                        <p className="text-[17px] leading-relaxed text-white/75">
                            LettuceAI is licensed under the{" "}
                            <span className="font-medium text-white">
                                GNU Affero General Public License v3.0
                                (AGPL-3.0)
                            </span>
                            . This means you are free to use, modify, and
                            distribute the software, provided you comply with
                            the license terms.
                        </p>
                    </LegalSection>

                    <LegalSection title="Full License Text">
                        <p className="mb-5">
                            You can view the full AGPL-3.0 license text on the
                            official GNU website or in our GitHub repository.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <a
                                href={links.githubRepo + "/blob/main/LICENSE"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-[15px] font-semibold text-black transition-colors hover:bg-white/85"
                            >
                                View on GitHub
                                <ArrowUpRight className="h-4 w-4 opacity-50" />
                            </a>
                            <a
                                href="https://www.gnu.org/licenses/agpl-3.0.en.html"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-11 items-center gap-2 rounded-xl bg-surface-card px-5 text-[15px] font-semibold text-white transition-colors hover:bg-surface-hover"
                            >
                                Read on GNU.org
                                <ArrowUpRight className="h-4 w-4 opacity-50" />
                            </a>
                        </div>
                    </LegalSection>

                    <LegalSection title="Questions?">
                        <p className="text-[17px] leading-relaxed text-white/75">
                            If you have questions about the license or how it
                            applies to your use case, contact{" "}
                            <a
                                href="mailto:lettuceai.app@gmail.com"
                                className="text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
                            >
                                lettuceai.app@gmail.com
                            </a>
                            .
                        </p>
                    </LegalSection>
        </LegalPage>
        </>
    );
}
