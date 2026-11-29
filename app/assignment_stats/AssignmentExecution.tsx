"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { Gauge, gaugeClasses } from "@mui/x-charts/Gauge";
import { BarChart } from "@mui/x-charts/BarChart";
import Button from "@mui/material/Button";
import AlertSnackbar from "@/app/components/AlertSnackbar";
import useMediaQuery from "@mui/material/useMediaQuery";
import "dayjs/locale/ja";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { saveDemoSummary } from "@/utils/demoSummary";
import DonutLargeIcon from "@mui/icons-material/DonutLarge";
import BarChartIcon from "@mui/icons-material/BarChart";
import PersonSearchIcon from "@mui/icons-material/PersonSearch";
import FlowStepper from "@/app/components/FlowStepper";
import FamilyRestroomIcon from "@mui/icons-material/FamilyRestroom";
import GuideHelp from "@/app/components/GuideHelp";
import CircularProgress from "@mui/material/CircularProgress";
import NextStepButton from "@/app/components/NextStepButton";
import { useDemoMode } from "@/utils/useDemoMode";
import { highlightSx } from "@/app/highlight";

type Props = {
  scheduleId: number | null;
  classLength?: number;
  parentLength?: number;
};
type UnassignedChild = {
  id: number;
  name: string;
  name_kana: string;
  class_rooms: {
    id: number;
    classname: string;
  }[];
};
type SiblingAssignment = {
  total: number;
  success: number;
};

const EmptyResult = () => (
  <Typography color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
    割り当て実行後に表示されます。
  </Typography>
);

