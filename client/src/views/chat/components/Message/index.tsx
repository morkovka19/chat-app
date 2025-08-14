import { FC, useMemo } from "react";
import style from "./style.module.scss";
import { IMessage } from "../Chat";
import { formatDate } from "@/scripts";
import { useUserStore } from "@/store/user";

interface IMessageProps extends IMessage {}

const chatBotName = 'chatBot';

export const Message: FC<IMessageProps> = ({
  message,
  username,
  __createdtime__,
}) => {
  const date = useMemo(() => formatDate(__createdtime__), [__createdtime__]);
  const { user } = useUserStore();
  return (
    <div
      className={
        user === username
          ? `${style.message} ${style.message_right}`
          : chatBotName === username ? `${style.message} ${style.message_chatBot}`: style.message
      }
    >
      <div className={style.message__infoBlock}>
        <p className={style.message__info}>{username}</p>
        <p className={style.message__info}>{date}</p>
      </div>
      <p className={style.message__text}>{message}</p>
    </div>
  );
};
