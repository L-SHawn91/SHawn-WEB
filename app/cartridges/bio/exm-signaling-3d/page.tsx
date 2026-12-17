// i18n-exempt: research page copy is Korean-only by design; shared chrome handles language switching.
import { Footer } from "@/components/ui/footer";
import Link from "next/link";
import { Exm3dViewer } from "@/components/bio/exm-3d-viewer";

export const metadata = {
  title: "자궁내막 오가노이드 · 성장인자 신호전달 3D 모델",
  description:
    "Wnt/R-spondin, BMP, TGF-β/Activin, RTK(EGF·FGF10·HGF·insulin), RHO–ROCK, 산화·NAD+, 에스트로겐 7개 경로와 PDB 실측 단백질 구조로 만든 자궁내막 오가노이드 신호전달 대화형 3D 모델.",
};

const SIGNALS = [
  { name: "Wnt / R-spondin", chain: "RSPO1 → LGR4/5 ⊣ ZNRF3·RNF43 → FZD·LRP5/6 → β-catenin → TCF/LEF", tone: "cyan" },
  { name: "BMP / SMAD", chain: "BMP2/4/7 → BMPR2 + ALK2·ALK3 → SMAD1/5/9·SMAD4 → ID1·ID2 (Noggin 차단)", tone: "fuchsia" },
  { name: "TGF-β / Activin", chain: "TGFBR2 → ALK5 · ACVR2 → ALK4 → SMAD2/3·SMAD4 (A83-01 차단)", tone: "green" },
  { name: "RTK (EGF · FGF10 · HGF · insulin)", chain: "EGFR·FGFR2b·MET·INSR → RAS → RAF → MEK → ERK · PI3K → AKT → mTORC1", tone: "emerald" },
  { name: "RHO–ROCK", chain: "계대 해리 → RHOA → ROCK1/2 → MLC (Y-27632 차단)", tone: "blue" },
  { name: "산화 · NAD+", chain: "NAC ⊣ ROS · Nicotinamide → NAD+ → SIRT1", tone: "violet" },
  { name: "에스트로겐 (호르몬 처리 때)", chain: "E2 → ERα (ESR1) → PGR·GREB1", tone: "rose" },
];

const PARTS = [
  {
    title: "신호 그래프",
    body: "60노드 · 56연결. 인자 → 수용체 → 어댑터 → 키나아제 → 전사조절자로 층을 나눠 배치했고, 연결선은 활성화 방향을 따라 흐른다.",
  },
  {
    title: "단백질 구조",
    body: "PDB 실험 구조 25종을 실제 좌표로 배치했다. SMAD2/3·SMAD1/5는 각각 SMAD2(1U7V)·SMAD1(1KHU)의 형태 대표체이며, 억제제·GDP/GTP·인산 상태를 구조에 맞춰 표기했다.",
  },
  {
    title: "소분자",
    body: "H2O2·NAD+는 PubChem 3D 좌표를 같은 Å 축척으로 합성했다. ATP·GTP·GDP는 인산기·구아노신 배치를 라벨로 따로 얹었다.",
  },
  {
    title: "조작",
    body: "드래그로 회전, 휠(폰은 두 손가락)로 확대, 부위를 클릭하면 정보 패널이 열린다. 폰에서는 패널이 [메뉴]·[결과] 버튼 뒤에 있다. 상단 버튼으로 단면, 신호 흐름, 핵공, 구조 화질을 켜고 끌 수 있다(핵공은 처음에 숨겨 둔다).",
  },
];

const LIMITS = [
  "핵공 고리 120개는 가독성을 위한 표현용 배치이며 실제 핵공 수·밀도가 아니다(처음에는 숨겨 둔다).",
  "세포질을 과장했다. 실제 핵/세포질 비율이 아니라 신호 경로가 보이도록 넓힌 것이다.",
  "표면은 heavy-atom Gaussian envelope이며 atomic solvent-excluded surface가 아니다.",
  "신호 활성화 색과 토글은 교육용 규칙이지 실험 정량이나 구조 상태 변화의 동역학이 아니다.",
  "본 모델은 가설을 그리기 위한 도구다. 인과 서술이 아니라 경로 구조를 보여 준다.",
];

export default function ExmSignaling3dPage() {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 sm:py-12">
        <div className="mb-10">
          <div className="flex items-start gap-3 mb-4">
            <span className="text-4xl">🧬</span>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold break-keep">
              자궁내막 오가노이드 · 성장인자 신호전달 3D 모델
            </h1>
          </div>
          <p className="text-gray-400 text-lg max-w-3xl">
            Wnt/R-spondin · BMP · TGF-β/Activin · RTK · RHO–ROCK · 산화·NAD+ · 에스트로겐 7개 경로를 하나의
            세포 안 공간에 놓고, PDB 실측 단백질 구조와 나란히 얹은 대화형 3D 모델이다.
            회전·확대하고, 부위를 클릭해 각 분자의 위치를 확인한다.
          </p>
        </div>

        <Exm3dViewer />

        <section className="mt-16">
          <h2 className="text-2xl font-bold text-emerald-400 mb-6">모델에 담긴 것</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PARTS.map((part) => (
              <div
                key={part.title}
                className="rounded-xl border border-white/10 bg-white/5 p-6"
              >
                <h3 className="text-lg font-bold text-white mb-2">{part.title}</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{part.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-bold text-emerald-400 mb-6">경로 요약</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SIGNALS.map((s) => (
              <div
                key={s.name}
                className="rounded-xl border border-white/10 bg-black/40 p-5"
              >
                <h3 className="text-base font-bold text-emerald-300">{s.name}</h3>
                <p className="mt-2 text-sm text-gray-400 font-mono break-words">{s.chain}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-bold text-amber-300 mb-4">해석 한계</h2>
          <ul className="space-y-2 text-sm text-gray-400 list-disc list-inside">
            {LIMITS.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <div className="mt-14 text-center">
          <Link href="/cartridges/bio">
            <button className="px-8 py-3 bg-emerald-500/15 text-emerald-300 rounded-lg border border-emerald-500/40 hover:bg-emerald-500/25 transition">
              ← Biology World 로 돌아가기
            </button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
