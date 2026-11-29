import { Fragment } from "react";
import {
  Box,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import FlowArrowIconSx from "@/app/components/lp/FlowArrowIconSx";

type Props = {
  open: boolean;
  onClose: () => void;
  onStart: () => void;
  loading?: boolean;
};

const roleStyles = {
  teacher: {
    label: "担任",
    color: "primary.main",
    bg: "#e3ecf7",
    image: "/images/demo-login-dialog/teacher.webp",
  },
  parent: {
    label: "保護者",
    color: "#d18a94",
    bg: "#f8e8e9",
    image: "/images/demo-login-dialog/parent.webp",
  },
  admin: {
    label: "教頭先生",
    color: "success.main",
    bg: "#e6f2e9",
    image: "/images/demo-login-dialog/admin.webp",
  },
} as const;

const stages = [
  {
    step: "STEP 1–2",
    title: "集める",
    description: "先生の都合と\n保護者の希望",
    roles: ["teacher", "parent"],
  },
  {
    step: "STEP 3–4",
    title: "組む",
    description: "集めた情報をもとに\n全校の日程を組む",
    roles: ["admin", "teacher"],
  },
  {
    step: "STEP 5–6",
    title: "届ける",
    description: "決まった日程を\n保護者に届ける",
    roles: ["admin", "parent"],
  },
] as const;

export default function DemoIntroModal({
  open,
  onClose,
  onStart,
  loading = false,
}: Props) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          textAlign: "center",
          fontWeight: "bold",
          // スマホで1行に収まらないため、画面幅に合わせて小さくする
          fontSize: { xs: 18, sm: 24, md: 28 },
          pb: 0.5,
        }}
      >
        12月の個人面談で、
        {/* 「学校全体の…」の途中で折り返さないよう、まとまりごとに改行させる */}
        <Box component="span" sx={{ display: "inline-block" }}>
          学校全体の日程が決まるまでを体験します
        </Box>
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Typography
          sx={{
            textAlign: "center",
            color: "text.secondary",
            fontSize: { xs: 13, sm: 16 },
            mb: 3,
          }}
        >
          担任・保護者・教頭先生の3つの立場を、順に操作します
        </Typography>
        <Box
          sx={{
            display: "flex",
            // スマホは横に3つ並ばないため縦に並べる（矢印は FlowArrowIconSx 側で下向きになる）
            flexDirection: { xs: "column", md: "row" },
            alignItems: "stretch",
            gap: 1,
          }}
        >
          {stages.map((stage, index) => (
            <Fragment key={stage.step}>
              {index > 0 && <FlowArrowIconSx />}
              <Box
                sx={{
                  display: "flex",
                  // スマホは3枚が1画面に収まるよう、文章と人物を横に並べて高さを抑える
                  flexDirection: { xs: "row", md: "column" },
                  alignItems: "center",
                  justifyContent: { xs: "space-between", md: "flex-start" },
                  flex: 1,
                  border: 1,
                  borderColor: "grey.300",
                  borderRadius: 2,
                  p: { xs: 1.5, md: 2 },
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: { xs: "flex-start", md: "center" },
                    gap: { xs: 0.5, md: 1 },
                  }}
                >
                  <Chip label={stage.step} size="small" />
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: "bold", fontSize: { xs: 18, md: 24 } }}
                  >
                    {stage.title}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      textAlign: { xs: "left", md: "center" },
                      whiteSpace: "pre-line",
                      fontSize: { xs: 13, md: 16 },
                    }}
                  >
                    {stage.description}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: { xs: 1, md: 2 }, mt: { xs: 0, md: 1 } }}>
                  {stage.roles.map((role) => (
                    <Box
                      key={role}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 0.5,
                      }}
                    >
                      <Chip
                        label={roleStyles[role].label}
                        size="small"
                        sx={{
                          color: roleStyles[role].color,
                          bgcolor: roleStyles[role].bg,
                          fontWeight: "bold",
                        }}
                      />
                      <Box
                        component="img"
                        src={roleStyles[role].image}
                        alt={roleStyles[role].label}
                        sx={{
                          width: { xs: 40, md: 64 },
                          height: { xs: 40, md: 64 },
                          objectFit: "contain",
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            </Fragment>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "center", pb: 3, px: 2 }}>
        <Button
          variant="contained"
          size="large"
          onClick={onStart}
          color="success"
          loading={loading}
          loadingPosition="start"
          sx={{ fontWeight: "bold", width: { xs: "100%", sm: "auto" } }}
        >
          {loading ? "準備しています…" : "担任の先生として始める"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
