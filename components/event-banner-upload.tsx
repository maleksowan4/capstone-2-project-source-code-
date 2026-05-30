"use client";

import * as React from "react";
import { ImagePlus } from "lucide-react";

type EventBannerUploadProps = {
  defaultImage?: string | null;
  required?: boolean;
};

export function EventBannerUpload({
  defaultImage,
  required = false,
}: EventBannerUploadProps) {
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(
    defaultImage ?? null
  );

  React.useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setPreviewUrl(defaultImage ?? null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((currentUrl) => {
      if (currentUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(currentUrl);
      }

      return objectUrl;
    });
  }

  return (
    <label
      htmlFor="banner_image_file_input"
      className="group/banner cursor-pointer block border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-2xl overflow-hidden relative transition-all bg-slate-50 dark:bg-slate-800/20 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10"
    >
      <input
        type="file"
        name="banner_image_file"
        accept="image/*"
        className="sr-only"
        id="banner_image_file_input"
        required={required}
        onChange={handleFileChange}
      />

      {previewUrl ? (
        <div className="relative">
          <img
            src={previewUrl}
            alt="Selected event banner"
            className="w-full h-40 object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-slate-950/70 px-4 py-2 text-xs font-black text-white">
            Photo selected
          </div>
        </div>
      ) : (
        <div className="py-8 px-6 text-center flex flex-col items-center justify-center gap-2">
          <ImagePlus className="w-8 h-8 text-slate-400 group-hover/banner:text-blue-500 transition-colors" />
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Click to upload banner photo
          </span>
          <span className="text-[10px] text-slate-400">
            High resolution landscape image recommended
          </span>
        </div>
      )}
    </label>
  );
}
