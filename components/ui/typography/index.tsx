import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RevealText } from "@/components/ui/RevealText";
import { SPRING_HERO, SPRING_DESCRIPTION } from "@/lib/motion/presets";

type BaseProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
};

type RevealProps = {
  reveal?: boolean;
  trigger?: "mount" | "inView";
};

export function H1({
  children,
  as: Tag = "h1",
  className,
  reveal,
  trigger = "mount",
}: BaseProps & RevealProps) {
  const classes = cn(
    "font-display text-[clamp(40px,9.6vw,152px)] font-bold leading-[0.88] tracking-[-0.03em] text-center",
    className,
  );
  if (reveal && typeof children === "string") {
    return (
      <RevealText
        as={Tag}
        className={classes}
        transition={SPRING_HERO}
        blur={2}
        trigger={trigger}
      >
        {children}
      </RevealText>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

export function H1b({
  children,
  as: Tag = "h1",
  className,
  reveal,
  trigger = "mount",
}: BaseProps & RevealProps) {
  const classes = cn(
    "font-geist text-[clamp(40px,5.2vw,76px)] font-normal leading-[1.04] tracking-[-0.04em] text-left text-balance",
    className,
  );
  if (reveal && typeof children === "string") {
    return (
      <RevealText as={Tag} className={classes} splitBy="word" trigger={trigger}>
        {children}
      </RevealText>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

export function H2({
  children,
  as: Tag = "h2",
  className,
  reveal,
  trigger = "inView",
}: BaseProps & RevealProps) {
  const classes = cn(
    "font-geist text-[clamp(36px,4.6vw,74px)] font-normal leading-[1.06] tracking-[-0.04em] text-balance",
    className,
  );
  if (reveal && typeof children === "string") {
    return (
      <RevealText as={Tag} className={classes} trigger={trigger}>
        {children}
      </RevealText>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

export function H2b({
  children,
  as: Tag = "h2",
  className,
  reveal,
  trigger = "inView",
}: BaseProps & RevealProps) {
  const classes = cn(
    "font-geist text-[clamp(32px,3.8vw,60px)] font-normal leading-[1.08] tracking-[-0.04em] text-balance",
    className,
  );
  if (reveal && typeof children === "string") {
    return (
      <RevealText as={Tag} className={classes} trigger={trigger}>
        {children}
      </RevealText>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

export function H2c({
  children,
  as: Tag = "h3",
  className,
  reveal,
  trigger = "inView",
}: BaseProps & RevealProps) {
  const classes = cn(
    "font-geist text-[clamp(26px,2.8vw,42px)] font-medium leading-[1.15] tracking-[-0.03em] text-balance",
    className,
  );
  if (reveal && typeof children === "string") {
    return (
      <RevealText as={Tag} className={classes} trigger={trigger}>
        {children}
      </RevealText>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

export function H3({ children, as: Tag = "h3", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[clamp(24px,2.2vw,32px)] font-medium leading-[1.18] tracking-[-0.03em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function H4({ children, as: Tag = "h4", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[clamp(20px,1.8vw,26px)] font-medium leading-[1.2] tracking-[-0.025em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function H5({ children, as: Tag = "h5", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[clamp(18px,1.5vw,22px)] font-medium leading-[1.25] tracking-[-0.02em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function H6({ children, as: Tag = "h6", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[17px] tablet:text-[19px] font-medium leading-[1.3] tracking-[-0.02em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Body18({
  children,
  as: Tag = "p",
  className,
  reveal,
  trigger = "inView",
}: BaseProps & RevealProps) {
  const classes = cn(
    "font-geist text-[17px] tablet:text-[18px] font-normal leading-[1.55] tracking-[-0.01em]",
    className,
  );
  if (reveal && typeof children === "string") {
    return (
      <RevealText
        as={Tag}
        className={classes}
        transition={SPRING_DESCRIPTION}
        staggerDelay={0}
        trigger={trigger}
      >
        {children}
      </RevealText>
    );
  }
  return <Tag className={classes}>{children}</Tag>;
}

export function Body16({ children, as: Tag = "p", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[15px] tablet:text-[16px] font-normal leading-[1.55] tracking-[-0.01em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Body16Light({ children, as: Tag = "p", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[15px] tablet:text-[16px] font-light leading-[1.55]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Title22({ children, as: Tag = "p", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[20px] tablet:text-[22px] font-medium leading-[1.4] tracking-[-0.02em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Body44({ children, as: Tag = "p", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-geist text-[clamp(28px,3.2vw,44px)] font-normal leading-[1.2] tracking-[-0.03em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Label({ children, as: Tag = "span", className }: BaseProps) {
  return (
    <Tag
      className={cn(
        "font-mono-code text-[12px] font-medium leading-[1.2] tracking-[0.06em] uppercase text-white/65",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
