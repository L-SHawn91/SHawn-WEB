// Public homepage copy (ko/en). Identity + generic topic definitions only.
// Do NOT add publications, sample sizes, p-values, IF, cohort numbers, or any unpublished result here.
// Atlas slots are locked placeholders until an owner-approved public-safe release.

export type TopicCopy = { key: string; title: string; body: string };
export type AtlasSlotCopy = { id: string; title: string; kind: string; body: string };

export type HomeCopy = {
  heroEyebrow: string;
  heroName: string;
  heroNameNative: string;
  heroRole: string;
  heroLead: string;
  heroTags: readonly string[];
  heroCtaResearch: string;
  heroCtaAtlas: string;
  researchEyebrow: string;
  researchTitle: string;
  researchLead: string;
  topics: readonly TopicCopy[];
  atlasEyebrow: string;
  atlasTitle: string;
  atlasLead: string;
  atlasStatus: string;
  atlasStatusNote: string;
  atlasButton: string;
  atlasSlots: readonly AtlasSlotCopy[];
  featuredEyebrow: string;
  featuredTitle: string;
  featuredBody: string;
  toolsEyebrow: string;
  toolsTitle: string;
  toolsLead: string;
  tools: readonly { href: string; title: string; desc: string }[];
};

export const homeCopy: Record<"ko" | "en", HomeCopy> = {
  ko: {
    heroEyebrow: "연구자 홈페이지",
    heroName: "Soohyung Lee",
    heroNameNative: "이수형",
    heroRole: "후성유전학 · 전산생물학 연구",
    heroLead:
      "후성유전학과 전산생물학을 바탕으로 자궁내막 노화와 Pan-Cancer Clock을 연구합니다.",
    heroTags: ["Epigenetics", "Computational Biology", "Endometrial Aging", "Pan-Cancer Clock"],
    heroCtaResearch: "연구 분야 보기",
    heroCtaAtlas: "인터랙티브 아틀라스",
    researchEyebrow: "RESEARCH",
    researchTitle: "연구 분야",
    researchLead: "네 가지 연구 축입니다. 각 항목은 일반적인 개념 설명이며, 연구 결과는 공개 승인 이후에 추가됩니다.",
    topics: [
      { key: "epigenetics", title: "Epigenetics", body: "DNA와 크로마틴의 화학적 표지가 유전자 발현을 조절하는 방식을 다룹니다." },
      { key: "compbio", title: "Computational Biology", body: "대규모 분자 데이터를 계산적으로 분석하고 해석합니다." },
      { key: "endoaging", title: "Endometrial Aging", body: "나이에 따라 자궁내막 조직에서 나타나는 분자 수준의 변화를 연구합니다." },
      { key: "clock", title: "Pan-Cancer Clock", body: "여러 암종에 걸친 연구 방향입니다. 세부 내용은 공개 승인 이후 공유됩니다." },
    ],
    atlasEyebrow: "INTERACTIVE ATLAS",
    atlasTitle: "대표 연구 · 인터랙티브 아틀라스",
    atlasLead: "향후 공개 가능한 인터랙티브 뷰어를 연결할 모듈형 슬롯입니다. 현재는 잠금 상태이며 데이터는 포함되어 있지 않습니다.",
    atlasStatus: "잠금",
    atlasStatusNote: "공개 승인 대기 · 표시되는 데이터 없음",
    atlasButton: "준비 중",
    atlasSlots: [
      { id: "endoaxis", title: "4D EndoAxis", kind: "Atlas slot A", body: "자궁내막 연구용 인터랙티브 뷰어가 들어갈 자리입니다." },
      { id: "panorgan", title: "PanOrgan_TimeDeviation_Clock", kind: "Atlas slot B", body: "장기 간(pan-organ) 시계 뷰어가 들어갈 자리입니다." },
    ],
    featuredEyebrow: "FEATURED",
    featuredTitle: "대표 논문·성과",
    featuredBody: "공개된 논문과 성과는 확인 후 이곳에 추가됩니다. 그 전까지는 아래 도구에서 공개 문헌을 검색할 수 있습니다.",
    toolsEyebrow: "TOOLS",
    toolsTitle: "연구 도구와 노트",
    toolsLead: "기존 공개 도구는 그대로 유지됩니다.",
    tools: [
      { href: "/papers", title: "논문 검색", desc: "공개 문헌 통합 검색" },
      { href: "/datasets", title: "데이터셋 검색", desc: "공개 데이터셋 탐색" },
      { href: "/blog", title: "블로그", desc: "공개 노트" },
      { href: "/invest", title: "에셋 리포트", desc: "참고용 리포트" },
    ],
  },
  en: {
    heroEyebrow: "Researcher homepage",
    heroName: "Soohyung Lee",
    heroNameNative: "이수형",
    heroRole: "Epigenetics · Computational Biology",
    heroLead:
      "Research in epigenetics and computational biology, with a focus on endometrial aging and the Pan-Cancer Clock.",
    heroTags: ["Epigenetics", "Computational Biology", "Endometrial Aging", "Pan-Cancer Clock"],
    heroCtaResearch: "Research areas",
    heroCtaAtlas: "Interactive atlases",
    researchEyebrow: "RESEARCH",
    researchTitle: "Research areas",
    researchLead: "Four research axes. Descriptions are general concept notes; results are added only after public release approval.",
    topics: [
      { key: "epigenetics", title: "Epigenetics", body: "How chemical marks on DNA and chromatin regulate gene activity." },
      { key: "compbio", title: "Computational Biology", body: "Computational analysis and interpretation of large-scale molecular data." },
      { key: "endoaging", title: "Endometrial Aging", body: "Molecular changes in the uterine lining across age." },
      { key: "clock", title: "Pan-Cancer Clock", body: "A research direction across cancer types. Details will be shared after public release approval." },
    ],
    atlasEyebrow: "INTERACTIVE ATLAS",
    atlasTitle: "Featured research · interactive atlases",
    atlasLead: "Modular slots reserved for future interactive viewers. They are locked for now and contain no data.",
    atlasStatus: "Locked",
    atlasStatusNote: "Awaiting release approval · no data shown",
    atlasButton: "Coming later",
    atlasSlots: [
      { id: "endoaxis", title: "4D EndoAxis", kind: "Atlas slot A", body: "Reserved for an interactive endometrial research viewer." },
      { id: "panorgan", title: "PanOrgan_TimeDeviation_Clock", kind: "Atlas slot B", body: "Reserved for a pan-organ clock viewer." },
    ],
    featuredEyebrow: "FEATURED",
    featuredTitle: "Selected publications",
    featuredBody: "Published papers and outputs will be added here after verification. Until then, public literature can be searched with the tools below.",
    toolsEyebrow: "TOOLS",
    toolsTitle: "Research tools & notes",
    toolsLead: "The existing public tools remain available.",
    tools: [
      { href: "/papers", title: "Papers", desc: "Public literature search" },
      { href: "/datasets", title: "Datasets", desc: "Public dataset discovery" },
      { href: "/blog", title: "Blog", desc: "Public notes" },
      { href: "/invest", title: "Assets", desc: "Reference reports" },
    ],
  },
};
