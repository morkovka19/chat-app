import { PageWrapper } from "@/components/PageWrapper";
import { FC, useCallback, useEffect, useState } from "react";
import { Chat, IMessage } from "./components/Chat";
import { Menu } from "./components/Menu";
import style from "./style.module.scss";
import { Socket } from "socket.io-client";
import { useUserStore } from "@/store/user";
import { useRouter } from "next/router";

interface IChatPageProps {
  socket: Socket<any, any>;
}

export interface IUserServer{
id: string,
    room: string,
    username: string
}

export const ChatPage: FC<IChatPageProps> = ({ socket }) => {
  const [users, setUsers] = useState<Array<IUserServer>>([]);
  const router = useRouter();

  useEffect(() => {
    socket.on("chatroom_users", (users: Array<IUserServer>) => {
      if (!users || users?.length === 0){
          router.replace('/')
      }
      setUsers(users);
    });

    return () => {
      socket.off("chatroom_users");
    };
  }, [socket]);

  const handleLeave = useCallback(() => {
    router.replace('/')
    socket.disconnect();
  }, [socket]);

  return (
    <PageWrapper>
      <div className={style.layout}>
        <Menu users={users} onLeave={handleLeave}/>
        <Chat socket={socket} />
      </div>
    </PageWrapper>
  );
};
