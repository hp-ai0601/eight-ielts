import { mcq, tf, tfng, gap, type Question } from "@/lib/content/types";
import type { BankTest } from "./types";

function ten(prefix: string, rows: [string, string[], string, string][]): Question[] {
  return rows.map((r, i) => mcq(`${prefix}${i + 1}`, r[0], r[1], r[2], r[3]));
}

const A_L1 = `Good morning, I'd like to book the evening studio. Name: Zang Beu, that's Z-A-N-G, family name B-E-U. Date of birth 14 February 2004. Mobile 0912 448 067. I wanted Friday 20:00 but that's full. Put me on Thursday 20:30. Email zang.beu@studio.vn. I'll pay by transfer, not card. Reference will be sent tonight.`;

const A_L2 = `Welcome to the test centre. Reception is on your left as you enter. The waiting area is straight ahead by the fountain. Toilets are on the right, opposite room B. Do not wait by the lockers. Speaking rooms C and D are behind reception. If you arrive early, sit in the waiting area, not on the stairs. Water is allowed. Food is not. The next announcement is at 8.50.`;

const A_L3 = `Tutor: Minh, your draft says remote work always raises productivity. Minh: The 2020 figure was 34% at home. Tutor: And 2024? Minh: 18%, still more than double 2019. Office days were better for new hires; home days for writing. Tutor: Put that in limitations. Drop 'in today's modern society'. Also cite the rent reason — managers kept hybrid to cut office rent.`;

const A_L4 = `Today two trials. Trial A: night buses on two corridors, Friday injury crashes down 19%, Thursday unchanged. Cost 4.2 billion dong in six months. Trial B: extra patrols, crashes down 8% all nights, overtime 6.1 billion, then dropped. If your goal is Friday on those two roads, buses win per crash avoided. If city-wide deterrent, patrols still have a case. Write the condition, not 'buses are better'.`;

const A_R1 = `University fees tripled between 2008 and 2024, yet completion barely moved. Students who worked a paid year before enrolling were half as likely to switch majors in year one. Vocational colleges showed lower first-year dropout and lower pay at 30. The authors stop short of a compulsory gap year. They argue that forcing 18-year-olds to pick a discipline with almost no labour-market information is an expensive way to produce dropouts.`;

const A_R2 = `Street trees in 40 Asian cities cut afternoon heat 2–4°C where the canopy was mature. Young saplings did not. Critics mention cracked pavements and blocked drains; the authors concede both, then note hospital nights in heatwaves dwarf pruning bills. Planting without a maintenance budget is a press conference. Trees do not replace buses or power-plant rules. They are a line in the budget that must survive the ceremony.`;

const A_R3 = `Early remote-work studies measured people who had already chosen it, often writers, then generalised to nurses. New hires did worse away from the office. People with a room of their own did better on deep work; kitchen tables did not. Home-working fell from a 34% lockdown peak to 18% in 2024, still more than double 2019. Managers kept hybrid because it cut rent, not because the productivity graph was beautiful.`;

const B_R1 = `PASSAGE 1 — Urban Water & Infrastructure
A city that leaks a third of its treated water has a maintenance problem wearing a climate costume. Bottled water is merely a private fix for a public failure. In several rapidly growing metropolitan areas, municipal pipes installed in the 1970s lose up to 34% of pumped volume before it ever reaches a domestic tap. Politicians often prefer cutting ribbons at new desalination plants rather than digging up buried cast-iron mains, because underground repairs rarely photograph well. Yet engineering audits consistently show that pressure management and targeted pipe replacement save water at roughly a quarter of the cost per cubic metre of building new supply.`;

const B_R2 = `PASSAGE 2 — Fast Fashion & Attention Economies
Fast fashion is a landfill with lighting; a lunch-priced dress hides water, synthetic dye, and an unrecorded night shift. Textile production accounts for nearly 10% of global carbon emissions, and over half of low-cost garments are discarded within twelve months of purchase. Meanwhile, digital platforms sell outrage because anger doubles session length compared with calm reporting. Local courts, school boards, and transit hearings still happen in fluorescent rooms with bad coffee, yet they attract a fraction of the attention devoted to viral national rows. Both industries externalise their real cost onto soil, waterways, and civic trust.`;

const B_R3 = `PASSAGE 3 — Public Science, Space & Archives
Space budgets are easy to mock from a leaking hospital ward, yet GPS timing, shipping navigation, and typhoon forecasting all ride on orbital satellites. Policy researchers therefore argue we should separate public-utility space science from billionaire fireworks. A similar blind spot affects cultural heritage: history celebrated once a year on a national holiday is mere decoration. In reality, provincial archives need stable air-conditioning, dehumidifiers, and paid cataloguers far more urgently than they need another marble monument or televised ceremony.`;

// --- MOCK C: 100% English Cambridge-style IELTS Academic ---
const C_L1 = `SECTION 1 — Harbour Sports Centre Membership
Receptionist: Good afternoon, Harbour Sports Centre, Hannah speaking. How can I help?
Caller: Hi, I'd like to sign up for the off-peak swimming pass. My name is Daniel Korhonen — that's K-O-R-H-O-N-E-N.
Receptionist: Got it. And your postcode?
Caller: It's CB4 2RT. I moved there last Tuesday from Mill Road.
Receptionist: Great. Off-peak covers weekdays between 9:30 a.m. and 4:00 p.m. It used to be 38 pounds a month, though from this month the rate is 42 pounds, including locker hire.
Caller: That's fine. Can I start on Monday the 12th?
Receptionist: Monday's pool is closed for tile maintenance, so Tuesday the 13th is the earliest. You'll also get one free induction session with a coach — we have slots on Wednesday at 10:15 or Thursday at 11:00.
Caller: Wednesday 10:15 suits me. Oh, and do I need to bring a padlock?
Receptionist: No, the lockers take a refundable one-pound coin, not padlocks. Just bring a swimming cap, as they are compulsory in the main lane pool.
Caller: Thanks, I'll pay by direct debit rather than annual cash.`;

const C_L2 = `SECTION 2 — Botanical Gardens Audio Guide
Welcome to the Westbridge Botanical Gardens. As you leave the main gate, you'll see the Glass Conservatory straight ahead. It houses over 400 tropical fern species collected since 1892. To your left lies the Medicinal Herb Terrace, which was redesigned last spring to add wheelchair ramps. Please note that the Japanese Bridge on the eastern pond is currently closed for timber repairs and will reopen in November; visitors should follow the cedar boardwalk instead. Behind the conservatory is the Seed Vault, open only on guided tours at 11:30 and 14:30. Refreshments are available at the Orchard Café beside the south exit — picnics are welcome on the Great Lawn, though feeding the swans is strictly prohibited because bread harms their digestion.`;

const C_L3 = `SECTION 3 — University Seminar on Urban Beekeeping
Tutor: Sofia and Liam, how is your dissertation proposal on urban beekeeping coming along?
Sofia: We surveyed 28 rooftop hives across Manchester. Originally we assumed city bees would collect less pollen than rural ones, but diversity was actually higher in the city because residential gardens bloom across more months than single-crop farmland.
Liam: Right, though pesticide residue from park lawns showed up in 14% of wax samples, which surprised us.
Tutor: That's a strong contrast. What about your methodology?
Sofia: We wanted to track foraging distance using radio tags, but the equipment exceeded our department grant, so we switched to pollen DNA barcoding with the biology lab.
Tutor: Smart pivot. Liam, make sure your literature review compares honeybees with solitary wild bees — several ecologists warn that too many managed hives in one postcode can outcompete native bumblebees for nectar.
Liam: Good point. We'll cut the historical section on Victorian hives to stay within the 4,000-word limit and expand the ecological competition analysis.`;

