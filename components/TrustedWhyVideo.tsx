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
    <section className="mt-6">
      <div
        className="relative w-full overflow-hidden rounded-xl border bg-black"
        style={{ aspectRatio: "16 / 9" }}
      >
        <iframe
          className="absolute inset-0 h-full w-full"
          src={src}
          title="ID verification video"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </section>
  );
} 