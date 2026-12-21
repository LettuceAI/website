import type { ReactNode } from "react";
import { motion } from "framer-motion";

/** One section of the lower page. */
export function Band({ children }: { children: ReactNode }) {
    return (
        <section className="bg-surface py-14 sm:py-20">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
                className="mx-auto max-w-[1280px] px-6 sm:px-10"
            >
                {children}
            </motion.div>
        </section>
    );
}
