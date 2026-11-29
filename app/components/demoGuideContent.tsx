import { RedirectMap } from "@/utils/demoLogin";
import type { ReactNode } from "react";
import Box from "@mui/material/Box";

export type DemoPage =
  | "teacher_unavailability"
  | "teacher_meeting_slots"
  | "family_availability"
  | "admin_assignment"
  | "teacher_submitted"
  | "family_submitted"
  | "assignment_button"
  | "assignment_notification"
  | "admin_mail_send"
  | "my_schedule"
  | "assignment_before"
  | "my_schedule_before_submit"
  | "my_schedule_before_assign";

export type DemoGuideContent = {
  title: string;
  purpose?: ReactNode;
  heading?: string;
  steps?: ReactNode[];
  note?: string;
  color: string;
  backgroundColor?: string;
  chip: string;
  showIdentity: boolean;
  identityLabel?: string; // モーダル中央のカードに大きく出す役割名。未指定ならこれまで通りログイン中の名前を表示する
  buttonLabel: string;
  buttonUrl?: string;
  buttonCancel?: string;
  nextDemoRole?: keyof RedirectMap; //DEMO_ACCOUNTSではキーが決められているため、３つのキーを指定する
};
const ButtonName = ({ children }: { children: React.ReactNode }) => (
  <Box
    component="span"
    sx={{ fontWeight: "bold", color: "primary.main", mx: 0.5 }}
  >
    「{children}」
  </Box>
);
const Marker = ({ children }: { children: React.ReactNode }) => (
  <Box
    component="span"
    sx={{ background: "linear-gradient(transparent 50%, #ffee58 30%)" }}
  >
    {children}
  </Box>
);

