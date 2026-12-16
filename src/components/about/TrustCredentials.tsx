const CREDENTIALS = [
  {
    title: "合法授權",
    description: "政府合法授權認證（交觀綜／甲字編號）",
  },
  {
    title: "品質保障",
    description: "中華民國旅行業品質保障協會（品保會員編號）",
  },
  {
    title: "長期信任",
    description: "歷年旅遊獎項、媒體報導與異業合作紀錄",
  },
];

export default function TrustCredentials() {
  return (
    <section className="bg-[#F6F6F6] px-4 py-14 max-md:bg-white max-md:px-5 max-md:py-11 md:px-8 md:py-16 lg:px-[120px] lg:py-20">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-10 max-md:items-stretch max-md:gap-6 lg:flex-row lg:justify-between lg:gap-16">
        <div className="relative w-full max-w-[420px] pb-6 pl-6 max-md:max-w-none max-md:pb-[18px] max-md:pl-[18px]">
          <div className="absolute bottom-0 left-0 right-6 h-[167px] max-w-[384px] rounded-3xl bg-[#DBE8FF] max-md:right-[18px] max-md:h-[130px] max-md:max-w-none max-md:rounded-[20px]" />
          <div className="relative flex h-[167px] w-full max-w-[384px] flex-col justify-center gap-3 rounded-3xl bg-white px-8 py-6 shadow-[0px_16px_36px_0px_rgba(5,15,31,0.1)] max-md:h-[130px] max-md:max-w-none max-md:gap-2.5 max-md:rounded-[20px] max-md:px-6 max-md:py-[22px]">
            <svg width="24" height="18" viewBox="0 0 24 18" fill="none" className="text-[#0053E0]">
              <path
                d="M0 18V10.667C0 4.267 4 0.4 10.667 0L11.333 2.667C7.333 3.733 5.333 6 5.333 9.333H10.667V18H0ZM13.333 18V10.667C13.333 4.267 17.333 0.4 24 0L24.667 2.667C20.667 3.733 18.667 6 18.667 9.333H24V18H13.333Z"
                fill="currentColor"
              />
            </svg>
            <p className="font-serif text-2xl font-bold leading-[1.55] text-[#090909] max-md:text-[21px] max-md:leading-[1.5] max-md:text-[#0B1E3F]">
              安心，是看得見的承諾。
            </p>
          </div>
        </div>

        <div className="flex w-full max-w-[588px] flex-col max-md:max-w-none">
          {CREDENTIALS.map((credential, i) => (
            <div key={credential.title}>
              {i > 0 && <div className="h-px w-full bg-[#E0E3E8] max-md:bg-[#E3E8F0]" />}
              <div className="flex items-center gap-4 py-6 max-md:py-[18px] md:gap-[18px]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBE8FF] text-base font-semibold text-[#0053E0]">
                  ✓
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-medium leading-[1.45] text-[#090909] max-md:text-[#0B1E3F] md:text-[17px]">
                    {credential.title}
                  </h3>
                  <p className="text-sm leading-[1.55] text-[#535F71] max-md:text-[#5B6577]">
                    {credential.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