export default function AssignmentExecution({
  scheduleId,
  classLength,
  parentLength,
}: Props) {
  const router = useRouter();
  const isMobile = useMediaQuery("(max-width:600px)");
  const [classRates, setClassRates] = useState([]);
  const [assignCount, setAssignCount] = useState<number>(0);
  const [unAssignCount, setUnAssignCount] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [allRates, setAllRates] = useState<number>(0);
  const [siblingAssignment, setSiblingAssignment] =
    useState<SiblingAssignment | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertDuration, setAlertDuration] = useState(4000);
  const [unassignedChildren, setUnassignedChildren] = useState<
    UnassignedChild[]
  >([]);
  const [alertSeverity, setAlertSeverity] = useState<"success" | "error">(
    "success",
  );

  //nextButtonをゲストログイン時に非表示にする
  const demoMode = useDemoMode();

  //棒グラフの見た目
  const chartSetting = {
    height: 300,
    // スマホは固定幅だとカードからはみ出すため、幅を指定せずカードに合わせる
    width: isMobile ? undefined : 300,
    margin: { left: 0 },
  };
  //円グラフの見た目
  const settings = {
    width: isMobile ? 200 : 250,
    height: isMobile ? 200 : 300,
    value: allRates,
    // valueはオブジェクトで受け取るため分割代入(少数を切り捨て)
    text: ({ value }: { value: null | number }) =>
      `${value !== null ? Math.floor(value) : 0}%`,
  };

  // 統計情報を取得する処理を、1箇所にまとめる
  const fetchAssignmentStats = async () => {
    // 割り当て結果を反映した後、最新の統計情報を改めて取得する
    const statsRes = await fetchWithAuth(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/assignment_stats`,
    );
    const stateData = await statsRes.json();
    setClassRates(stateData.class_rates);
    setAllRates(stateData.all_rates);
    setAssignCount(stateData.assign_count);
    setUnAssignCount(stateData.unassign_count);
    setTotalCount(stateData.total_count);
    setUnassignedChildren(stateData.unassigned_children);
    setSiblingAssignment(stateData.siblings_stats);
    return stateData;
  };
  // 割り当てボタンを押した時、schedulesにAPIを送る
  const handleClick = async () => {
    setIsAssigning(true);
    const startedAt = performance.now();
    const res = await fetchWithAuth(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/schedules/${scheduleId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
    const data = await res.json();
    const autoSeconds = (performance.now() - startedAt) / 1000;
    const stats = await fetchAssignmentStats();
    setIsAssigning(false);
    // デモの最後（STEP 6）で「自動で何人決まったか」を見せるために残す
    if (res.ok && demoMode === "guided") {
      saveDemoSummary({
        totalChildren: stats.total_count,
        autoAssigned: stats.assign_count,
        autoSeconds,
      });
    }

    if (res.ok === true && data.unassigned_children.length === 0) {
      setAlertDuration(4000);
      setAlertOpen(true);
      setAlertSeverity("success");
      setAlertMessage("全員の割り当てが成功しました");
    } else if (res.ok === true && data.unassigned_children.length > 0) {
      setAlertDuration(5000);
      setUnassignedChildren(data.unassigned_children);
      setAlertOpen(true);
      setAlertSeverity("success");
      setAlertMessage(
        `割り当てが完了しました。条件に合う枠がなかった${data.unassigned_children.length}人は、担任が面談表で割り当てます`,
      );
    } else {
      setAlertMessage(data.error);
      setAlertDuration(5000);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAssignmentStats();
  }, [router]);
  const hasResult = assignCount > 0;

  return (
    <Paper
      sx={{
        display: "flex",
        flexDirection: "column",
        p: 2,
        maxWidth: "100%",
        backgroundColor: "#ecf1f4ff",
        width: "100%",
      }}
    >
      <AlertSnackbar
        autoHideDuration={alertDuration}
        open={alertOpen}
        severity={alertSeverity}
        message={alertMessage}
        onClose={() => setAlertOpen(false)}
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Paper sx={{ p: 2 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, p: 2 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "column", md: "row" },
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Typography variant="h6">面談の一括割り当て</Typography>
                <GuideHelp
                  page="admin_assignment"
                  classLength={classLength}
                  parentLength={parentLength}
                />
              </Box>
              {hasResult && demoMode === "guided" && (
                <Box id="tour-admin-assignment-execution-next-button">
                  <NextStepButton
                    page={"assignment_button"}
                    hasResult={hasResult}
                  />
                </Box>
              )}
            </Box>

            <Typography>
              保護者の来校できる日時・兄弟関係・支援学級などの条件を考慮して、担任の先生の空き枠に面談を自動で割り当てます。
            </Typography>
          </Box>

          {/* 割り当ての手順 */}
          <Box
            sx={{
              flex: 2,
              minWidth: 0,
              backgroundColor: "#ecf1f4ff",
              p: 2,
              borderRadius: 3,
            }}
          >
            <FlowStepper activeStep={2} />
          </Box>
        </Paper>
        <Paper
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "column", md: "row" },
            p: 2,
          }}
        >
          {/* ボタン操作群 */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexDirection: "column",
              p: 2,
              mr: 2,
              flex: 2,
            }}
          >
            <Typography variant="h6">割り当てを実行</Typography>
            <Typography>
              来校できる日時が未提出でも割り当て対象になります。
            </Typography>
            {hasResult
              ? `再実行すると、今の割り当て（${assignCount}人分）はリセットされます。`
              : "結果を見てから、やり直すこともできます。"}
          </Box>
          <Box
            id="tour_assignment_button"
            sx={{
              display: "flex",
              minWidth: { xs: 100, md: 320 },
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
            }}
          >
            {/*割り当て完了ボタン */}
            <Button
              id="admin-assignment-execution-button"
              variant={hasResult ? "outlined" : "contained"}
              fullWidth
              color="primary"
              onClick={handleClick}
              disabled={isAssigning}
              startIcon={isAssigning ? <CircularProgress size={20} /> : null}
              sx={[
                {
                  p: 2,
                  fontWeight: "bold",
                  fontSize: { xs: 12, md: 18 },
                },
                !hasResult && demoMode === "guided" && highlightSx,
              ]}
            >
              {isAssigning
                ? "割り当て中"
                : hasResult
                  ? "もう一度割り当てる"
                  : "▶ 割り当てを実行する"}
            </Button>
            <Typography>(５秒ほどかかります)</Typography>
          </Box>
        </Paper>

        <Paper
          id="admin-assignment-execution-siblings-result"
          sx={{ borderRadius: 2, p: 4 }}
        >
          {siblingAssignment && siblingAssignment.total > 0 && (
            <>
              <Typography
                variant="h6"
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
              >
                <FamilyRestroomIcon sx={{ color: "primary.main" }} />
                兄弟の連続面談
              </Typography>
              {hasResult ? (
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <Typography>
                    兄弟がいる
                    <Box
                      component="span"
                      sx={{
                        color: "primary.main",
                        fontWeight: "bold",
                        fontSize: 20,
                      }}
                    >
                      {siblingAssignment.total}家庭
                    </Box>
                    のうち、
                    <Box
                      component="span"
                      sx={{
                        color: "primary.main",
                        fontWeight: "bold",
                        fontSize: 20,
                      }}
                    >
                      {siblingAssignment.success}家庭
                    </Box>
                    の面談を同じ日に続けて組みました。
                  </Typography>
                </Box>
              ) : (
                <EmptyResult />
              )}
            </>
          )}
        </Paper>

        <Box
          id="admin-assignment-execution-assignment-result"
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "column", md: "row" },
            gap: 2,
          }}
        >
          {/* 全体割り当て進捗状況 */}
          <Paper sx={{ p: 2, flex: 1, minWidth: 0 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              <DonutLargeIcon sx={{ color: "primary.main" }} />
              全体割り当て率
            </Typography>

            {hasResult ? (
              <>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  {" "}
                  {/* 円グラフ本体 */}
                  <Gauge
                    {...settings}
                    cornerRadius="50%"
                    sx={(theme) => ({
                      [`& .${gaugeClasses.valueText}`]: { fontSize: 40 },
                      [`& .${gaugeClasses.valueArc}`]: {
                        fill: theme.palette.success.main,
                      },
                      [`& .${gaugeClasses.referenceArc}`]: {
                        fill: theme.palette.text.disabled,
                      },
                    })}
                  />
                  {/* 3項目、円グラフの横に */}
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                      }}
                    >
                      {" "}
                      {/* 割り当て済み */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            backgroundColor: "success.main",
                          }}
                        />
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            割り当て済み
                          </Typography>
                          <Typography variant="h6">{assignCount}人</Typography>
                        </Box>
                      </Box>
                      {/* 未割り当て */}
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            backgroundColor: "text.disabled",
                          }}
                        />
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            未割り当て
                          </Typography>
                          <Typography variant="h6">
                            {unAssignCount}人
                          </Typography>
                        </Box>
                      </Box>
                      {/* 対象児童数 */}
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                          }}
                        />
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            対象児童数
                          </Typography>
                          <Typography variant="h6">{totalCount}人</Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </>
            ) : (
              <EmptyResult />
            )}
          </Paper>
          <Paper sx={{ p: 2, flex: 1, minWidth: 0 }}>
            {/* クラス別割り当て進捗状況 */}
            <Box>
              <Typography
                variant="h6"
                sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}
              >
                <BarChartIcon sx={{ color: "primary.main" }} />
                {/* スマホで「クラス別割り/当て率」と言葉の途中で改行されないよう、区切る場所を決める */}
                <Box component="span">
                  <Box component="span" sx={{ whiteSpace: "nowrap" }}>
                    クラス別
                  </Box>
                  <wbr />
                  <Box component="span" sx={{ whiteSpace: "nowrap" }}>
                    割り当て率
                  </Box>
                </Box>
              </Typography>

              {hasResult && classRates ? (
                <BarChart
                  dataset={classRates}
                  // 棒グラフの縦の読みの所
                  yAxis={[
                    {
                      scaleType: "band",
                      dataKey: "class_name",
                      width: isMobile ? 60 : 80,
                    },
                  ]}
                  series={[
                    {
                      color: "#409563",
                      dataKey: "rate",
                      valueFormatter: (value) =>
                        `${value !== null ? Math.floor(value) : 0}%`,
                    },
                  ]}
                  layout="horizontal"
                  {...chartSetting}
                />
              ) : (
                <EmptyResult />
              )}
            </Box>
          </Paper>
          {/* 未割り当て一覧 */}
          <Paper sx={{ p: 2, flex: 1, minWidth: 0 }}>
            <Box>
              <Typography
                variant="h6"
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
              >
                <PersonSearchIcon sx={{ color: "primary.main" }} />
                {/* スマホで「未割り/当ての児童」と言葉の途中で改行されないよう、区切る場所を決める */}
                <Box component="span">
                  <Box component="span" sx={{ whiteSpace: "nowrap" }}>
                    未割り当ての
                  </Box>
                  <wbr />
                  <Box component="span" sx={{ whiteSpace: "nowrap" }}>
                    児童
                  </Box>
                </Box>
              </Typography>

              {hasResult ? (
                <Box
                  sx={{
                    mt: 2,
                    p: 2,
                    backgroundColor: "grey.100",
                    borderRadius: 2,

                    maxHeight: 250,
                    overflowY: "auto",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    自動で割り当てられなかった児童です。
                    <br />
                    面談表から手動で割り当ててください。
                  </Typography>
                  {unassignedChildren.length === 0 ? (
                    <Typography variant="body1">
                      全員の割り当てが完了しています。
                    </Typography>
                  ) : (
                    unassignedChildren.map((child) => (
                      <Typography key={child.id} variant="h6">
                        {child.name}（{child.class_rooms[0]?.classname}）
                      </Typography>
                    ))
                  )}
                </Box>
              ) : (
                <EmptyResult />
              )}
            </Box>
          </Paper>
        </Box>
      </Box>
    </Paper>
  );
}
