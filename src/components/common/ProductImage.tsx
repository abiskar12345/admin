import { useState } from "react";
import { API_BASE_URL } from "../../services/api";

interface ProductImageProps {
  filename?: string;
  className?: string;
}

export default function ProductImage({
  filename,
  className = "size-12 shrink-0 rounded-lg",
}: ProductImageProps) {
  const [failed, setFailed] = useState<string>();
  if (!filename || failed === filename) {
    return (
      <span className={`${className} flex items-center justify-center bg-gray-100 text-center text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400`}>
        No image
      </span>
    );
  }

  const src = new URL(
    "/uploads/products/" + encodeURIComponent(filename),
    new URL(API_BASE_URL, window.location.origin),
  );

  return (
    <img
      src={src.href}
      alt=""
      loading="lazy"
      className={`${className} object-cover`}
      onError={() => setFailed(filename)}
    />
  );
}
