import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ControlPage, type ControlPageUser } from "./control-page";

// PAD 端登录时写入的 cookie（与 front/login.tsx 保持一致）
const LOGIN_COOKIES = ["username", "password", "re_name", "avatar", "role_name", "user_id"];

/**
 * 清除 PAD 端登录 cookie。
 * 原实现直接赋空值，缺少 expires/path，部分浏览器清不掉；这里统一带过期时间和 path=/。
 */
const clearLoginCookies = () => {
    LOGIN_COOKIES.forEach((key) => {
        document.cookie = `${key}= ; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    });
};

/**
 * PAD 端页面薄壳：
 * - 从登录页路由状态取用户信息；
 * - 从 URL ?id= 读取要展示的展馆，交给 ControlPage 处理；
 * - 负责退出登录（清 cookie + 回登录页）。
 * 具体控制界面全部在 ./control-page.tsx 的 ControlPage 中实现，quick-create 后续也复用同一组件。
 */
const FrontPadPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // 登录页通过 navigate("/index", { state: data }) 传入用户信息
    const state = location.state as any;
    const user: ControlPageUser | undefined = Array.isArray(state) ? state[0] : state ?? undefined;

    // 展厅切换：PAD 端保持用 URL 参数切换；非法或未传时由 ControlPage 回落到默认展厅
    const rawPavilionId = searchParams.get("id");
    console.log(rawPavilionId)
    const parsedPavilionId = rawPavilionId ? Number(rawPavilionId) : NaN;
    const initialPavilionId =
        Number.isFinite(parsedPavilionId) && parsedPavilionId > 0 ? parsedPavilionId : null;

    console.log(user)

    // 未登录（直接访问 /index 或登录态丢失）统一回登录页
    if (!user) {
        return <Navigate to="/" replace />;
    }

    const handleLogout = () => {
        clearLoginCookies();
        navigate("/");
    };

    return (
        <ControlPage
            mode="pad"
            user={user}
            initialPavilionId={initialPavilionId}
            onLogout={handleLogout}
        />
    );
};

export default FrontPadPage;
