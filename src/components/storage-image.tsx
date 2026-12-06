import Image, { type ImageProps } from "next/image";

/**
 * A teacher-uploaded picture (Supabase storage or a Bunny video frame), served
 * through Next's image optimizer: resized to the size it is shown at, turned into
 * WebP and cached, so a 3 MB upload reaches the student as a ~30 KB file.
 * Local http URLs (development) are passed through untouched.
 */
export function StorageImage({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={!src.startsWith("https://")} {...rest} />;
}
