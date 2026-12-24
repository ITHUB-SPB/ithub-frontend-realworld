export function Avatar({ image, className }: { image?: string | null; className?: string }) {
  return <img alt="" className={className} src={image || "/avatars/default-avatar.svg"} />;
}
