import type { ReactNode } from "react";
import { motion } from "framer-motion";

/** The title and opening paragraph every inner page starts with. */
export function PageHeader({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
    return (
        <motion.header
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="grid grid-cols-1 items-end gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
        >
            <h1 className="text-balance text-[2.6rem] font-bold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl">{title}</h1>
            <div className="lg:pb-1.5">
                {lead && <p className="text-base leading-relaxed text-white/70 sm:text-lg">{lead}</p>}
                {children}
            </div>
        </motion.header>
    );
}