export const demoPageContent: Record<DemoPage, DemoGuideContent> = {
  teacher_unavailability: {
    title: "STEP 1 / 6 ",
    chip: "3つの立場を順に体験",
    showIdentity: true,
    identityLabel: "担任の先生",
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    heading: "まずは「担任の先生」として操作します",

    purpose: (
      <>
        出張で面談できない日時を登録します。
        {"\n"}
        面談を自動で組むとき、<Marker>この日時は避けられます</Marker>。
      </>
    ),
    steps: [
      <>
        ① 光っている<ButtonName>× 面談できない</ButtonName>を押す
      </>,
      <>
        ② 画面の一番下にある<ButtonName>上記の内容で提出する</ButtonName>を押す
      </>,
    ],
    buttonLabel: "やってみる",
  },

  teacher_submitted: {
    title: "STEP 1 / 6 ",
    chip: "完了",
    showIdentity: false,
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    heading: "面談できない日時を登録しました",
    purpose: "次は保護者が、来校できる日時を提出します。",
    steps: [],
    buttonLabel: "次へ：保護者の画面",
    buttonCancel: "閉じる",
    buttonUrl: "/family_unavailabilities",
    nextDemoRole: "parent",
  },
  family_availability: {
    title: "STEP 2 / 6",
    chip: "保護者はスマホで入力",
    showIdentity: true,
    identityLabel: "保護者",
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "次は「保護者」として操作します",
    purpose: (
      <>
        来校できる日時を提出します。{"\n"}
        <Marker>選べない枠は、STEP 1で担任が登録した日時です。</Marker>
      </>
    ),
    steps: [
      <>
        ① <ButtonName>すべて可能</ButtonName>を押して、1日分まとめて選ぶ
      </>,
      <>
        ② 画面の一番下にある<ButtonName>上記の内容で提出する</ButtonName>を押す
      </>,
    ],
    note: "※兄弟2人分の面談を続けて組むため、同じ日の続いた時間が必要です",
    buttonLabel: "やってみる",
  },

  family_submitted: {
    title: "STEP 2 / 6",
    chip: "完了",
    showIdentity: false,
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "来校できる日時の提出が完了しました",
    purpose: (
      <>
        担任の都合と保護者の希望がそろいました。{"\n"}
        次は教頭先生が、
        <Marker>学校全体の日程を自動で組みます</Marker>。
      </>
    ),

    steps: [],
    buttonLabel: "次へ：教頭先生の画面",
    buttonCancel: "閉じる",
    buttonUrl: "/admin?tab=1",
    nextDemoRole: "admin",
  },

  admin_assignment: {
    title: "STEP 3 / 6",
    chip: "提出から自動で決定",
    showIdentity: true,
    identityLabel: "教頭先生",
    color: "success.main",
    backgroundColor: "#e6f2e9",
    heading: "次は「教頭先生」として操作します",
    purpose: (
      <>
        手作業で6時間以上かかる全校の調整を、<Marker>約5秒で組みます</Marker>。
      </>
    ),
    steps: [
      <>
        ① 画面の右にある<ButtonName>▶ 割り当てを実行する</ButtonName>を押す
      </>,
      <>② 割り当て結果（割り当て済み・未割り当て）を確認する</>,
    ],
    buttonLabel: "やってみる",
  },
  assignment_button: {
    title: "STEP 3 / 6",
    chip: "完了",
    showIdentity: false,
    color: "success.main",
    heading: "自動割り当てが完了しました。",
    steps: ["条件に合う枠がなかった児童は、次の画面で手動で割り当てます。"],
    buttonLabel: "次へ：担任の先生の画面",
    buttonCancel: "閉じる",
    buttonUrl: "/meeting_slots",
    nextDemoRole: "teacher",
  },
  teacher_meeting_slots: {
    title: "STEP 4 / 6",
    chip: "入らなかった児童を調整",
    showIdentity: true,
    identityLabel: "担任の先生",
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    heading: "再び「担任の先生」として操作します",
    purpose: (
      <>
        STEP 3で<Marker>自動で入らなかった児童</Marker>
        を、担任が手で割り当てます。
      </>
    ),
    steps: [
      <>① 光っている枠のどれかを押して、選択中の児童を割り当てる</>,
      <>
        ② 終わったら、画面右上の
        <ButtonName>次へ：保護者へメール送信</ButtonName>を押す
      </>,
    ],

    buttonLabel: "面談の調整をはじめる",
  },

  assignment_before: {
    title: "面談表",
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    chip: "担任の先生の画面です",
    showIdentity: true,
    heading: "この画面はSTEP 4で使います",
    purpose: "まだ自動割り当てが実行されていないため、面談表は空の状態です。",
    steps: ["デモはSTEP 1から順番に進めると、流れがわかりやすくなります。"],
    buttonLabel: "STEP 1から始める",
    buttonUrl: "/teacher_unavailabilities",
    nextDemoRole: "teacher",
    buttonCancel: "この画面を見てみる",
  },

  admin_mail_send: {
    title: "STEP 5 / 6",
    chip: "全クラスまとめて送信",
    showIdentity: true,
    identityLabel: "教頭先生",
    color: "success.main",
    backgroundColor: "#e6f2e9",
    heading: "再び「教頭先生」として操作します",
    purpose: (
      <>
        担任の調整が終わり、全クラスの面談日程が決まりました。{"\n"}
        <Marker>全家庭にまとめて</Marker>、決まった日時を知らせます。
      </>
    ),
    steps: [
      <>
        ① 画面右の<ButtonName>▶ 保護者に送信する</ButtonName>
        を押して、面談日時を知らせる
      </>,
    ],
    note: "※デモでは送られません。中身は「届くメールの例を見る」で確認",
    buttonLabel: "やってみる",
  },
  assignment_notification: {
    title: "STEP 5 / 6",
    chip: "完了",
    color: "success.main",
    showIdentity: false,
    backgroundColor: "#e6f2e9",
    heading: "全家庭に面談日時を送信しました",
    purpose: (
      <>
        次は<Marker>STEP 2の保護者</Marker>が、決まった面談日時を確認します。
      </>
    ),
    buttonLabel: "次へ：保護者の画面",
    buttonCancel: "閉じる",
    buttonUrl: "/my_schedule",
    nextDemoRole: "parent",
  },
  my_schedule: {
    title: "STEP 6 / 6",
    chip: "届いた面談日時を確認",
    backgroundColor: "#f8e8e9",
    showIdentity: true,
    identityLabel: "保護者",
    color: "#d18a94",
    heading: "最後に「保護者」として確認します",
    purpose: (
      <>
        STEP 2で提出した希望の中から、面談日時が決まりました。
        {"\n"}
        先生と保護者は<Marker>入力するだけ</Marker>
        で、学校全体の調整が終わりました。
      </>
    ),
    steps: [
      <>① 2人のお子さんの面談が、同じ日の続く時間になっているか確認する</>,
    ],
    note: "※これでデモは終わりです。お試しいただきありがとうございました。",
    buttonLabel: "確認する",
  },
  // 保護者がまだ日時を提出していない
  my_schedule_before_submit: {
    title: "面談日時の決定前",
    chip: "保護者の画面です",
    backgroundColor: "#f8e8e9",
    showIdentity: true,
    color: "#d18a94",
    heading: "まだ面談日時が決まっていません",
    purpose:
      "学校が面談日時を決めると、この画面に表示されます。\nまだ来校できる日時を提出していません。",
    steps: [
      <>①来校できる日時を提出すると、その中から面談日時が決まります。</>,
      <>②締切日までに提出しなかった場合は、学校が日時を決めます。</>,
    ],
    buttonLabel: "来校できる日時を提出する",
    buttonUrl: "/family_unavailabilities",
    nextDemoRole: "parent",
    buttonCancel: "このまま見る",
  },

  // 提出は済んでいて、割り当てがまだ
  my_schedule_before_assign: {
    title: "面談日時の決定前",
    chip: "保護者の画面です",
    showIdentity: true,
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "まだ面談日時が決まっていません",
    purpose:
      "日時の提出は完了しています。学校（教頭先生）が日程を決めると、\nここに表示されます。",
    steps: [],
    buttonLabel: "教頭先生の画面で日程を決める",
    buttonUrl: "/admin?tab=1",
    nextDemoRole: "admin",
    buttonCancel: "このまま見る",
  },
};

