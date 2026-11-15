import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  priority?: boolean;
};

export function BrandLogo({ className = "", priority = false }: BrandLogoProps) {
  return (
    <Image
      className={`brand-logo-image ${className}`.trim()}
      src="/brand/titan-carreon-photography.png"
      alt="Titan Carreon Photography"
      width={1600}
      height={356}
      priority={priority}
    />
  );
}