const C_L4 = `SECTION 4 — Lecture on Roman Concrete Durability
Good morning everyone. Today we examine why 2,000-year-old Roman harbour piers still resist crashing Mediterranean waves, whereas modern Portland cement often cracks within decades in seawater. For years, chemists credited volcanic ash — known as pozzolana — mixed with lime. While pozzolana is crucial, recent spectroscopy at MIT revealed a second mechanism: hot mixing. Rather than slaking lime with water beforehand, Roman builders combined quicklime directly with dry volcanic ash at high temperatures. This left tiny white mineral pockets called lime clasts throughout the matrix. Whenever micro-cracks form, rainwater or seawater seeps in, dissolves the calcium inside those clasts, and recrystallises to seal the fissure automatically within weeks. Replicating this self-healing chemistry could extend marine infrastructure lifespans and cut global cement emissions, which today represent roughly 8% of human CO2 output. However, hot-mixed concrete cures more slowly than conventional steel-reinforced mixes, so engineers currently see its best role in seawalls and foundations rather than fast-track skyscrapers.`;

const C_R1 = `PASSAGE 1 — The Rise of Vertical Timber Cities
For more than a century, tall urban buildings have depended almost exclusively on steel and reinforced concrete. Together, those two materials account for roughly 15% of global industrial carbon emissions. Over the past fifteen years, however, structural engineers have revived an ancient material in an engineered form: cross-laminated timber, or CLT. Produced by gluing kiln-dried softwood planks in perpendicular layers, CLT achieves a strength-to-weight ratio comparable to concrete while weighing only about a fifth as much.

Because CLT panels are milled digitally in factories to millimetre tolerances, on-site assembly resembles assembling flat-pack furniture rather than pouring wet cement. In Oslo, the 18-storey Mjøstårnet tower reached 85.4 metres in 2019, demonstrating that mass timber could compete in high-rise markets once closed to wood. Lighter superstructures also reduce the depth and cost of concrete foundations, a major advantage on soft coastal soils.

Fire safety remains the most frequent public concern, yet standardised furnace tests show a counterintuitive result. Unlike exposed steel, which softens and buckles rapidly at 600°C, thick mass timber forms an insulating outer layer of char that slows combustion to a predictable rate of around 0.6 millimetres per minute. Building codes in Canada, Australia, and several European nations have consequently been revised to permit timber structures up to 18 storeys, provided automatic sprinkler systems are installed.

Sceptics caution that mass timber is only climate-positive if forests are harvested sustainably. If surging demand triggers clear-cutting of old-growth woodland or replaces biodiverse forests with monoculture plantations, the carbon advantage evaporates. Timber advocates reply that certified forestry cycles replant more trees than are felled, effectively turning urban skyscrapers into long-term carbon vaults.`;

const C_R2 = `PASSAGE 2 — Sleep, Memory Consolidation, and the Adolescent Clock
Neuroscientists once viewed sleep as a passive shutdown period during which the brain simply rested. High-density electroencephalography (EEG) has overturned that picture. During slow-wave deep sleep, the hippocampus — a Seahorse-shaped structure that temporarily stores daytime experiences — replays neural firing patterns at up to twenty times waking speed, transferring fragile memories to the neocortex for long-term storage. Rapid Eye Movement (REM) sleep then integrates those new facts with older emotional and conceptual networks, explaining why complex problem-solving often improves after a full night's rest.

Yet modern school schedules routinely collide with human biology during adolescence. Around puberty, the circadian pacemaker shifts backward by approximately two hours, delaying evening melatonin release until nearly 11:00 p.m. Asking a sixteen-year-old to wake at 6:00 a.m. is physiologically comparable to forcing an adult to start work at 4:00 a.m.

In Seattle, a landmark field study tracked high-school students after the district pushed start times back by 55 minutes, from 7:50 a.m. to 8:45 a.m. Wrist-worn activity monitors confirmed that students gained a median of 34 minutes of nightly sleep — disproving the common prediction that teenagers would simply stay up later. First-period attendance rose, median grades climbed by 4.5%, and the sharpest improvements occurred at economically disadvantaged schools.

Despite this evidence, delaying school bells faces stubborn logistical resistance. Transport planners note that many districts run tiered bus fleets shared between primary and secondary schools; shifting secondary hours requires purchasing additional vehicles or rearranging after-school sports and childcare for working parents. Even so, public-health economists estimate that improved graduation rates and reduced teenage car accidents offset bus-reconfiguration costs within two years.`;

const C_R3 = `PASSAGE 3 — Algorithmic Curation and the Illusion of Choice
Walk into a brick-and-mortar bookshop and the physical shelf imposes an honest limit: you can see what is displayed and sense what lies outside your view. Online recommendation engines operate differently. Trained on billions of clicks, pauses, and replays, collaborative-filtering models predict what a user is likely to engage with next, subtly narrowing exploration while presenting an infinite scroll that feels completely open.

Early optimists predicted that recommendation algorithms would democratise culture by guiding niche audiences toward independent musicians, filmmakers, and writers — the famous "long tail" thesis. Empirical audits of streaming platforms reveal a more nuanced outcome. While algorithms do expose listeners to obscure tracks inside familiar subgenres, they simultaneously reinforce blockbuster concentration: the top 1% of artists on major audio platforms capture a larger share of streams than during the compact-disc era.

Psychologists studying decision fatigue point out that personalised feeds genuinely reduce search friction when users know their mood but not a specific title. The problem arises when engagement metrics conflate satisfaction with compulsion. Short-term watch time rewards sensationalism and predictable emotional hooks over slower, more demanding works that users later report valuing more highly.

Several research teams have experimented with "serendipity dials" — transparent sliders allowing listeners to increase novelty or explicitly request viewpoints outside their history. Initial trials show that users welcome modest doses of curated surprise, though extreme randomness drives abandonment. The central design challenge for the coming decade is therefore not making algorithms smarter at predicting past habits, but aligning them with the person a user aspires to become.`;

