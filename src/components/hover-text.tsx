export default function HoverText({ children }: { children: string }) {
  return (
    <span className="btn__inner text-hover__inner">
      <span className="text-hover__elem text-hover__elem-1">{children}</span>
      <span className="text-hover__elem text-hover__elem-2" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
