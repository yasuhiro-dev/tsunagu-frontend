"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import AlertSnackbar from "@/app/components/AlertSnackbar";
import Alert from "@mui/material/Alert";
import FlowStepper from "@/app/components/FlowStepper";
import { fetchWithAuth } from "@/utils/fetchWithAuth";
import { recordFinalDemoSummary } from "@/utils/demoSummary";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import Pagination from "@mui/material/Pagination";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import DemoGuide from "@/app/components/DemoGuide";
import GuideHelp from "@/app/components/GuideHelp";
import NextStepButton from "@/app/components/NextStepButton";
import { useDemoMode } from "@/utils/useDemoMode";
import { endTour } from "@/utils/startTour";
import { highlightSx } from "@/app/highlight";

// 未連携教師オブジェクトの型
type UnLinkedTeacher = {
  teacher_name: string;
  class_room: string | null;
};

// 未連携ユーザーオブジェクトの型
type UnLinkedUser = {
  child_name: string;
  class_name: string;
  parent_name: string;
  teacher_name: string;
};
type Props = {
  classLength?: number;
  parentLength?: number;
};

export default function AssignmentNotification({
  classLength,
  parentLength,
}: Props) {
  const router = useRouter();
  const [notifiedCount, setNotifiedCount] = useState(0);
  const [unNotified, setUnNotified] = useState(0);
  const [allUserCount, setAllUserCount] = useState(0);
  const [unLinkedTeacher, setUnLinkedTeacher] = useState<UnLinkedTeacher[]>([]);
  const [unLinkedUser, setUnLinkedUser] = useState<UnLinkedUser[]>([]);
  const [demoUser, setDemoUser] = useState(false);
  const [mailSubject, setMailSubject] = useState("");
  const [mailBody, setMailBody] = useState<string[]>([]);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [requested, setRequested] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showSubmittedDialog, setShowSubmittedDialog] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const itemsPerPage = 6;
  const [alertSeverity, setAlertSeverity] = useState<"success" | "error">(
    "success",
  );

  //nextButtonをゲストログイン時に非表示にする
  const demoMode = useDemoMode();
  //未送信ユーザの詳細から数だけを取り出す
  const unNotifiedCount = unLinkedUser.length;
  //ページネーション（全部で何ページあるか）
  const totalPages = useMemo(() => {
    return Math.ceil(unNotifiedCount / itemsPerPage); //未送信保護者/1ページに表示される数
  }, [unNotifiedCount, itemsPerPage]);
  //ページネーション（１ページに表示するもの）
  const pagedNotifiedParent = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = currentPage * itemsPerPage;
    return unLinkedUser.slice(start, end);
  }, [unLinkedUser, itemsPerPage, currentPage]);

  // メール送信ボタンを押した時、assignment_notificationsにAPIを送る
  const handleClick = async () => {
    endTour();
    const res = await fetchWithAuth(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/assignment_notifications`,
      {
        method: "POST",
      },
    );
    const data = await res.json();
    if (data.status === "started") {
      let pollCount = 0; //何回行ったら止める処理を設定
      const timerId = setInterval(async () => {
        const latestCount = await fetchNotificationStatus(); //最新の情報をfetchNotificationStatusから呼ぶ
        pollCount = pollCount + 1; //関数を読んだら１回カウントされる

        if (latestCount === 0) {
          setAlertOpen(true);
          setAlertSeverity("success");
          setAlertMessage("メール送信が完了しました");
          if (demoMode === "guided") {
            // STEP 6 の「デモのまとめ」で使う集計を残す（失敗してもデモは止めない）
            recordFinalDemoSummary(classLength, parentLength).catch(() => {});
            setShowSubmittedDialog(true);
          }
          //ここに案内を呼ぶ形にすれば確認画面へ飛ぶことができる
        }
        if (latestCount === 0 || pollCount > 20) {
          clearInterval(timerId);
        }
      }, 3000);
      setRequested(true);
      setAlertOpen(true);
      setAlertSeverity("success");
      setAlertMessage("メール送信を開始しました");
    } else {
      setAlertOpen(true);
      setAlertSeverity("error");
      setAlertMessage("未送信ユーザーが存在しないので送信できません");
    }
  };

  //未連携教師・未送信件数の情報を取得するため、assignment_notificationsにAPIを送る
  const fetchNotificationStatus = async () => {
    const res = await fetchWithAuth(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/assignment_notifications`,
      {
        method: "GET",
      },
    );

    const data = await res.json();
    setNotifiedCount(data.notified_count ?? 0); //通知済
    setUnNotified(data.unnotified_count ?? 0); //未送信
    setUnLinkedTeacher(data.unlinked_teachers ?? []); //未連携教師
    setAllUserCount(data.all_user_count ?? 0); //全ユーザーの数
    setUnLinkedUser(data.unnotified_details ?? []); //未送信ユーザー詳細
    setDemoUser(data.demo_mode ?? false); //デモデータか判定
    setMailSubject(data.mail_subject ?? "");
    setMailBody(data.mail_body ?? []);

    return data.unnotified_count; //関数のfetchNotificationStatusが未送信件数の最新版を受け取れる
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchNotificationStatus();
  }, [router]);

  const isDone = unNotified === 0 && allUserCount > 0; //割り当て後、未通知が０
  const unAvailable = allUserCount === 0; //割り当て前
  const unLinkedTeacherCount = unLinkedTeacher.length;

  return (
    <Paper
      sx={{
        display: "flex",
        flexDirection: "column",
        // スマホは余白が何重にも重なり中身が細くなるため、余白を減らす
        p: { xs: 1, md: 2 },
        backgroundColor: "#ecf1f4ff",
      }}
    >
      <DemoGuide
        page="assignment_notification"
        classLength={classLength}
        parentLength={parentLength}
        open={showSubmittedDialog}
        onClose={() => setShowSubmittedDialog(false)}
      />
      <AlertSnackbar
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
                <Typography variant="h6">保護者への通知</Typography>
                <GuideHelp
                  page="admin_mail_send"
                  classLength={classLength}
                  parentLength={parentLength}
                />
              </Box>
              {isDone && demoMode === "guided" && (
                <Box id="tour-admin-assignment-notification-next-button">
                  <NextStepButton
                    page="assignment_notification"
                    isDone={isDone}
                  />
                </Box>
              )}
            </Box>

            <Typography variant="body2">
              決定した面談日程を、保護者へメールでお知らせします。
              <br />
              面談表を調整した後に、内容を確認してから送信してください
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
            <FlowStepper activeStep={4} />
          </Box>
        </Paper>
        <Paper
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "column", md: "row" },
            gap: 2,
            p: 2,
          }}
        >
          {/* 左：説明 */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              // スマホは「デモ環境について」の枠が1行5文字ほどに細くなるため、余白をなくす
              p: { xs: 0, md: 2 },
              flex: 2,
            }}
          >
            {unAvailable ? (
              <>
                <Typography variant="h6">保護者へのメール通知</Typography>
                <Typography>
                  面談の割り当てが終わると、決まった日程をメールで通知できます。
                </Typography>
              </>
            ) : isDone ? (
              <>
                <Typography variant="h6">
                  {demoUser
                    ? "送信の流れを体験しました"
                    : "保護者へのメール送信が完了しました"}
                </Typography>
                <Typography variant="body2">
                  {demoUser
                    ? "本番では、この時点で全保護者に面談日程のメールが届きます。"
                    : "すべての保護者に面談日程のメールを送信しました。"}
                </Typography>
              </>
            ) : (
              <>
                <Typography variant="h6">保護者へのメール通知</Typography>
                <Typography>
                  <Box
                    component="span"
                    sx={{
                      fontWeight: "bold",
                      fontSize: 24,
                      color: "primary.main",
                      mx: 0.5,
                    }}
                  >
                    {unNotified}件
                  </Box>
                  の面談のお知らせを、まだ送信していません。
                </Typography>
              </>
            )}

            <Alert severity="warning">
              <Typography sx={{ fontWeight: "bold", mb: 1 }}>
                デモ環境について
              </Typography>
              <Typography variant="body2">
                この環境では、メールは送信されません。
              </Typography>
              <Typography variant="body2">
                本番では、担任のGmailから保護者へ、お子さんごとの面談日時が届きます。
              </Typography>
              <Button
                id="tour-admin-assignment-notification-example"
                variant="outlined"
                size="small"
                sx={{ mt: 1, p: 1 }}
                onClick={() => {
                  setPreviewOpen(true);
                  endTour();
                }}
              >
                届くメールの例を見る
              </Button>
            </Alert>
          </Box>

          {/* 右：送信ボタン */}
          <Box
            id="tour_assignment_button"
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              p: 2,
              flex: 1,
              minWidth: { xs: 100, md: 300 },
            }}
          >
            <Button
              id="tour-admin-assignment-notification-button"
              variant="contained"
              fullWidth
              color="primary"
              onClick={handleClick}
              disabled={requested || isDone || unAvailable}
              sx={[
                { p: 2, fontWeight: "bold", fontSize: { xs: 12, md: 18 } },
                !isDone && !requested && demoMode === "guided" && highlightSx,
              ]}
            >
              {isDone
                ? "すべて送信済みです"
                : requested
                  ? "送信を開始しました"
                  : unAvailable
                    ? "割り当て後に送信できます"
                    : "▶ 保護者に送信する"}
            </Button>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: "center", mt: 1 }}
            >
              すでに送信した保護者には再送されません
              <br />
              5秒ほどかかります
            </Typography>
          </Box>
        </Paper>

        {/* プレビューのダイアログ（レイアウトの外に出した） */}
        <Dialog
          id="tour-admin-assignment-notification-example"
          open={previewOpen}
          onClick={() => {
            setPreviewOpen(false);
          }}
        >
          <DialogTitle>保護者に届くメールの例</DialogTitle>
          <DialogContent>
            {mailBody.length === 0 ? (
              <Typography>
                面談の割り当て後に、ここに届くメールの例が表示されます。
              </Typography>
            ) : (
              <Box>
                {mailBody.map((body, index) => (
                  <Box key={index} sx={{ p: 2 }}>
                    {mailBody.length >= 2 && (
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: "bold", mb: 1 }}
                      >
                        {index + 1}通目
                      </Typography>
                    )}
                    {/* メールの枠 */}
                    <Box
                      sx={{
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 2,
                        overflow: "hidden",
                      }}
                    >
                      {/* ① ヘッダー：グレー */}
                      <Box
                        sx={{
                          backgroundColor: "grey.100",
                          p: 2,
                          borderBottom: 1,
                          borderColor: "divider",
                        }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          差出人：担任の先生のGmail
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          宛先：保護者
                        </Typography>
                        <Typography sx={{ fontWeight: "bold", mt: 1 }}>
                          {mailSubject}
                        </Typography>
                      </Box>
                      {/* ① 本文：白、③ 余白はここだけ */}
                      <Typography
                        sx={{
                          whiteSpace: "pre-wrap",
                          fontSize: 14,
                          lineHeight: 1.8,
                          p: 2,
                        }}
                      >
                        {body}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={() => setPreviewOpen(false)}>
              閉じる
            </Button>
          </DialogActions>
        </Dialog>

        <Paper sx={{ display: "flex", flexDirection: "column", p: 4, gap: 2 }}>
          <Typography variant="h6">メール通知の状況</Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ minWidth: 150 }}
          >
            特別支援学級の面談を含むため、児童数より多くなる場合があります。
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "column", md: "row" },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                alignItems: { xs: "center", md: "flex-start" },
                justifyContent: "center",
                // スマホはカードが縦に積まれて300pxを超えるため、高さ制限はPCのみ
                maxHeight: { md: 300 },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "column", md: "row" },
                  p: 2,
                  gap: 2,
                }}
              >
                <Paper
                  sx={{
                    minWidth: 150,
                    backgroundColor: "#fbebec",
                    display: "flex",
                    flexDirection: "column", // ラベルと数字を縦に並べる
                    alignItems: "center", // 横方向の中央
                    justifyContent: "center", // 縦方向の中央
                    textAlign: "center",
                    gap: 2,
                    p: 2,
                  }}
                >
                  <Typography>未送信</Typography>
                  <Typography variant="h6">{unNotified}件</Typography>
                </Paper>
                <Paper
                  sx={{
                    minWidth: 150,
                    backgroundColor: "#e8f5ee",
                    display: "flex",
                    flexDirection: "column", // ラベルと数字を縦に並べる
                    alignItems: "center", // 横方向の中央
                    justifyContent: "center", // 縦方向の中央
                    textAlign: "center",
                    gap: 2,
                    p: 2,
                  }}
                >
                  <Typography>送信済み</Typography>
                  <Typography variant="h6">{notifiedCount}件</Typography>
                </Paper>
                <Paper
                  sx={{
                    backgroundColor: "#d6e4f0",
                    display: "flex",
                    minWidth: 150,
                    flexDirection: "column", // ラベルと数字を縦に並べる
                    alignItems: "center", // 横方向の中央
                    justifyContent: "center", // 縦方向の中央
                    textAlign: "center",
                    gap: 2,
                    p: 2,
                  }}
                >
                  <Typography>送信対象</Typography>
                  <Typography variant="h6">{allUserCount}件</Typography>
                </Paper>
              </Box>
            </Box>

            <Paper
              sx={{
                backgroundColor: "#e2dcd1ff",
                display: "flex",
                flexDirection: "column",
                p: 2,
                gap: 2,
                // スマホは幅が狭く文字が300pxに収まらず枠の外へはみ出すため、高さ制限はPCのみ
                maxHeight: { md: 300 },
                flex: 1,
              }}
            >
              {!demoUser ? (
                <>
                  <Typography>
                    Google未連携の先生 {unLinkedTeacherCount}人
                  </Typography>

                  <Typography>
                    この先生が担当する家庭にはメールが送信できません。
                    <br /> 該当の先生にGoogle連携を依頼してください
                  </Typography>
                  <Box
                    sx={{
                      maxHeight: 200,
                      overflow: "auto",
                      backgroundColor: "white",
                      p: 2,
                    }}
                  >
                    {unLinkedTeacherCount === 0 ? (
                      <Typography sx={{ color: "success.main" }}>
                        ✓
                        すべての先生がGoogle連携済みです。このまま送信できます。
                      </Typography>
                    ) : (
                      unLinkedTeacher.map((teacher, index) => (
                        <Box key={index} sx={{ display: "flex", mb: 2 }}>
                          <Typography sx={{ flex: 1 }}>
                            {teacher.class_room}
                          </Typography>
                          <Typography sx={{ flex: 1 }}>
                            {teacher.teacher_name}
                          </Typography>
                        </Box>
                      ))
                    )}
                  </Box>
                </>
              ) : (
                <>
                  <Typography sx={{ fontWeight: "bold" }}>
                    Google連携の状況
                  </Typography>
                  <Typography variant="body2">
                    本番では、各先生が自分のGoogleアカウントを連携し、担任のGmailから保護者へ送信します。
                    <br />
                    未連携の先生がいる場合は、ここに一覧で表示されます。
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ※デモ環境では、連携なしで送信を体験できます。
                  </Typography>
                </>
              )}
            </Paper>
          </Box>
        </Paper>

        <Paper sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ p: 2 }}>
            未送信のお知らせ{" "}
            <Chip
              sx={{ backgroundColor: "#fbebec" }}
              label={`${unNotified}件`}
            />
          </Typography>
          <TableContainer
            sx={{
              maxHeight: "calc(100vh - 400px)",
              overflow: "auto",
              // maxWidth: isMobile ? "265px" : "100",
            }}
          >
            {/* スマホで列が細くなり1文字ずつ改行されるため、最小幅を決めて横スクロールにする */}
            <Table sx={{ tableLayout: "fixed", minWidth: 480 }}>
              {/* ヘッダーカラム */}
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: "primary.dark",
                    "& th": { color: "white" },
                  }}
                >
                  <TableCell sx={{ width: "25%" }}>保護者名</TableCell>
                  <TableCell sx={{ width: "25%" }}>学年・組</TableCell>
                  <TableCell sx={{ width: "25%" }}>児童名</TableCell>
                  <TableCell sx={{ width: "25%" }}>担任の先生</TableCell>
                </TableRow>
              </TableHead>
              {/* ボディーカラム */}

              <TableBody>
                {allUserCount === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      まだ面談が割り当てられていません。割り当て後に通知できます。
                    </TableCell>
                  </TableRow>
                ) : unNotified === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      未送信の保護者はいません。すべて送信済みです。
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedNotifiedParent.map((user, index) => (
                    <TableRow key={index}>
                      <TableCell>{user.parent_name}</TableCell>
                      <TableCell>{user.class_name}</TableCell>
                      <TableCell>{user.child_name}</TableCell>
                      <TableCell>{user.teacher_name}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <Pagination
            count={totalPages} // 全部で何ページあるか
            page={currentPage} // 今何ページ目か
            onChange={(e, page) => setCurrentPage(page)} // ページを切り替えたとき
          />
        </Paper>
      </Box>
    </Paper>
  );
}
