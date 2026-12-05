import type { ReactNode } from 'react';
export function Panel({ children, className = '' }: {
    children: ReactNode;
    className?: string;
}) {
    return <section className={`panel ${className}`}>{children}</section>;
}
export function ActionLink({ href, children }: {
    href: string;
    children: ReactNode;
}) {
    return <a className="action-link" href={href}>{children}</a>;
}
