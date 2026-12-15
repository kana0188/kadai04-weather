/**
 * 利用シーンの定義
 *
 * 各シーンは「どの評価軸をどのくらい重視するか（weights）」を持っています。
 * これが Scene. の推薦ロジックの中心です。口コミ評価の高さではなく、
 * 「そのシーンにとって大切な観点」で店舗を評価します。
 *
 * weights は合計が 1.0（＝100%）になるように設定しています。
 */
import type { AxisWeights, SceneId } from "@/types/search";

export interface SceneDefinition {
  id: SceneId;
  label: string;
  /** カードに表示する短い説明 */
  description: string;
  /** 英字の小見出し（デザイン用） */
  english: string;
  weights: AxisWeights;
  /** 「今回の選定基準」として表示する文 */
  criteria: string;
  /** 推薦理由の文中で使うフレーズ（「〜今回のシーンでは、候補に入れたい一軒です。」） */
  phrase: string;
  /** そのシーンで特に確認したい事項（注意点の生成に使う） */
  checkpoints: string[];
}

export const SCENES: SceneDefinition[] = [
  {
    id: "business",
    phrase: "落ち着いて会話できる場所を探している",
    label: "ビジネス会食",
    english: "Business Dinner",
    description: "取引先との大切な席に、信頼できる一軒を。",
    weights: { conversation: 0.3, atmosphere: 0.25, service: 0.2, food: 0.15, access: 0.1 },
    criteria: "落ち着いて会話ができること、接客が行き届いていること、相手に失礼のない空間であることを重視しました。",
    checkpoints: ["個室の防音性や席の配置は、予約時にご確認いただくと安心です。"],
  },
  {
    id: "gratitude",
    phrase: "感謝の気持ちを伝えたい",
    label: "感謝を伝える食事",
    english: "With Gratitude",
    description: "お世話になった方へ、気持ちが伝わる時間を。",
    weights: { service: 0.25, food: 0.25, atmosphere: 0.2, conversation: 0.15, special: 0.15 },
    criteria: "料理と接客の質、そして気持ちを伝えやすい落ち着いた空間を重視しました。",
    checkpoints: ["お祝いや贈り物の持ち込みを考えている場合は、事前に店舗へご相談ください。"],
  },
  {
    id: "first-meeting",
    phrase: "初対面の方と自然に会話を楽しみたい",
    label: "初対面の人との食事",
    english: "First Meeting",
    description: "緊張をほどき、自然に会話が弾むお店を。",
    weights: { conversation: 0.3, atmosphere: 0.2, access: 0.2, ease: 0.15, food: 0.15 },
    criteria: "会話のしやすさと、待ち合わせしやすいアクセス、肩ひじ張らない雰囲気を重視しました。",
    checkpoints: ["相手の苦手な食材が分からない場合は、選択肢の多いお店が安心です。"],
  },
  {
    id: "date",
    phrase: "ふたりの時間を特別なものにしたい",
    label: "デート",
    english: "Date Night",
    description: "ふたりの時間を、少し特別なものに。",
    weights: { atmosphere: 0.35, food: 0.25, special: 0.2, conversation: 0.15, access: 0.05 },
    criteria: "空間の雰囲気と料理、ふたりで過ごす時間の特別感を重視しました。",
    checkpoints: ["カウンター席か向かい合わせの席かで印象が変わります。予約時に席の希望を伝えましょう。"],
  },
  {
    id: "friends",
    phrase: "友人と気兼ねなく過ごしたい",
    label: "友人との食事",
    english: "With Friends",
    description: "気兼ねなく、心ゆくまで語らえる場所を。",
    weights: { food: 0.25, ease: 0.25, value: 0.2, comfort: 0.2, access: 0.1 },
    criteria: "気軽さと料理の満足度、予算とのバランス、長居しやすい居心地を重視しました。",
    checkpoints: ["人数が多い場合は、席の時間制限の有無をご確認ください。"],
  },
  {
    id: "girls",
    phrase: "おしゃべりと料理をゆっくり楽しみたい",
    label: "女子会",
    english: "Girls' Gathering",
    description: "おしゃべりも料理も、たっぷり楽しめるお店を。",
    weights: { atmosphere: 0.3, food: 0.25, comfort: 0.2, conversation: 0.15, value: 0.1 },
    criteria: "空間のおしゃれさと料理、会話を楽しみながらゆっくり過ごせることを重視しました。",
    checkpoints: ["コースの内容や時間制限は、予約時に確認しておくと安心です。"],
  },
  {
    id: "anniversary",
    phrase: "大切な節目をお祝いしたい",
    label: "記念日・お祝い",
    english: "Celebration",
    description: "大切な節目を、記憶に残るひとときに。",
    weights: { special: 0.3, food: 0.25, atmosphere: 0.25, service: 0.2 },
    criteria: "非日常感と料理の質、お祝いの気持ちに応えてくれる接客を重視しました。",
    checkpoints: ["ケーキやメッセージプレートなどの対応可否は、事前に店舗へご確認ください。"],
  },
  {
    id: "family",
    phrase: "家族みんなで寛ぎたい",
    label: "家族との食事",
    english: "Family Time",
    description: "世代を問わず、みんなが寛げるお店を。",
    weights: { comfort: 0.3, food: 0.25, ease: 0.2, value: 0.15, access: 0.1 },
    criteria: "幅広い世代が寛げる居心地と、気取らず楽しめる料理を重視しました。",
    checkpoints: ["お子さま連れや段差の有無など、ご家族の状況に合わせて事前に確認しましょう。"],
  },
  {
    id: "solo",
    phrase: "ひとりの時間を心地よく過ごしたい",
    label: "一人時間",
    english: "Time for Yourself",
    description: "ひとりの時間を、心地よく味わうために。",
    weights: { ease: 0.35, comfort: 0.25, food: 0.2, value: 0.15, access: 0.05 },
    criteria: "一人でも入りやすいこと、居心地の良さ、料理と予算のバランスを重視しました。",
    checkpoints: ["混雑する時間帯はカウンターが埋まりやすいため、少し時間をずらすのもおすすめです。"],
  },
  {
    id: "travel",
    phrase: "出張先でその土地の味を楽しみたい",
    label: "出張先での食事",
    english: "On the Road",
    description: "その土地ならではの味を、無理なく楽しむ。",
    weights: { food: 0.35, ease: 0.2, access: 0.2, atmosphere: 0.15, value: 0.1 },
    criteria: "その土地ならではの料理と、移動の負担が少ないアクセス、一人でも入りやすいことを重視しました。",
    checkpoints: ["宿泊先からの移動時間と、ラストオーダーの時刻をご確認ください。"],
  },
  {
    id: "meeting",
    phrase: "落ち着いて打ち合わせをしたい",
    label: "仕事の打ち合わせ",
    english: "Work Meeting",
    description: "資料を広げても落ち着いて話せる空間を。",
    weights: { conversation: 0.35, comfort: 0.25, access: 0.2, value: 0.1, ease: 0.1 },
    criteria: "会話のしやすさ、長時間でも落ち着ける居心地、アクセスの良さを重視しました。",
    checkpoints: ["電源やWi-Fiの有無、長時間の利用が可能かは店舗へご確認ください。"],
  },
  {
    id: "other",
    phrase: "ご希望の時間を過ごしたい",
    label: "その他",
    english: "Something Else",
    description: "ご希望の条件から、ふさわしいお店を。",
    weights: { food: 0.25, atmosphere: 0.2, conversation: 0.15, service: 0.15, comfort: 0.15, access: 0.1 },
    criteria: "料理・空間・接客のバランスを見ながら、ご希望の条件を重視しました。",
    checkpoints: [],
  },
];

export function getScene(id: string): SceneDefinition | undefined {
  return SCENES.find((s) => s.id === id);
}
