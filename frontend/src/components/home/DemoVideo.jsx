"use client";
import { useRef } from "react";
import { Play, X } from "lucide-react";

export default function DemoVideo() {
  const dialog = useRef(null);
  const video = useRef(null);
  const open = () => { dialog.current.showModal(); video.current.play().catch(() => {}); };

  return (
    <>
      <button type="button" onClick={open} aria-label="Play the North feature tour"
        className="group relative block w-full aspect-video rounded-[28px] overflow-hidden border border-north-border/10 shadow-2xl">
        <img src="/demo-poster.jpg" alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 flex items-end justify-center pb-[5%]">
          <span className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-white text-neutral-900 flex items-center justify-center shadow-xl transition-transform group-hover:scale-110">
            <Play className="w-7 h-7 fill-current ml-1" />
          </span>
        </span>
      </button>
      <dialog ref={dialog} aria-label="North feature tour" onClose={() => video.current.pause()}
        onClick={e => e.target === dialog.current && dialog.current.close()}
        className="w-[min(94vw,1100px,150dvh)] p-0 rounded-2xl overflow-hidden bg-black backdrop:bg-black/80">
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close video"
          className="absolute top-2 right-2 z-10 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center"><X className="w-5 h-5" /></button>
        <video ref={video} src="/demo.mp4" controls muted playsInline preload="none" className="w-full aspect-video" />
      </dialog>
    </>
  );
}
