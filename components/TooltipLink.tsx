"use client";

import Link from "next/link";
import PremiumTooltip from "./PremiumTooltip";
import React from "react";

interface TooltipLinkProps {
    href: string;
    content: string;
    children: React.ReactNode;
    className?: string;
    position?: "top" | "bottom" | "left" | "right";
    variant?: "default" | "error" | "success" | "warning";
}

export default function TooltipLink({
    href,
    content,
    children,
    className,
    position = "top",
    variant = "default"
}: TooltipLinkProps) {
    return (
        <PremiumTooltip content={content} position={position} variant={variant}>
            <Link href={href} className={className}>
                {children}
            </Link>
        </PremiumTooltip>
    );
}
