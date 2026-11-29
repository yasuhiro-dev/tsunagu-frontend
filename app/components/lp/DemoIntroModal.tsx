import {
  Box,
  Typography,
  Button,
  Paper,
  CircularProgress,
  Chip,
  Container,
  Link,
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

export default function DemoIntroModal({ open, onClose, onStart }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      sx={{ display: "flex", justifyContent: "center" }}
    >
      <DialogTitle
        sx={{ textAlign: "center", fontWeight: "bold", fontSize: 30 }}
      >
        12月の個人面談で、学校全体の日程が決まるまでを体験します
      </DialogTitle>
      <Typography sx={{ textAlign: "center", color: "text.secondary", mb: 3 }}>
        担任・保護者・教頭先生の3つの立場を、順に操作します
      </Typography>
      <DialogContent>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            minWidth: 700,
          }}
        >
          {stages.map((stage, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flex: 1,
                border: 1,
                borderColor: "grey.300",
                borderRadius: 2,
                p: 2,
                gap: 1,
              }}
            >
              <Chip label={stage.step} />
              <Typography variant="h5">{stage.title}</Typography>
              <Typography
                variant="body1"
                sx={{ textAlign: "center", whiteSpace: "pre-line" }}
              >
                {stage.description}
              </Typography>
              <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                {stage.roles.map((role) => (
                  <Box key={role}>
                    <Chip
                      label={roleStyles[role].label}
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
                      sx={{ width: 64, height: 64, objectFit: "contain" }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "center", pb: 4 }}>
        <Button
          variant="contained"
          size="large"
          onClick={onStart}
          color="success"
          sx={{ fontWeight: "bold" }}
        >
          担任の先生として始める
        </Button>
      </DialogActions>
    </Dialog>
  );
}
