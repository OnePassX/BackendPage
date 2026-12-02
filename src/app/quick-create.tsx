import { useNavigate } from "react-router-dom";

import { ControlPage } from "@/app/front/control-page";
import { useSession } from "@/hooks/use-session";
import { signOut } from "@/api/session";

/**
 * 后台「快捷创建 / 快捷编辑」页。
 *
 * 页面主体与 PAD 端共用 `src/app/front/control-page.tsx`：
 *  - mode="quick-create"：开放新增/编辑入口（后台已由 BackendLayout 保证 Django session）；
 *  - embedded：作为后台子页面嵌入，隐藏 PAD 顶栏的用户/退出入口；
 *  - 展厅切换由页面内的切换条完成（不使用 URL 参数）。
 */
const QuickCreate = () => {
    const navigate = useNavigate();
    const user = useSession();

    const handleLogout = () => {
        signOut({ redirect: false });
        navigate("/server/login");
    };

    return (
        <ControlPage
            mode="quick-create"
            embedded
            user={
                user
                    ? { avatar: user.avatar, re_name: user.displayName, role_name: user.roleName }
                    : undefined
            }
            onLogout={handleLogout}
        />
    );
};

export default QuickCreate;
