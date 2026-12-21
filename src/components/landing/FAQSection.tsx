import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { homepageFAQs, type FAQ } from "@/config/faq";
import { cn } from "@/lib/utils";
import { Band } from "./Band";

function Question({ faq, open, onToggle }: { faq: FAQ; open: boolean; onToggle: () => void }) {
    return (
        <div className="border-b border-white/10">
            <h3>
                <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-white sm:text-lg">
                    {faq.question}
                    <Plus className={cn("h-5 w-5 shrink-0 transition-transform duration-200", open ? "rotate-45 text-white" : "text-white/45")} />
                </button>
            </h3>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                        className="overflow-hidden"
                    >
                        <p className="max-w-xl pb-6 text-base leading-relaxed text-white/65">{faq.answer}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Two independent columns, each with its first answer open, so opening one never moves the other. */
function Column({ faqs }: { faqs: FAQ[] }) {
    const [open, setOpen] = useState<number | null>(0);
    return (
        <div className="border-t border-white/10">
            {faqs.map((faq, index) => (
                <Question key={faq.question} faq={faq} open={open === index} onToggle={() => setOpen(open === index ? null : index)} />
            ))}
        </div>
    );
}

export function FAQSection() {
    const half = Math.ceil(homepageFAQs.length / 2);
    return (
        <Band>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Common questions</h2>
                <Link to="/faq" className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-primary hover:text-primary/80">
                    View all questions
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
            </div>
            <div className="mt-8 grid items-start gap-x-16 lg:grid-cols-2 max-lg:[&>*+*]:border-t-0">
                <Column faqs={homepageFAQs.slice(0, half)} />
                <Column faqs={homepageFAQs.slice(half)} />
            </div>
        </Band>
    );
}
