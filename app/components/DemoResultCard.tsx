"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { DemoSummary, loadDemoSummary } from "@/utils/demoSummary";
import { endTour } from "@/utils/startTour";
import { highlightSx } from "@/app/highlight";

// ガイド付きデモの最後に出す「この体験で何が決まったか」のまとめ。
// 導入モーダルの「集める → 組む → 届ける」と同じ並びで、各段階の結果を振り返る。
export default function DemoResultCard() {
  const [summary, setSummary] = useState<DemoSummary | null>(null);

  useEffect(() => {
    // sessionStorage はブラウザでしか読めないため、マウント後に読む
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSummary(loadDemoSummary());
  }, []);

  const total = summary?.totalChildren;
  const auto = summary?.autoAssigned;
  const final = summary?.finalAssigned;
  const manual =
    final !== undefined && auto !== undefined ? final - auto : undefined;
  const seconds =
    summary?.autoSeconds !== undefined
      ? Math.max(1, Math.round(summary.autoSeconds))
      : undefined;
  const scope =
    summary?.classCount && summary?.familyCount
      ? `全${summary.classCount}クラス・${summary.familyCount}家庭`
      : "学校全体";

  // 数字が取れなかったとき（途中から入った・保存できなかった）は文章だけで振り返る
  const stages = [
    {
      title: "集める",
      color: "primary.main",
      text: "担任が出張の日時を、保護者が来校できる日時を入力しました。",
    },
    {
      title: "組む",
      color: "success.main",
      text:
        total !== undefined && auto !== undefined
          ? `教頭先生のボタン1回で、${total}人中${auto}人の面談を${seconds !== undefined ? `約5秒で` : ""}自動で組みました。${manual !== undefined && manual > 0 ? `条件に合う枠がなかった${manual}人は、担任が面談表で配置しました。` : ""}`
          : "教頭先生のボタン1回で全校の面談を自動で組み、入らなかった児童は担任が面談表で配置しました。",
    },
    {
      title: "届ける",
      color: "#d18a94",
      text: `${scope}に、決まった日時をまとめて送りました。保護者は今見ている画面で確認できます。`,
    },
  ];

  const stats = [
    final !== undefined &&
      total !== undefined && {
        label: "面談日時が決まった児童",
        value: `${final} / ${total}人`,
      },
    summary?.siblingsTotal !== undefined &&
      summary.siblingsTotal > 0 && {
        label: "兄弟が同じ日に続けて面談",
        value: `${summary.siblingsSuccess ?? 0} / ${summary.siblingsTotal}家庭`,
      },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Card
      id="tour-parent-my-schedule-finish"
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: 3,
        boxShadow: 3,
        backgroundColor: "#e8f5ee",
        mt: 4,
        mb: 4,
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Box>
        <Chip
          icon={<CheckCircleIcon />}
          label="STEP 6 / 6　デモ完了"
          color="success"
          size="small"
          sx={{ fontWeight: "bold", mb: 1 }}
        />
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          学校全体の面談日程が決まりました
        </Typography>
        <Typography variant="body2" color="text.secondary">
          先生と保護者は入力しただけで、日程を組む作業はTsunaguが行いました。
        </Typography>
      </Box>

      {/* この体験の流れと、それぞれの結果 */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {stages.map((stage) => (
          <Box
            key={stage.title}
            sx={{
              display: "flex",
              // スマホは横幅が狭く文章が細長くなるため、ラベルを上に置く
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 0.5, sm: 1.5 },
              alignItems: "flex-start",
              bgcolor: "common.white",
              borderRadius: 2,
              p: 1.5,
            }}
          >
            <Chip
              label={stage.title}
              size="small"
              sx={{
                bgcolor: stage.color,
                color: "common.white",
                fontWeight: "bold",
                flexShrink: 0,
              }}
            />
            <Typography variant="body2">{stage.text}</Typography>
          </Box>
        ))}
      </Box>

      {stats.length > 0 && (
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {stats.map((s) => (
            <Box
              key={s.label}
              sx={{
                flex: "1 1 180px",
                bgcolor: "common.white",
                borderRadius: 2,
                p: 1.5,
                textAlign: "center",
              }}
            >
              <Typography variant="caption" color="text.secondary">
                {s.label}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: "bold",
                  color: "success.dark",
                  whiteSpace: "nowrap",
                }}
              >
                {s.value}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* 利用前と利用後の比較（LPのファーストビューと同じ根拠） */}
      {/* 幅が狭いと矢印の位置で折り返してしまうため、左右2列＋中央の矢印で固定する */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: 1,
          bgcolor: "common.white",
          borderRadius: 2,
          p: 1.5,
          textAlign: "center",
        }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            これまで
          </Typography>
          <Typography variant="body2" color="text.secondary">
            手作業で6時間以上
          </Typography>
        </Box>
        <ArrowForwardIcon fontSize="small" color="action" />
        <Box>
          <Typography variant="caption" color="success.dark">
            Tsunagu
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
            入力とボタン操作だけ
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          onClick={() => endTour()}
          sx={{ p: 2, fontWeight: "bold", fontSize: 14 }}
          variant="outlined"
          component={Link}
          href="/"
        >
          トップページへ戻る
        </Button>
        <Button
          onClick={() => endTour()}
          variant="contained"
          color="success"
          sx={[{ p: 2, fontWeight: "bold", fontSize: 14 }, highlightSx]}
          component={Link}
          href="/#output"
          endIcon={<ArrowForwardIcon />}
        >
          出力例（PDF・メール）を見る
        </Button>
      </Box>
    </Card>
  );
}
