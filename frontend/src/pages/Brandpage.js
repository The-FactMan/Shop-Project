import BasicLayout from "../layouts/BasicLayout";
import {
  ArrowPathIcon,
  GlobeAsiaAustraliaIcon,
  CheckBadgeIcon,
} from "@heroicons/react/20/solid";

const BrandPage = () => {
  const features = [
    {
      name: "VEGAN & Cruelty-free",
      description:
        "미국 PETA(People for the Ethical Treatment of Animals)를 통해 크루얼티프리 앤 비건(Cruelty-free & Vegan) 인증을 받았습니다. 써니콘의 모든 제품은 동물성 원료를 일체 사용하지 않으며, 제조 과정에서 동물실험을 하지 않습니다.",
    },
    {
      name: "UGLY FOOD",
      description:
        "우리는 환경과 생물학적 다양성을 존중하며 지역 사회의 경제 발전 창출에 기여, 자연의 낭비를 줄이고자 합니다. 청정지에서 수확됐지만 정형화되지 않은 모양으로 시장에 납품하지 못해 버려진 농산물, 어글리 푸드를 사용합니다.",
    },
    {
      name: "업사이클링 패키지",
      description:
        "단순히 재활용 패키지만을 고집하는 것이 아닌 용기 배출 이후의 상황까지 고려하여 디자인하였습니다. 용기 과잉 생산되고 무심히 버려지는 플라스틱(PCR*)과 파유리를 재가공한 리사이클 용기를 사용합니다.",
    },
    {
      name: "전제품 재활용 등급 우수",
      description:
        "환경부 재활용 평가 등급 우수 제품으로 환경 친화적인 리사이클 패키지의 취지 강화와 환경적 악영향을 최소화하기 위해 재활용이 용이하도록 디자인되었습니다.",
    },
  ];

  return (
    <BasicLayout>
      {/* ── Hero ── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* 텍스트 */}
            <div>
              <p className="text-sm font-semibold text-orange-500 tracking-widest uppercase mb-3">
                BelleAnge
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 leading-tight">
                벨앙주, 천사의 손길이 닿는<br className="hidden sm:block" /> 향기로운 세상으로!
              </h1>
              <p className="mt-6 text-base leading-8 text-stone-600">
                우리는 미래를 향한 열정으로 시작한 벨앙주입니다. 저희는
                화장품의 미학과 기능을 결합하여 새로운 아름다움을 제안하는
                것을 사명으로 삼고 있습니다. 우리의 이름은 프랑스어로 '천사'를
                뜻하는 말로, 마치 천사의 손길이 닿은 듯한 아름다움을 추구합니다.
              </p>
              <ul className="mt-10 space-y-6 text-stone-600">
                <li className="flex gap-4">
                  <ArrowPathIcon className="mt-0.5 h-5 w-5 flex-none text-orange-400" />
                  <span>
                    <strong className="font-semibold text-stone-900">업사이클링 패키지 </strong>
                    단순히 재활용 패키지만을 고집하는 것이 아닌 용기 배출 이후의 상황까지 고려한 디자인
                  </span>
                </li>
                <li className="flex gap-4">
                  <GlobeAsiaAustraliaIcon className="mt-0.5 h-5 w-5 flex-none text-orange-400" />
                  <span>
                    <strong className="font-semibold text-stone-900">VEGAN &amp; Cruelty-free </strong>
                    미국 PETA를 통해 크루얼티프리 앤 비건 인증
                  </span>
                </li>
                <li className="flex gap-4">
                  <CheckBadgeIcon className="mt-0.5 h-5 w-5 flex-none text-orange-400" />
                  <span>
                    <strong className="font-semibold text-stone-900">UGLY FOOD </strong>
                    어글리 푸드를 사용해 지역 사회의 경제 발전 창출에 기여
                  </span>
                </li>
              </ul>
            </div>

            {/* 이미지 */}
            <div className="w-full overflow-hidden rounded-2xl shadow-xl">
              <img
                className="w-full h-full object-cover"
                src="/img/about/beach.jpg"
                alt="벨앙주 브랜드 이미지"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Brand Story ── */}
      <section className="bg-stone-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                Blue wave's POWER
              </h2>
              <p className="mt-5 text-base leading-8 text-stone-600">
                벨앙주는 신선한 바람을 불러오는 신생 브랜드로, 자연의 힘을
                극대화하여 만든 비건 화장품을 선보입니다. 우리는 화장품을 통해
                아름다움을 창조함과 동시에 지구 환경을 보호하는 것을 목표로 삼고 있습니다.
              </p>
              <p className="mt-4 text-base leading-8 text-stone-600">
                넓고 깊은 바다에서 아무리 헤엄쳐도 큰 파도가 일지 않지만,
                그 반동으로 물속에서 헤엄칠 수 있듯 우리의 작은 헤엄침이 모이면
                언젠가 세상에 큰 파도가 될 것이라 생각합니다.
              </p>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {features.map((feature) => (
                  <div key={feature.name} className="border-t-2 border-orange-200 pt-4">
                    <dt className="font-semibold text-stone-900 text-sm">{feature.name}</dt>
                    <dd className="mt-2 text-sm text-stone-500 leading-6">{feature.description}</dd>
                  </div>
                ))}
              </div>

              <div className="mt-12 p-6 bg-white rounded-2xl border border-stone-100">
                <h3 className="text-base font-bold text-stone-900 mb-2">
                  환경을 위한 작은 날갯짓에 동참해 주세요.
                </h3>
                <p className="text-sm text-stone-500 leading-7">
                  우리는 당신의 아름다움을 존중하고, 지속 가능한 미래를 꿈꾸며 노력합니다.
                  벨앙주와 함께라면 자연과 조화롭게 빛나는 아름다움을 찾을 수 있습니다.
                </p>
              </div>
            </div>

            {/* 2×2 이미지 그리드 */}
            <div className="grid grid-cols-2 gap-4">
              <img src="/img/about/about1.jpg" alt="브랜드 이미지 1" className="rounded-2xl w-full aspect-square object-cover" />
              <img src="/img/about/about2.jpg" alt="브랜드 이미지 2" className="rounded-2xl w-full aspect-square object-cover" />
              <img src="/img/about/about3.jpg" alt="브랜드 이미지 3" className="rounded-2xl w-full aspect-square object-cover" />
              <img src="/img/about/about4.jpg" alt="브랜드 이미지 4" className="rounded-2xl w-full aspect-square object-cover" />
            </div>
          </div>
        </div>
      </section>
    </BasicLayout>
  );
};

export default BrandPage;
