import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ControlPage, type ControlPageUser } from "./control-page";

// PAD 端登录时写入的 cookie（与 front/login.tsx 保持一致：不存密码与 user_id）
const LOGIN_COOKIES = ["re_name", "avatar", "role_name"];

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
 * 从 cookie 恢复展示用户信息：直接打开/刷新 /index 时没有路由 state，
 * 用登录时写入的展示信息兜底，避免被踢回登录页（P1-12）。
 */
const readLoginCookies = (): ControlPageUser | undefined => {
    const values: Record<string, string> = {};
    document.cookie.split("; ").forEach((pair) => {
        const index = pair.indexOf("=");
        if (index <= 0) return;
        const key = pair.slice(0, index);
        const raw = pair.slice(index + 1);
        try {
            values[key] = decodeURIComponent(raw);
        } catch {
            values[key] = raw;
        }
    });
    if (!values.re_name && !values.avatar && !values.role_name) return undefined;
    return {
        re_name: values.re_name ?? "",
        avatar: values.avatar ?? "",
        role_name: values.role_name ?? "",
    };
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

    // 登录页通过 navigate("/index", { state: data }) 传入用户信息；刷新/直达时用 cookie 兜底
    const state = location.state as any;
    const stateUser: ControlPageUser | undefined = Array.isArray(state) ? state[0] : state ?? undefined;
    const user = stateUser ?? readLoginCookies();

    // 展厅切换：PAD 端保持用 URL 参数切换；非法或未传时由 ControlPage 回落到默认展厅
    const rawPavilionId = searchParams.get("id");
    const parsedPavilionId = rawPavilionId ? Number(rawPavilionId) : NaN;
    const initialPavilionId =
        Number.isFinite(parsedPavilionId) && parsedPavilionId > 0 ? parsedPavilionId : null;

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
