"use client";

import { useState } from "react";

const VARIANTS = [
  {
    id: "main",
    label: "본판 (3D)",
    note: "three.js · 구조 실측 좌표",
    file: "ExM_cell_3D.html",
  },
  {
    id: "watercolor",
    label: "수채화풍",
    note: "수채화풍 렌더 · 같은 Å 축척",
    file: "ExM_cell_3D_watercolor.html",
  },
  {
    id: "illust",
    label: "교과서 일러스트",
    note: "평면 톤 · 핵 내부 시점 대응",
    file: "ExM_cell_3D_illust.html",
  },
  {
    id: "fluor",
    label: "형광 현미경",
    note: "클릭 시 해당 구조만 밝아짐",
    file: "ExM_cell_3D_fluor.html",
  },
] as const;

const BASE = "/lab/exm-signaling-3d";

export function Exm3dViewer() {
  const [active, setActive] = useState<(typeof VARIANTS)[number]["id"]>("main");
  const current = VARIANTS.find((v) => v.id === active) ?? VARIANTS[0];

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {VARIANTS.map((v) => {
          const isActive = v.id === active;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setActive(v.id)}
              aria-pressed={isActive}
              className={[
                "rounded-lg border px-3 py-2 text-left text-sm transition sm:px-4",
                isActive
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                  : "border-white/15 bg-white/5 text-gray-300 hover:border-emerald-500/50",
              ].join(" ")}
            >
              <span className="block font-semibold">{v.label}</span>
              <span className="block text-[11px] text-gray-400">{v.note}</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
        <iframe
          key={current.id}
          src={`${BASE}/${current.file}`}
          title="자궁내막 오가노이드 성장인자 신호전달 3D 모델"
          className="h-[70vh] min-h-[420px] sm:h-[78vh] sm:min-h-[520px] w-full border-0"
          loading="lazy"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-400">
        <a
          href={`${BASE}/${current.file}`}
          target="_blank"
          rel="noreferrer"
          className="text-emerald-400 hover:underline"
        >
          이 판 원본 HTML 따로 열기
        </a>
        <span>
          드래그: 회전 · 휠: 확대 · 부위 클릭: 정보 패널 · 상단 버튼: 단면·신호 흐름·핵공·화질 · 폰: 두 손가락으로 확대, 패널은 [메뉴]·[결과] 버튼
        </span>
      </div>
    </div>
  );
}