export const MOCKS: BankTest[] = [
  // ===================== MOCK A =====================
  {
    id: "mock-a-l",
    topicId: "exam",
    topic: "Đề thi thử Academic A",
    title: "Mock A — Listening (40 câu)",
    kind: "mock-l",
    minutes: 30,
    script: [A_L1, A_L2, A_L3, A_L4].join("\n\n--- Part break ---\n\n"),
    questions: [
      ...ten("al1", [
        ["Họ người đặt chỗ?", ["Zang", "Beu", "Studio", "Thu"], "Beu", "family name B-E-U."],
        ["Ngày sinh?", ["14/2/2004", "14/2/2014", "4/2/2004", "20/2/2004"], "14/2/2004", "14 February 2004."],
        ["Slot cuối?", ["T6 20:00", "T5 20:30", "T6 20:30", "Hết"], "T5 20:30", "Thursday 20:30; Friday full."],
        ["Trả?", ["Thẻ", "Chuyển khoản", "Tiền mặt", "Không"], "Chuyển khoản", "transfer not card."],
        ["SĐT bắt đầu?", ["0912", "0904", "08", "12"], "0912", "0912 448 067."],
        ["Email?", ["zang@studio.vn", "zang.beu@studio.vn", "beu@gmail", "studio@zang"], "zang.beu@studio.vn", "zang.beu@studio.vn."],
        ["Reference?", ["Mai", "Tối nay", "Thứ 5", "Không có"], "Tối nay", "sent tonight."],
        ["Thứ 6 20h?", ["Còn", "Full", "Đổi 20:30 T6", "Hủy"], "Full", "Friday full."],
        ["Tên?", ["Beu", "Zang", "Minh", "Linh"], "Zang", "Name: Zang Beu."],
        ["Năm sinh?", ["2004", "2014", "1998", "2000"], "2004", "2004."],
      ]),
      ...ten("al2", [
        ["Reception?", ["Phải", "Trái", "Room B", "Locker"], "Trái", "on your left."],
        ["Waiting?", ["Locker", "Thẳng, cạnh fountain", "Cầu thang", "Room C"], "Thẳng, cạnh fountain", "straight ahead."],
        ["Toilet?", ["Trái", "Phải, đối diện B", "Sau C", "Ngoài"], "Phải, đối diện B", "right opposite B."],
        ["Không chờ?", ["Fountain", "Lockers", "Waiting", "C"], "Lockers", "not by lockers."],
        ["Speaking?", ["A B", "C D sau quầy", "B", "Cầu thang"], "C D sau quầy", "behind reception."],
        ["Đến sớm ngồi?", ["Cầu thang", "Waiting area", "Locker", "Ngoài"], "Waiting area", "not stairs."],
        ["Đồ ăn?", ["Được", "Không", "Chỉ nước", "T6"], "Không", "food is not."],
        ["Nước?", ["Cấm", "Được", "Chỉ C", "Sau 8:50"], "Được", "water allowed."],
        ["Thông báo tiếp?", ["8:00", "8:50", "9:00", "Không"], "8:50", "at 8.50."],
        ["Room B đối diện?", ["Reception", "Toilet", "Fountain", "C"], "Toilet", "toilets opposite B."],
      ]),
      ...ten("al3", [
        ["Draft Minh nói remote luôn", ["giảm NS", "tăng NS", "đứng", "chỉ viết"], "tăng NS", "always raises."],
        ["Ở nhà 2020?", ["18%", "34%", "8%", "50%"], "34%", "34% at home."],
        ["2024?", ["34%", "18%", "2019", "0"], "18%", "18%."],
        ["18% so với 2019", ["kém", "hơn gấp đôi", "bằng", "gấp ba"], "hơn gấp đôi", "more than double."],
        ["Văn phòng tốt cho", ["viết", "người mới", "sếp", "mọi người"], "người mới", "new hires."],
        ["Ở nhà tốt cho", ["người mới", "viết", "y tá", "họp"], "viết", "writing."],
        ["Bỏ cụm", ["limitations", "in today's modern society", "rent", "18%"], "in today's modern society", "drop sáo."],
        ["Lý do hybrid", ["đồ thị đẹp", "cắt tiền thuê", "luật", "Minh đòi"], "cắt tiền thuê", "cut office rent."],
        ["Để ở đoạn", ["mở bài", "limitations", "kết", "title"], "limitations", "put in limitations."],
        ["2020 là", ["thí nghiệm tự nhiên", "lockdown", "2024", "rent"], "lockdown", "implied lockdown peak."],
      ]),
      ...ten("al4", [
        ["Trial A giảm T6?", ["8%", "19%", "6.1", "0"], "19%", "down 19%."],
        ["Trial A thứ Năm?", ["19%", "Không đổi", "8%", "Tăng"], "Không đổi", "Thursday unchanged."],
        ["Chi phí bus 6 tháng?", ["6.1 tỷ", "4.2 tỷ", "19 tỷ", "8"], "4.2 tỷ", "4.2 billion."],
        ["Trial B giảm?", ["19% chỉ T6", "8% mọi đêm", "0", "34%"], "8% mọi đêm", "8% all nights."],
        ["Overtime B?", ["4.2", "6.1 tỷ rồi cắt", "19", "mãi"], "6.1 tỷ rồi cắt", "6.1 then dropped."],
        ["Bus thắng khi?", ["Toàn thành", "T6 hai tuyến", "Mọi đêm", "Không bao giờ"], "T6 hai tuyến", "Friday those roads."],
        ["Patrol còn lý khi?", ["Chỉ T6", "Răn đe toàn thành", "Rẻ hơn", "19%"], "Răn đe toàn thành", "city-wide deterrent."],
        ["Không viết", ["điều kiện", "buses are better", "4.2", "trial"], "buses are better", "write the condition."],
        ["Corridors trial A?", ["Cả thành", "Hai hành lang", "Một", "Không"], "Hai hành lang", "two corridors."],
        ["Bị cắt chương trình?", ["A", "B", "Cả hai", "Không"], "B", "then dropped."],
      ]),
    ],
  },
  {
    id: "mock-a-r",
    topicId: "exam",
    topic: "Đề thi thử Academic A",
    title: "Mock A — Reading (40 câu)",
    kind: "mock-r",
    minutes: 60,
    passage: [A_R1, A_R2, A_R3].join("\n\n"),
    questions: [
      tfng("ar1", "Học phí tăng gấp ba 2008–2024.", "True", "tripled."),
      tfng("ar2", "Tỷ lệ tốt nghiệp tăng mạnh.", "False", "barely moved."),
      tfng("ar3", "Làm trước khi vào ĐH thì đổi ngành năm nhất nhiều hơn.", "False", "half as likely."),
      tfng("ar4", "Tác giả bắt buộc gap year.", "False", "stop short."),
      tfng("ar5", "Cao đẳng nghề dropout năm nhất thấp hơn.", "True", "lower first-year dropout."),
      tfng("ar6", "Lương nghề tuổi 30 cao hơn ĐH.", "False", "lower pay at 30."),
      tfng("ar7", "Lương khởi điểm kỹ sư được nêu.", "Not Given", "pay at 30, not starting by major."),
      mcq("ar8", "Chọn ngành lúc 18 với ít thông tin việc làm là", ["rẻ", "cách đắt để tạo dropout", "gap year", "vocational"], "cách đắt để tạo dropout", "expensive way to produce dropouts."),
      tfng("ar9", "Nghiên cứu cây: 40 thành phố châu Á.", "True", "40 Asian cities."),
      tfng("ar10", "Tán già làm mát 2–4°C chiều.", "True", "2–4°C."),
      tfng("ar11", "Cây mới mát bằng cây già.", "False", "saplings did not."),
      tfng("ar12", "Tác giả phủ nhận nứt vỉa hè.", "False", "concede both."),
      tfng("ar13", "Đêm viện vì sóng nhiệt rẻ hơn cắt tỉa.", "False", "dwarf pruning bills = lớn hơn."),
      tfng("ar14", "Cây thay được xe buýt.", "False", "do not replace buses."),
      tfng("ar15", "Số tiền cắt tỉa được nêu đúng từng đồng.", "Not Given", "dwarf — no figure."),
      mcq("ar16", "Trồng không có ngân sách bảo trì là", ["policy", "họp báo", "bus", "than"], "họp báo", "press conference."),
      tfng("ar17", "Nghiên cứu remote đầu đo người đã tự chọn.", "True", "already chosen."),
      tfng("ar18", "Hay đo y tá rồi kết luận đúng mọi nghề.", "False", "writers then generalised — should not."),
      tfng("ar19", "Người mới kém hơn khi không có văn phòng.", "True", "new hires did worse."),
      tfng("ar20", "Bàn bếp = deep work tốt.", "False", "kitchen tables did not."),
      tfng("ar21", "2024: 18% ở nhà, hơn gấp đôi 2019.", "True", "more than double."),
      tfng("ar22", "Quản lý giữ hybrid vì đồ thị đẹp.", "False", "cut rent."),
      tfng("ar23", "Lương remote được nêu.", "Not Given", "rent not pay."),
      mcq("ar24", "Peak lockdown ở nhà", ["18%", "34%", "8%", "50%"], "34%", "34% peak."),
      mcq("ar25", "Đoạn 1 ý chính", ["Gap year bắt buộc", "Học phí tăng, completion không; thông tin nghề lúc 18 yếu", "Nghề luôn hơn ĐH", "Cây đô thị"], "Học phí tăng, completion không; thông tin nghề lúc 18 yếu", "fees vs completion + information."),
      mcq("ar26", "Đoạn 2 ý chính", ["Cây trang trí", "Tán già làm mát; trồng phải có bảo trì", "Cấm bus", "Remote"], "Tán già làm mát; trồng phải có bảo trì", "cooling + maintenance."),
      mcq("ar27", "Đoạn 3 ý chính", ["Remote luôn hơn", "Remote là công cụ có điều kiện, hybrid còn vì thuê", "Y tá remote", "34% mãi"], "Remote là công cụ có điều kiện, hybrid còn vì thuê", "conditions + rent."),
      gap("ar28", "Completion rates barely ______. (move)", "moved", "barely moved."),
      gap("ar29", "Half as ______ to switch majors. (likely)", "likely", "half as likely."),
      mcq("ar30", "Sapling cần khoảng", ["1 năm", "15 năm (bài cây đô thị liên quan)", "40 năm", "không"], "15 năm (bài cây đô thị liên quan)", "roughly fifteen years in curriculum text."),
      tf("ar31", "Task Achievement band 8 cần overview khi viết số.", "True", "overview is TA."),
      tf("ar32", "Not Given = đoạn nói ngược.", "False", "NG = không có thông tin."),
      mcq("ar33", "Paraphrase của tripled", ["gấp ba", "giảm ba", "đứng", "gấp đôi"], "gấp ba", "×3."),
      mcq("ar34", "barely moved ≈", ["đổi mạnh", "hầu như không đổi", "gấp ba", "rớt"], "hầu như không đổi", "barely."),
      mcq("ar35", "dwarf the bill ≈", ["hóa đơn lùn", "lớn hơn nhiều so với hóa đơn", "bằng", "không có viện"], "lớn hơn nhiều so với hóa đơn", "dwarf = lớn hơn."),
      tfng("ar36", "Năm 2019 home-working bằng 2024.", "False", "18% more than double 2019."),
      tfng("ar37", "Tác giả đoạn 3 khen đồ thị năng suất.", "False", "not because graph was beautiful."),
      tfng("ar38", "Phòng riêng giúp deep work.", "True", "room of their own."),
      mcq("ar39", "Generalised to nurses — thái độ tác giả", ["nên suy ra", "không nên suy ra từ writer", "y tá remote tốt", "cấm remote"], "không nên suy ra từ writer", "should not generalise."),
      mcq("ar40", "Cả 3 đoạn giống nhau ở chỗ", ["có số + điều kiện, không khẩu hiệu", "kêu gọi gap year", "cấm ôtô", "34%"], "có số + điều kiện, không khẩu hiệu", "numbers + conditions."),
    ],
  },
  {
    id: "mock-a-w",
    topicId: "exam",
    topic: "Đề thi thử Academic A",
    title: "Mock A — Writing (60 phút)",
    kind: "mock-w",
    minutes: 60,
    write: {
      task: 2,
      min: 250,
      data: "Da Nang commute % 2010/2024: bus 40/28, metro 15/37, car 45/35. (Dùng 20′ cho Task 1 nếu muốn, rồi Task 2.)",
      prompt:
        "TASK 1 (20′ ≥150 từ): Summarise the Da Nang commute data, with an overview. TASK 2 (40′ ≥250 từ): Some people say raising petrol prices is the best way to cut congestion. Others want more public transport. Discuss both views and give your opinion.",
    },
  },
  {
    id: "mock-a-s",
    topicId: "exam",
    topic: "Đề thi thử Academic A",
    title: "Mock A — Speaking (11–14 phút)",
    kind: "mock-s",
    minutes: 14,
    speak: {
      part: 2,
      cue: "Part 1: weekday, neighbourhood, phone. Part 2: Describe a difficult task you finished at work or study. Part 3: Does remote work make people more productive or just more available?",
      bullets: ["what the task was", "why it was hard", "how you did it", "what you learned"],
    },
  },

  // ===================== MOCK B =====================
  {
    id: "mock-b-l",
    topicId: "exam",
    topic: "Đề thi thử Academic B",
    title: "Mock B — Listening (40 câu)",
    kind: "mock-l",
    minutes: 30,
    script:
      "The library tour starts at 9.30 next to the main desk, not the cafe. Bring photo ID; a student card is not enough this week. Helmets if you join the plant visit at 11.40. Control room 11.00 is full. Ferry 14.10 pier 3; 13.20 cancelled. Left side of the island is quiet; east beach is buses. Clinic blood test Thursday 8.40 not 9.10. Fast from 10; water allowed. Insurance card required. Diabetes talk next: the 19th 18.30 room C.",
    questions: ten("bl", [
      ["Tour thư viện?", ["Cafe 9:00", "Bàn chính 9:30", "11:00", "14:10"], "Bàn chính 9:30", "main desk 9.30."],
      ["Cần?", ["Thẻ SV", "Photo ID", "Mũ", "Không"], "Photo ID", "student card not enough."],
      ["Control 11:00?", ["Còn", "Full, 11:40", "9:30", "Pier 3"], "Full, 11:40", "full; 11.40."],
      ["Phà 13:20?", ["Còn", "Hủy", "Pier 1", "Yên"], "Hủy", "cancelled."],
      ["Phà đúng?", ["Pier 1", "Pier 3 14:10", "9:30", "8:40"], "Pier 3 14:10", "14.10 pier 3."],
      ["Yên tĩnh?", ["Bãi đông", "Bên trái đảo", "Cafe", "C"], "Bên trái đảo", "left side."],
      ["Xét nghiệm?", ["9:10", "T5 8:40", "19", "10h"], "T5 8:40", "Thursday 8.40."],
      ["Nước lúc nhịn ăn?", ["Cấm", "Được", "Chỉ trà", "Sau 10"], "Được", "water allowed."],
      ["Talk tiểu đường?", ["T5 8:40", "19 lúc 18:30 phòng C", "11:40", "Hết"], "19 lúc 18:30 phòng C", "19th 18.30 C."],
      ["Thẻ BH?", ["Không", "Bắt buộc", "Thay photo ID", "Talk"], "Bắt buộc", "insurance card required."],
    ])
      .concat(
        ten("blb", [
          ["Bãi đông?", ["Yên", "Xe bus tour", "Pier 3", "C"], "Xe bus tour", "east beach buses."],
          ["Nhịn từ?", ["8:40", "10 đêm trước", "18:30", "9:10"], "10 đêm trước", "fast from 10."],
          ["Plant visit?", ["9:30", "11:40 có mũ", "8:40", "14:10"], "11:40 có mũ", "helmets 11.40."],
          ["Student card tuần này?", ["Đủ", "Không đủ", "Thay BH", "Tour"], "Không đủ", "not enough."],
          ["Cafe?", ["Chỗ tour", "Không phải chỗ tập trung", "Pier", "C"], "Không phải chỗ tập trung", "not the cafe."],
          ["Room C?", ["Tour", "Talk 19", "Phà", "ID"], "Talk 19", "diabetes talk."],
          ["Ferry check-in logic", ["Đến đúng giờ phà", "Thường cần sớm hơn giờ chạy", "13:20", "Không cần"], "Thường cần sớm hơn giờ chạy", "exam habit: arrive early."],
          ["Two locations same morning?", ["Chỉ thư viện", "Thư viện rồi có thể plant 11:40", "Chỉ phà", "Chỉ clinic"], "Thư viện rồi có thể plant 11:40", "desk then plant."],
          ["Announcement style", ["Không sửa giờ", "Nhiều giờ bị sửa — bẫy IELTS", "Chỉ số", "Không ID"], "Nhiều giờ bị sửa — bẫy IELTS", "changed times."],
          ["Band 8 listening raw", ["20/40", "~35–36/40", "10/40", "40 luôn"], "~35–36/40", "official conversion around 35–36."],
        ]),
      )
      .concat(
        ten("blc", [
          ["Thẻ SV vs photo ID tuần này", ["SV đủ", "Photo ID, SV không đủ", "Không cần", "BH thay"], "Photo ID, SV không đủ", "student card not enough."],
          ["9.30 vs cafe", ["Cafe là điểm họp", "Bàn chính, không cafe", "Pier 3", "8:40"], "Bàn chính, không cafe", "not the cafe."],
          ["11.00 vs 11.40", ["Cả hai full", "11.00 full, 11.40 plant", "Chỉ 9.30", "Hủy"], "11.00 full, 11.40 plant", "control full."],
          ["Pier 1?", ["Đúng", "Sai — pier 3", "13:20", "Clinic"], "Sai — pier 3", "pier 3."],
          ["East beach", ["Yên", "Bus tour", "Clinic", "Library"], "Bus tour", "buses."],
          ["8.40 vs 9.10", ["9.10 đúng", "Đổi thành 8.40", "Không xét nghiệm", "19h"], "Đổi thành 8.40", "not 9.10."],
          ["Room C 18.30", ["Tour", "Talk tiểu đường ngày 19", "Phà", "ID"], "Talk tiểu đường ngày 19", "diabetes talk."],
          ["Fast + water", ["Cấm hết", "Nhịn từ 10, nước được", "Chỉ trà", "Sau xét nghiệm"], "Nhịn từ 10, nước được", "water allowed."],
          ["Helmets", ["Thư viện", "Plant visit", "Phà", "Clinic"], "Plant visit", "helmets if plant."],
          ["Insurance", ["Không", "Mang", "Thay ID thư viện", "Talk"], "Mang", "required."],
        ]),
      )
      .concat(
        ten("bld", [
          ["Một recording IELTS nghe", ["Hai lần", "Một lần", "Ba lần", "Tùy chọn"], "Một lần", "once only."],
          ["Listening Academic có bao nhiêu câu?", ["20", "40", "60", "10"], "40", "40 questions."],
          ["Thời gian thi Listening ~", ["60 phút", "30 phút + chuyển phiếu", "11 phút", "40 phút"], "30 phút + chuyển phiếu", "30 + transfer."],
          ["Bẫy điển hình trong Listening?", ["Số đầu luôn đúng", "Thông tin bị sửa giữa chừng", "Không có số", "Không đánh vần"], "Thông tin bị sửa giữa chừng", "changed info."],
          ["Band 8 raw L/R cần khoảng?", ["23/40", "35–36/40", "16/40", "40/40 bắt buộc"], "35–36/40", "IELTS.org conversion."],
          ["Part 1 Listening là dạng gì?", ["Bài giảng", "Hội thoại đời thường / điền form", "Seminar 3 người", "Chỉ đọc bản đồ"], "Hội thoại đời thường / điền form", "social + form."],
          ["Part 4 Listening là dạng gì?", ["Hai người nói chuyện", "Một người giảng bài học thuật", "Bản đồ", "Form tên"], "Một người giảng bài học thuật", "lecture."],
          ["Chính tả trên phiếu đáp án?", ["Không quan trọng", "Sai chính tả mất điểm", "Chỉ T/F", "Tự do"], "Sai chính tả mất điểm", "spelling counts."],
          ["Giọng đọc trong bài thi IELTS?", ["Chỉ Mỹ", "Anh, Úc, New Zealand, Mỹ", "Chỉ Anh", "Chỉ Canada"], "Anh, Úc, New Zealand, Mỹ", "mixed accents."],
          ["Chuyển đáp án trên bài thi giấy?", ["0 phút", "10 phút cuối", "60 phút", "Không chuyển"], "10 phút cuối", "10 minutes transfer."],
        ]),
      ),
  },
  {
    id: "mock-b-r",
    topicId: "exam",
    topic: "Đề thi thử Academic B",
    title: "Mock B — Reading (40 câu)",
    kind: "mock-r",
    minutes: 60,
    passage: [B_R1, B_R2, B_R3].join("\n\n"),
    questions: [
      // Passage 1 (1-13)
      tfng("br1", "A city losing a third of treated water is mainly suffering from a climate shortage.", "False", "It is a maintenance problem wearing a climate costume."),
      tfng("br2", "Bottled water solves the root cause of leaking municipal pipes.", "False", "It is merely a private fix for a public failure."),
      tfng("br3", "Some pipes installed in the 1970s lose up to 34% of pumped water.", "True", "lose up to 34% of pumped volume before it ever reaches a domestic tap."),
      tfng("br4", "Politicians generally prefer repairing underground mains over opening desalination plants.", "False", "Politicians often prefer cutting ribbons at new desalination plants."),
      tfng("br5", "Digging up cast-iron pipes is unpopular partly because it does not make attractive publicity photos.", "True", "underground repairs rarely photograph well."),
      tfng("br6", "Engineering audits show pipe replacement costs roughly one quarter as much per cubic metre as building new supply.", "True", "roughly a quarter of the cost per cubic metre of building new supply."),
      tfng("br7", "Desalination plants consume more electricity than wastewater treatment facilities.", "Not Given", "Electricity consumption of desalination is not compared in the passage."),
      gap("br8", "Complete with ONE word: Bottled water is described as a ______ fix for a public failure.", "private", "private fix for a public failure."),
      gap("br9", "Complete with ONE word: Municipal mains mentioned in Passage 1 were built from cast-______.", "iron", "cast-iron mains."),
      mcq("br10", "Why does the author call water leakage 'a maintenance problem wearing a climate costume'?", ["Because climate change has ended", "Because poor maintenance is wrongly blamed solely on weather", "Because pipes freeze in winter", "Because desalination is free"], "Because poor maintenance is wrongly blamed solely on weather", "Blaming climate hides neglected infrastructure maintenance."),
      mcq("br11", "Which two measures do engineering audits recommend?", ["Bottled water and tariffs", "Pressure management and targeted pipe replacement", "New reservoirs and dams", "Shutting taps at night"], "Pressure management and targeted pipe replacement", "Stated directly in the last sentence of Passage 1."),
      mcq("br12", "What is the main topic of Passage 1?", ["Private bottled-water marketing", "Why fixing leaking urban pipes beats flashy supply projects", "The history of cast-iron manufacturing", "How to build a desalination plant"], "Why fixing leaking urban pipes beats flashy supply projects", "Maintenance vs new supply projects."),
      tfng("br13", "Every city in the 1970s used cast-iron pipes exclusively.", "Not Given", "The passage only mentions 'several rapidly growing metropolitan areas'."),

      // Passage 2 (14-27)
      tfng("br14", "Fast fashion is compared to a well-lit landfill.", "True", "Fast fashion is a landfill with lighting."),
      tfng("br15", "Cheap garments hide environmental and labour costs.", "True", "hides water, synthetic dye, and an unrecorded night shift."),
      tfng("br16", "Textile production accounts for nearly half of global carbon emissions.", "False", "nearly 10% of global carbon emissions."),
      tfng("br17", "Over 50% of low-cost garments are thrown away within a year.", "True", "over half of low-cost garments are discarded within twelve months."),
      tfng("br18", "Digital platforms favour outrage because anger shortens user sessions.", "False", "anger doubles session length compared with calm reporting."),
      tfng("br19", "Local courts and school boards no longer hold public hearings.", "False", "still happen in fluorescent rooms with bad coffee."),
      tfng("br20", "Viral national disputes receive less attention than transit hearings.", "False", "local hearings attract a fraction of the attention devoted to viral national rows."),
      tfng("br21", "Governments have already banned synthetic dyes in fast fashion.", "Not Given", "No ban on synthetic dyes is mentioned."),
      gap("br22", "Complete with ONE word: Anger ______ session length compared with calm reporting.", "doubles", "anger doubles session length."),
      gap("br23", "Complete with ONE word: Both industries externalise their real cost onto soil, waterways, and civic ______.", "trust", "civic trust."),
      mcq("br24", "What does 'externalise their real cost' mean in Passage 2?", ["Exporting clothes overseas", "Passing hidden social and environmental damage onto society", "Lowering ticket prices", "Hiring foreign designers"], "Passing hidden social and environmental damage onto society", "Hidden costs borne by waterways, soil, and trust."),
      mcq("br25", "Which three hidden inputs are inside a 'lunch-priced dress'?", ["Cotton, buttons, zippers", "Water, synthetic dye, and an unrecorded night shift", "Wool, silk, shipping", "Marketing, rent, taxes"], "Water, synthetic dye, and an unrecorded night shift", "Directly listed in sentence 1 of Passage 2."),
      mcq("br26", "What links fast fashion and outrage-driven platforms according to the author?", ["Both are owned by the same company", "Both shift hidden long-term harm onto the public", "Both operate in fluorescent rooms", "Both emit 10% of CO2"], "Both shift hidden long-term harm onto the public", "Last sentence of Passage 2."),
      tfng("br27", "Calm reporting generates higher advertising revenue than outrage.", "Not Given", "Only session length is compared, not ad rates."),

      // Passage 3 (28-40)
      tfng("br28", "Space spending is sometimes criticised by comparing it with underfunded hospitals.", "True", "easy to mock from a leaking hospital ward."),
      tfng("br29", "GPS timing and typhoon forecasting rely on orbital satellites.", "True", "GPS timing, shipping navigation, and typhoon forecasting all ride on orbital satellites."),
      tfng("br30", "Policy researchers believe public space science and billionaire launches should be treated as identical.", "False", "separate public-utility space science from billionaire fireworks."),
      tfng("br31", "Celebrating history on a holiday is sufficient to protect historical records.", "False", "history celebrated once a year on a national holiday is mere decoration."),
      tfng("br32", "Provincial archives urgently need climate control and paid cataloguers.", "True", "need stable air-conditioning, dehumidifiers, and paid cataloguers."),
      tfng("br33", "Marble monuments cost more to build than orbital satellites.", "Not Given", "No cost comparison between monuments and satellites is given."),
      gap("br34", "Complete with ONE word: Shipping navigation and ______ forecasting rely on satellites.", "typhoon", "typhoon forecasting."),
      gap("br35", "Complete with ONE word: Archives need dehumidifiers and paid ______.", "cataloguers", "paid cataloguers."),
      mcq("br36", "What does the phrase 'billionaire fireworks' refer to?", ["Holiday celebrations", "Private vanity space launches", "Weather balloons", "Hospital generators"], "Private vanity space launches", "Contrasted with public-utility space science."),
      mcq("br37", "Why does the author mention 'air-conditioning' in Passage 3?", ["For comfort of tourists", "Because archives require stable temperature and humidity to survive", "To cool marble statues", "To power satellites"], "Because archives require stable temperature and humidity to survive", "Preserving provincial archives."),
      mcq("br38", "Which heading best fits Passage 3?", ["Why space travel should end", "Distinguishing essential public systems from spectacle", "How to celebrate national holidays", "The rise of GPS smartphones"], "Distinguishing essential public systems from spectacle", "Public science & archive maintenance vs spectacle/ceremony."),
      mcq("br39", "What recurring theme connects all three passages?", ["Technology always fails", "Quiet ongoing maintenance matters more than visible spectacle", "Private companies are always better", "Cities should stop growing"], "Quiet ongoing maintenance matters more than visible spectacle", "Pipes vs ribbons, civic work vs viral rows, archives vs ceremonies."),
      tf("br40", "In IELTS Reading, 'Not Given' means the passage directly contradicts the statement.", "False", "False = contradicts; Not Given = information is absent."),
    ],
  },
  {
    id: "mock-b-w",
    topicId: "exam",
    topic: "Đề thi thử Academic B",
    title: "Mock B — Writing (60 phút)",
    kind: "mock-w",
    minutes: 60,
    write: {
      task: 2,
      min: 250,
      data: "Electricity 2000/2024 (%): coal 62/28, gas 18/22, hydro 12/20, solar+wind 2/24.",
      prompt:
        "TASK 1 (20′ ≥150 từ): Summarise the changes in electricity generation sources between 2000 and 2024, with a clear overview.\n\nTASK 2 (40′ ≥250 từ): Individuals cannot make a difference to climate change; only governments and companies can. To what extent do you agree or disagree?",
    },
  },
  {
    id: "mock-b-s",
    topicId: "exam",
    topic: "Đề thi thử Academic B",
    title: "Mock B — Speaking (11–14 phút)",
    kind: "mock-s",
    minutes: 14,
    speak: {
      part: 3,
      cue: "Part 1: food, weather, reading. Part 2: Describe an environmental problem in your area. Part 3: Individuals or governments — who carries climate responsibility, and when would you change your answer?",
      bullets: ["what the problem is", "who is affected", "what has been tried", "what you would do"],
    },
  },

  // ===================== MOCK C (100% ENGLISH CAMBRIDGE-STYLE ACADEMIC) =====================
  {
    id: "mock-c-l",
    topicId: "exam",
    topic: "Mock C — Cambridge-Style Academic",
    title: "Mock C — Listening Full 4 Sections (40 Qs)",
    kind: "mock-l",
    minutes: 30,
    script: [C_L1, C_L2, C_L3, C_L4].join("\n\n--- END OF SECTION ---\n\n"),
    questions: [
      // Section 1 (1-10)
      gap("cl1", "Section 1 — Caller's surname: Daniel ______", "Korhonen", "Spelled K-O-R-H-O-N-E-N."),
      gap("cl2", "Section 1 — Current postcode (format: CB4 2RT): ______", "CB4 2RT", "Caller states CB4 2RT."),
      mcq("cl3", "Section 1 — Which pass is Daniel applying for?", ["All-day VIP pass", "Off-peak swimming pass", "Weekend gym pass", "Student tennis pass"], "Off-peak swimming pass", "He asks to sign up for the off-peak swimming pass."),
      mcq("cl4", "Section 1 — Off-peak weekday hours are:", ["8:00 a.m. – 3:00 p.m.", "9:30 a.m. – 4:00 p.m.", "10:00 a.m. – 5:00 p.m.", "6:00 a.m. – 12:00 p.m."], "9:30 a.m. – 4:00 p.m.", "Receptionist specifies 9:30 a.m. and 4:00 p.m."),
      mcq("cl5", "Section 1 — What is the CURRENT monthly membership fee?", ["£38", "£42", "£45", "£32"], "£42", "Distractor £38 was the old price; from this month it is £42."),
      mcq("cl6", "Section 1 — When can Daniel start swimming?", ["Monday 12th", "Tuesday 13th", "Wednesday 14th", "Thursday 15th"], "Tuesday 13th", "Monday is closed for tile maintenance."),
      mcq("cl7", "Section 1 — Which induction slot does Daniel choose?", ["Wednesday at 10:15", "Thursday at 11:00", "Tuesday at 9:30", "Friday at 10:15"], "Wednesday at 10:15", "He says Wednesday 10:15 suits him."),
      mcq("cl8", "Section 1 — What do the lockers require?", ["A personal padlock", "A refundable £1 coin", "A £5 key deposit", "A fingerprint scan"], "A refundable £1 coin", "Lockers take a refundable one-pound coin, not padlocks."),
      gap("cl9", "Section 1 — Compulsory item in the main lane pool: a swimming ______", "cap", "Bring a swimming cap, as they are compulsory."),
      mcq("cl10", "Section 1 — How will Daniel pay?", ["Annual cash", "Direct debit", "Credit card", "Bank cheque"], "Direct debit", "Pay by direct debit rather than annual cash."),

      // Section 2 (11-20)
      mcq("cl11", "Section 2 — What is directly ahead of the main gate?", ["The Orchard Café", "The Glass Conservatory", "The Seed Vault", "The Japanese Bridge"], "The Glass Conservatory", "Straight ahead as you leave the main gate."),
      mcq("cl12", "Section 2 — How many tropical fern species are in the conservatory?", ["Over 180", "Over 400", "Over 900", "Exactly 250"], "Over 400", "Over 400 tropical fern species collected since 1892."),
      mcq("cl13", "Section 2 — Where is the Medicinal Herb Terrace located?", ["To the left", "To the right", "Behind the pond", "By the south exit"], "To the left", "To your left lies the Medicinal Herb Terrace."),
      mcq("cl14", "Section 2 — What improvement was added to the Herb Terrace last spring?", ["Night lighting", "Wheelchair ramps", "A new fountain", "Audio headsets"], "Wheelchair ramps", "Redesigned last spring to add wheelchair ramps."),
      mcq("cl15", "Section 2 — Why is the Japanese Bridge closed?", ["Flooding", "Timber repairs", "Bird nesting", "Film crew"], "Timber repairs", "Closed for timber repairs until November."),
      mcq("cl16", "Section 2 — What alternative route should visitors use?", ["The north tunnel", "The cedar boardwalk", "The rose path", "The orchard lane"], "The cedar boardwalk", "Follow the cedar boardwalk instead."),
      mcq("cl17", "Section 2 — Where is the Seed Vault situated?", ["Beside the main gate", "Behind the conservatory", "On the eastern pond", "Inside the café"], "Behind the conservatory", "Behind the conservatory is the Seed Vault."),
      mcq("cl18", "Section 2 — When do Seed Vault guided tours run?", ["10:00 and 13:00", "11:30 and 14:30", "12:00 and 16:00", "Every hour"], "11:30 and 14:30", "Guided tours at 11:30 and 14:30."),
      mcq("cl19", "Section 2 — Where are picnics allowed?", ["Inside the conservatory", "On the Great Lawn", "On the Japanese Bridge", "Inside the Seed Vault"], "On the Great Lawn", "Picnics are welcome on the Great Lawn."),
      mcq("cl20", "Section 2 — Why is feeding the swans forbidden?", ["They bite visitors", "Bread harms their digestion", "It attracts foxes", "It pollutes the café"], "Bread harms their digestion", "Strictly prohibited because bread harms their digestion."),

      // Section 3 (21-30)
      mcq("cl21", "Section 3 — How many rooftop hives did Sofia and Liam survey?", ["14", "28", "40", "18"], "28", "Surveyed 28 rooftop hives across Manchester."),
      mcq("cl22", "Section 3 — What surprised them about urban pollen diversity?", ["It was lower than rural areas", "It was higher due to varied residential gardens", "It only peaked in winter", "No pollen was found"], "It was higher due to varied residential gardens", "Residential gardens bloom across more months than monoculture farmland."),
      mcq("cl23", "Section 3 — What percentage of wax samples contained pesticide residue?", ["4%", "14%", "28%", "40%"], "14%", "Showed up in 14% of wax samples."),
      mcq("cl24", "Section 3 — Where did the pesticide residue likely come from?", ["Rooftop paint", "Park lawns", "Factory smoke", "River water"], "Park lawns", "Pesticide residue from park lawns."),
      mcq("cl25", "Section 3 — Why did they abandon radio tags?", ["Bees couldn't fly with them", "The equipment exceeded their grant", "The tutor banned them", "The software crashed"], "The equipment exceeded their grant", "Exceeded their department grant."),
      mcq("cl26", "Section 3 — Which method did they switch to?", ["Drone photography", "Pollen DNA barcoding", "Manual counting", "Thermal imaging"], "Pollen DNA barcoding", "Switched to pollen DNA barcoding with the biology lab."),
      mcq("cl27", "Section 3 — What ecological risk does the tutor highlight?", ["Urban heat", "Managed honeybees outcompeting native bumblebees", "Lack of water", "Noise from traffic"], "Managed honeybees outcompeting native bumblebees", "Too many managed hives can outcompete native bumblebees for nectar."),
      mcq("cl28", "Section 3 — What is the dissertation word limit?", ["2,500 words", "4,000 words", "6,000 words", "10,000 words"], "4,000 words", "Stay within the 4,000-word limit."),
      mcq("cl29", "Section 3 — Which section will Liam cut to save space?", ["The methodology", "The historical section on Victorian hives", "The survey results", "The bibliography"], "The historical section on Victorian hives", "Cut the historical section on Victorian hives."),
      mcq("cl30", "Section 3 — What is the tutor's tone toward their methodology pivot?", ["Dismissive", "Supportive ('Smart pivot')", "Confused", "Sceptical"], "Supportive ('Smart pivot')", "Tutor explicitly praises it as a 'Smart pivot'."),

      // Section 4 (31-40)
      mcq("cl31", "Section 4 — How old are the Roman harbour piers mentioned?", ["500 years", "2,000 years", "5,000 years", "200 years"], "2,000 years", "2,000-year-old Roman harbour piers."),
      mcq("cl32", "Section 4 — Modern Portland cement often fails in seawater within:", ["Days", "Decades", "Millennia", "Centuries"], "Decades", "Often cracks within decades in seawater."),
      gap("cl33", "Section 4 — Volcanic ash used by Romans is called ______.", "pozzolana", "Known as pozzolana."),
      mcq("cl34", "Section 4 — Which technique did recent MIT spectroscopy uncover?", ["Cold freezing", "Hot mixing with quicklime", "Adding crushed glass", "Vacuum sealing"], "Hot mixing with quicklime", "Combining quicklime directly with dry volcanic ash at high temperatures."),
      mcq("cl35", "Section 4 — What are the tiny white mineral pockets called?", ["Ash flakes", "Lime clasts", "Salt crystals", "Quartz grains"], "Lime clasts", "Tiny white mineral pockets called lime clasts."),
      mcq("cl36", "Section 4 — How do micro-cracks heal themselves?", ["Bacteria grow inside", "Water dissolves calcium in clasts and recrystallises", "Volcanic ash melts in sunlight", "Steel bars expand"], "Water dissolves calcium in clasts and recrystallises", "Seawater dissolves calcium inside clasts and recrystallises to seal cracks."),
      mcq("cl37", "Section 4 — How quickly can fissures seal automatically?", ["Within hours", "Within weeks", "After 10 years", "Within seconds"], "Within weeks", "Seal the fissure automatically within weeks."),
      mcq("cl38", "Section 4 — Roughly what share of human CO2 comes from global cement production?", ["2%", "8%", "25%", "40%"], "8%", "Roughly 8% of human CO2 output."),
      mcq("cl39", "Section 4 — What is a current limitation of hot-mixed concrete?", ["It dissolves in rain", "It cures more slowly than conventional mixes", "It is radioactive", "It cannot be used near water"], "It cures more slowly than conventional mixes", "Cures more slowly than conventional steel-reinforced mixes."),
      mcq("cl40", "Section 4 — Where do engineers currently see the best use for it?", ["Fast-track skyscrapers", "Seawalls and foundations", "Aircraft runways", "Suspension cables"], "Seawalls and foundations", "Best role in seawalls and foundations rather than fast-track skyscrapers."),
    ],
  },
  {
    id: "mock-c-r",
    topicId: "exam",
    topic: "Mock C — Cambridge-Style Academic",
    title: "Mock C — Reading 3 Full Passages (40 Qs)",
    kind: "mock-r",
    minutes: 60,
    passage: [C_R1, C_R2, C_R3].join("\n\n━━━━━━━━━━━━━━━━━━━━\n\n"),
    questions: [
      // Passage 1: Vertical Timber Cities (1-13)
      tfng("cr1", "Passage 1 — Steel and reinforced concrete together generate roughly 15% of global industrial carbon emissions.", "True", "Paragraph 1 states 'roughly 15% of global industrial carbon emissions'."),
      tfng("cr2", "Passage 1 — Cross-laminated timber (CLT) is heavier than reinforced concrete of equal strength.", "False", "CLT weighs only about a fifth as much as concrete."),
      tfng("cr3", "Passage 1 — CLT panels are cut to exact specifications in factories before reaching the building site.", "True", "Milled digitally in factories to millimetre tolerances."),
      tfng("cr4", "Passage 1 — The Mjøstårnet tower in Oslo is built entirely from imported tropical hardwood.", "False", "CLT is produced from kiln-dried softwood planks; tropical hardwood is not used."),
      tfng("cr5", "Passage 1 — Lighter timber towers allow shallower, less expensive concrete foundations.", "True", "Lighter superstructures reduce the depth and cost of concrete foundations."),
      tfng("cr6", "Passage 1 — Exposed steel keeps its full structural strength at temperatures above 600°C.", "False", "Exposed steel softens and buckles rapidly at 600°C."),
      tfng("cr7", "Passage 1 — Mass timber's outer char layer slows combustion down to roughly 0.6 mm per minute.", "True", "Stated directly in Paragraph 3."),
      tfng("cr8", "Passage 1 — Japan was the first country to approve 18-storey timber towers.", "Not Given", "Only Canada, Australia, and several European nations are mentioned."),
      gap("cr9", "Passage 1 — Complete with ONE word: Planks in CLT are glued together in ______ layers.", "perpendicular", "Glued in perpendicular layers."),
      gap("cr10", "Passage 1 — Complete with ONE word: Revised codes permit 18-storey timber towers provided automatic ______ systems are installed.", "sprinkler", "Provided automatic sprinkler systems are installed."),
      mcq("cr11", "Passage 1 — Why are sceptics concerned about surging demand for CLT?", ["It causes earthquakes", "Unsustainable logging or monocultures could erase climate gains", "Softwood rots in 2 years", "Factories lack electricity"], "Unsustainable logging or monocultures could erase climate gains", "Paragraph 4 warns clear-cutting or monocultures evaporate the carbon advantage."),
      mcq("cr12", "Passage 1 — What metaphor do timber advocates use for urban wooden skyscrapers?", ["Green sponges", "Long-term carbon vaults", "Vertical forests", "Solar batteries"], "Long-term carbon vaults", "Final sentence of Passage 1."),
      mcq("cr13", "Passage 1 — How tall is the Mjøstårnet tower in Oslo?", ["55 metres", "85.4 metres", "120 metres", "180 metres"], "85.4 metres", "Reached 85.4 metres in 2019."),

      // Passage 2: Sleep & Adolescent Clock (14-27)
      tfng("cr14", "Passage 2 — High-density EEG confirms that the brain shuts down passively during sleep.", "False", "EEG has overturned the passive-shutdown view."),
      tfng("cr15", "Passage 2 — During slow-wave sleep, the hippocampus replays daytime firing patterns faster than waking speed.", "True", "At up to twenty times waking speed."),
      tfng("cr16", "Passage 2 — REM sleep helps integrate newly learned facts with older conceptual networks.", "True", "Paragraph 1 explicitly describes REM sleep integrating facts with older networks."),
      tfng("cr17", "Passage 2 — During puberty, the circadian clock shifts forward so teenagers feel sleepy earlier.", "False", "Shifts backward by approximately two hours, delaying melatonin until nearly 11 p.m."),
      tfng("cr18", "Passage 2 — In Seattle, pushing school start times later caused teenagers to stay up even later and lose sleep.", "False", "Students gained a median of 34 minutes of nightly sleep."),
      tfng("cr19", "Passage 2 — Seattle students' sleep duration was verified using wrist-worn activity monitors.", "True", "Wrist-worn activity monitors confirmed the 34-minute gain."),
      tfng("cr20", "Passage 2 — In the Seattle trial, the largest academic gains occurred at wealthier private schools.", "False", "The sharpest improvements occurred at economically disadvantaged schools."),
      tfng("cr21", "Passage 2 — Most Seattle teachers opposed the later start time.", "Not Given", "Teacher opinions are not mentioned in the passage."),
      gap("cr22", "Passage 2 — Complete with ONE word: Fragile memories are transferred from the hippocampus to the ______ for long-term storage.", "neocortex", "Transferring fragile memories to the neocortex."),
      gap("cr23", "Passage 2 — Complete with ONE word: Seattle pushed high-school start times back by 55 minutes, raising median grades by ______%.", "4.5", "Median grades climbed by 4.5%."),
      mcq("cr24", "Passage 2 — Waking a 16-year-old at 6:00 a.m. is physiologically comparable to an adult starting work at:", ["2:00 a.m.", "4:00 a.m.", "7:00 a.m.", "8:45 a.m."], "4:00 a.m.", "Paragraph 2 comparison."),
      mcq("cr25", "Passage 2 — What is the primary logistical obstacle to later secondary school bells?", ["Lack of classroom heating", "Shared tiered bus fleets, sports schedules, and parent childcare", "Teacher shortages", "Higher textbook prices"], "Shared tiered bus fleets, sports schedules, and parent childcare", "Paragraph 4 details bus fleets, sports, and childcare."),
      mcq("cr26", "Passage 2 — How quickly do economists estimate bus-reconfiguration costs are offset?", ["Within six months", "Within two years", "After twenty years", "Never"], "Within two years", "Offset within two years via graduation rates and fewer teenage crashes."),
      mcq("cr27", "Passage 2 — Which hormone's evening release is delayed around puberty?", ["Adrenaline", "Melatonin", "Insulin", "Dopamine"], "Melatonin", "Delaying evening melatonin release until nearly 11:00 p.m."),

      // Passage 3: Algorithmic Curation (28-40)
      tfng("cr28", "Passage 3 — A physical bookshop makes the limits of its selection obvious to browsers.", "True", "Paragraph 1: the physical shelf imposes an honest limit."),
      tfng("cr29", "Passage 3 — Streaming algorithms have completely eliminated blockbuster dominance by top artists.", "False", "The top 1% of artists capture a LARGER share of streams than in the CD era."),
      tfng("cr30", "Passage 3 — Recommendation engines never introduce listeners to obscure tracks.", "False", "They do expose listeners to obscure tracks inside familiar subgenres."),
      tfng("cr31", "Passage 3 — Personalised feeds can helpfully lower decision fatigue when a user knows their mood.", "True", "Paragraph 3 acknowledges they reduce search friction."),
      tfng("cr32", "Passage 3 — Short-term watch-time metrics tend to favour slow, demanding works over sensationalism.", "False", "Watch time rewards sensationalism and predictable hooks over slower works."),
      tfng("cr33", "Passage 3 — Users given 'serendipity dials' preferred maximum randomness over modest surprise.", "False", "Users welcome modest surprise, whereas extreme randomness drives abandonment."),
      tfng("cr34", "Passage 3 — European regulators have mandated serendipity sliders on all video apps.", "Not Given", "Government regulation of serendipity dials is not mentioned."),
      gap("cr35", "Passage 3 — Complete with ONE word: Early optimists promoted the 'long ______' thesis for niche creators.", "tail", "The famous 'long tail' thesis."),
      gap("cr36", "Passage 3 — Complete with ONE word: Engagement metrics often conflate satisfaction with ______.", "compulsion", "Conflate satisfaction with compulsion."),
      mcq("cr37", "Passage 3 — What are 'serendipity dials'?", ["Volume controls", "Transparent sliders letting users tune novelty and outside viewpoints", "Paid ad blockers", "Physical bookshop racks"], "Transparent sliders letting users tune novelty and outside viewpoints", "Defined in Paragraph 4."),
      mcq("cr38", "Passage 3 — What happens when recommendation feeds become extremely random?", ["Users pay more", "Users abandon the platform", "Top 1% artists double", "Watch time triples"], "Users abandon the platform", "Extreme randomness drives abandonment."),
      mcq("cr39", "Passage 3 — What does the author identify as the central design challenge for the coming decade?", ["Predicting past habits even faster", "Aligning algorithms with who a user aspires to become", "Banning infinite scroll", "Returning to compact discs"], "Aligning algorithms with who a user aspires to become", "Final sentence of Passage 3."),
      mcq("cr40", "Passage 3 — Which title best summarises Passage 3?", ["Why Bookshops Failed", "Beyond Past Clicks: Rethinking Algorithmic Curation", "How to Code a Collaborative Filter", "The End of Music Streaming"], "Beyond Past Clicks: Rethinking Algorithmic Curation", "Captures critique + aspirational curation conclusion."),
    ],
  },
  {
    id: "mock-c-w",
    topicId: "exam",
    topic: "Mock C — Cambridge-Style Academic",
    title: "Mock C — Writing Task 1 & 2 (60 mins)",
    kind: "mock-w",
    minutes: 60,
    write: {
      task: 2,
      min: 250,
      data: "TASK 1 DATA — Share of Urban Commuters by Mode in Four European Cities (2015 → 2025): Amsterdam (Bike 38%→44%, Public Transit 29%→31%, Car 33%→25%) | Vienna (Bike 7%→13%, Public Transit 39%→46%, Car 54%→41%) | Madrid (Bike 2%→6%, Public Transit 42%→47%, Car 56%→47%).",
      prompt:
        "TASK 1 (20 mins, ≥150 words): Summarise the key trends and comparisons in urban commuting modes across the three cities between 2015 and 2025, including a clear overview.\n\nTASK 2 (40 mins, ≥250 words): Some educators argue that universities should focus primarily on practical career skills demanded by employers, while others believe higher education should emphasise critical thinking and broad academic inquiry. Discuss both views and give your own opinion.",
    },
  },
  {
    id: "mock-c-s",
    topicId: "exam",
    topic: "Mock C — Cambridge-Style Academic",
    title: "Mock C — Speaking Full 3 Parts (14 mins)",
    kind: "mock-s",
    minutes: 14,
    speak: {
      part: 2,
      cue: "Part 1: Hometown, daily routine, reading habits. | Part 2 (2 mins): Describe a public space (park, library, or square) in your city that you think is well designed. | Part 3: How does urban architecture influence community trust? Should cities prioritise green spaces over affordable housing density?",
      bullets: [
        "where this public space is located",
        "what facilities or design features it has",
        "who usually visits it and when",
        "and explain why you consider it well designed",
      ],
    },
  },
];
