import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuLockKeyhole } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/common/components/ui/AlertDialog";
import { useAuthStore } from "@/common/stores/auth.store";
import { SessionStatus } from "@/common/interfaces/session.d";

const COUNTDOWN_SECONDS = 10;

const Countdown = ({ onElapsed }: { onElapsed: () => void }) => {
  const { t } = useTranslation();
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0) onElapsed();
  }, [secondsLeft, onElapsed]);

  return (
    <>{t("you-will-be-signed-out-in-seconds", { count: secondsLeft })}</>
  );
};

const SessionExpired = () => {
  const { t } = useTranslation();
  const sessionStatus = useAuthStore((store) => store.sessionStatus);
  const onLogout = useAuthStore((store) => store.onLogout);

  const isExpired = sessionStatus === SessionStatus.EXPIRED;
  const isSuspended = sessionStatus === SessionStatus.SUSPENDED;

  if (!isExpired && !isSuspended) return null;

  return (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <LuLockKeyhole />
          </AlertDialogMedia>
          <AlertDialogTitle>
            {t(isSuspended ? "account-suspended" : "session-expired")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isSuspended ? (
              t("errors.your-account-is-suspended")
            ) : (
              <Countdown onElapsed={onLogout} />
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <Button onClick={onLogout}>{t("sign-in-again")}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default SessionExpired;