export const freeGuideContent: Partial<Record<DemoPage, DemoGuideContent>> = {
  teacher_unavailability: {
    title: "面談できない日時の登録",
    chip: "担任の先生の画面です",
    showIdentity: true,
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    heading: "出張などで、面談できない日時を登録する画面です",
    steps: [
      <>
        ① 面談できない時間の<ButtonName>× 面談できない</ButtonName>
        を押す
      </>,
      <>
        ② 選び終わったら、画面の下にある
        <ButtonName>上記の内容で提出する</ButtonName>を押す
      </>,
    ],
    note: "※枠が足りないと提出できません。提出後も変更できます。",
    buttonLabel: "使ってみる",
  },

  family_availability: {
    title: "来校できる日時の提出",
    chip: "保護者の画面です",
    showIdentity: true,
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "来校できる日時を選ぶ画面です",
    steps: [
      <>
        ① 来校できる時間の<ButtonName>○ 来校できる</ButtonName>を押す
      </>,
      <>
        ② 選び終わったら、画面の下にある
        <ButtonName>上記の内容で提出する</ButtonName>を押す
      </>,
    ],
    note: "※6枠以上選んでおくと、面談日時が決まりやすくなります。",
    buttonLabel: "使ってみる",
  },

  admin_assignment: {
    title: "面談の一括割り当て",
    chip: "教頭先生の画面です",
    showIdentity: true,
    color: "success.main",
    backgroundColor: "#e6f2e9",
    heading: "クラスをまたいで、面談日程をまとめて決めます",
    steps: [
      <>
        ① 画面の右にある<ButtonName>▶ 割り当てを実行する</ButtonName>を押す
      </>,
      <>② 「兄弟の連続面談」と「全体割り当て率」で結果を確認する</>,
      <>③ 自動で入らなかった児童は、学級名つきで一覧に表示されます</>,
    ],
    note: "※自動で入らなかった児童は、担任の先生が面談表で手動で割り当てます。",
    buttonLabel: "使ってみる",
  },

  teacher_meeting_slots: {
    title: "面談表",
    chip: "担任の先生の画面です",
    showIdentity: true,
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    heading: "決まった面談日程を確認・調整する画面です",
    purpose: "自動で割り当てられなかった児童は、ここで手動で割り当てます。",
    steps: [
      <>① 未割り当ての児童 → 空いている枠の順に押す</>,
      <>② 移動するときは、割り当て済みの児童 → 移動先の順に押す</>,
    ],
    note: "※兄弟の連続面談を動かそうとすると、確認のメッセージが出ます。",
    buttonLabel: "使ってみる",
  },

  assignment_before: {
    title: "面談表",
    chip: "担任の先生の画面です",
    showIdentity: true,
    color: "primary.main",
    backgroundColor: "#e3ecf7",
    heading: "まだ面談日程が決まっていません",
    purpose:
      "教頭先生が自動割り当てを実行すると、ここに面談表が表示されます。\n割り当て後は、この画面で日程の確認や手動での調整ができます。",
    steps: [],
    buttonLabel: "閉じる",
  },

  admin_mail_send: {
    title: "保護者への通知",
    chip: "教頭先生の画面です",
    showIdentity: true,
    color: "success.main",
    backgroundColor: "#e6f2e9",
    heading: "全クラスの面談日時を、保護者へまとめて知らせる画面です",
    steps: [
      <>
        ① 画面右の<ButtonName>▶ 保護者に送信する</ButtonName>
        で、全クラスの保護者へ通知する
      </>,
    ],
    note: "※デモでは送られません。中身は「届くメールの例を見る」で確認",
    buttonLabel: "使ってみる",
  },

  my_schedule: {
    title: "面談日時の確認",
    chip: "保護者の画面です",
    showIdentity: true,
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "決まった面談日時を確認する画面です",
    steps: [
      <>① 面談の日時を確認する（兄弟の面談は、同じ日の続く時間に入ります）</>,
    ],
    note: "※「カレンダーに追加」で、自分のカレンダーにも登録できます",
    buttonLabel: "確認する",
  },

  // 保護者がまだ日時を提出していない
  my_schedule_before_submit: {
    title: "面談日時の決定前",
    chip: "保護者の画面です",
    showIdentity: true,
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "まだ面談日時が決まっていません",
    purpose:
      "学校が面談日時を決めると、この画面に表示されます。\nまだ来校できる日時を提出していません。",
    steps: [
      <>① 来校できる日時を提出すると、その中から面談日時が決まります。</>,
      <>② 締切日までに提出しなかった場合は、学校が日時を決めます。</>,
    ],
    buttonLabel: "来校できる日時を提出する",
    buttonUrl: "/family_unavailabilities",
    nextDemoRole: "parent",
    buttonCancel: "このまま見る",
  },

  // 提出は済んでいて、割り当てがまだ
  my_schedule_before_assign: {
    title: "面談日時の決定前",
    chip: "保護者の画面です",
    showIdentity: true,
    color: "#d18a94",
    backgroundColor: "#f8e8e9",
    heading: "まだ面談日時が決まっていません",
    purpose:
      "日時の提出は完了しています。\n学校（教頭先生）が日程を決めると、ここに表示されます。",
    steps: [],
    buttonLabel: "閉じる",
  },
};
