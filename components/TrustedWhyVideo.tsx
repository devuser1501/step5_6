"use client";
import React from "react";

type Props = {
  /** デフォルト: 6686cd1892374618ad56ceed6168c323 */
  videoId?: string;
  /** 見出し（英） */
  headlineEN?: string;
  /** 見出し（日） */
  headlineJP?: string;
};

export default function TrustedWhyVideo({
  videoId = "6686cd1892374618ad56ceed6168c323",
  headlineEN = "Why we ask for ID (45 sec)",
  headlineJP = "本人確認が必要な理由（45秒）",
}: Props) {
  const src = `https://www.loom.com/embed/${videoId}`;

  return (
    <section aria-labelledby="why-video" className="mt-6">
      <h3 id="why-video" className="text-sm font-medium text-gray-800">
        {headlineEN} / {headlineJP}
      </h3>

      <div
        className="relative w-full overflow-hidden rounded-xl border bg-black mt-2"
        style={{ aspectRatio: "16 / 9" }}
      >
        <iframe
          className="absolute inset-0 h-full w-full"
          src={src}
          title="Why we ask for ID"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>

      <p className="mt-2 text-xs text-gray-500">
        If the video doesn't load,{" "}
        <a
          className="underline"
          href={`https://www.loom.com/share/${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          open on Loom
        </a>
        . ／ 動画が表示されない場合は Loom をお試しください。
      </p>
    </section>
  );
} 