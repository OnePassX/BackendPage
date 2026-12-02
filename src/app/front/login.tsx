import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from "@/components/ui/field"

import CryptoJS from 'crypto-js';
import { getLogin, getEhMessage } from "@/api/quick.js";

const defaultUserData = { username:'', password:'' }

/** 登录 cookie 保留 7 天（只用于展示，不再承担自动登录） */
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const Login = () => {
    const navigate = useNavigate();
    const [userData, setUserData ] = useState(defaultUserData);
    const [ehMessage,setEhMessage] = useState<any[]>([]);
    const [messageLoading,setMessageLoading] = useState(true);
    const [messageError,setMessageError] = useState(false);
    const [submitting,setSubmitting] = useState(false);

    const getMessage = () => {
        setMessageLoading(true);
        setMessageError(false);
        getEhMessage().then(res => {
            if(res?.data?.code == 200){
                setEhMessage(res.data.data ?? [])
                setMessageError(false)
            }else{
                setEhMessage([])
                setMessageError(true)
            }
        }).catch(err=>{
            console.log(err)
            setEhMessage([])
            setMessageError(true)
        }).finally(()=>{
            setMessageLoading(false)
        })
    }

    /**
     * 登录：desEncrypt 是后端约定（DES/CBC/ZeroPadding），不是安全加密；
     * 这里只负责把用户名密码按后端协议传输，提交期间禁用按钮防止连点（P1-9）。
     */
    const onLoginSubmit = (element) => {
        element.preventDefault();
        if (submitting) return;
        if (!userData.username.trim() || !userData.password) {
            toast.warning('请输入用户名和密码')
            return
        }
        setSubmitting(true)
        getLoginData({username:desEncrypt(userData.username),password:desEncrypt(userData.password)})
    }

    const getLoginData = (item:{username:string,password:string}) => {
        getLogin(item).then(res => {
            if(res?.data?.code == 200){
                // 后端把 msg 放在 data 里（res.msg 不存在），成功提示取 res.data.msg（P1-7）
                toast.success('登录成功',{ description: res.data.msg ?? '登录成功' })
                setCookie({...res.data.data?.[0]})
                navigate("/index",{state:res.data.data ?? []})
            }else{
                toast.warning('登录失败',{description: res?.data?.msg ?? '用户名或密码错误'})
            }
        }).catch(err => {
            console.log(err)
            toast.error('接口请求错误,请检查服务器',{description: err?.message ?? '网络异常'})
        }).finally(()=>{
            setSubmitting(false)
        });
    }

    /**
     * 只保存展示信息（不含密码、不含硬编码 user_id）。
     * 原实现把毫秒时间戳乘 24h 得到非法 expires，且没有 path=/，其它页面读不到（P1-5）。
     */
    const setCookie = (data) => {
        const expires = new Date(Date.now() + COOKIE_MAX_AGE).toUTCString();
        const values = {
            re_name: data?.re_name ?? '',
            avatar: data?.avatar ?? '',
            role_name: data?.role_name ?? '',
        }
        Object.entries(values).forEach(([key, value]) => {
            window.document.cookie = `${key}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
        })
    }

    const desEncrypt = (data) => {
        let key = CryptoJS.enc.Utf8.parse('12345678');
        let iv = CryptoJS.enc.Utf8.parse('12345678');
        let srcs = CryptoJS.enc.Utf8.parse(data);
        const encrypted = CryptoJS.DES.encrypt(srcs, key, {
            iv:iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.ZeroPadding
        });

        return encrypted.toString();
    }

    //获取展馆信息（仅用于背景/欢迎文字，不阻塞登录表单，P1-8）
    useEffect(()=>{
        getMessage()
    },[])

    const message = ehMessage[0]

    return (
        <div className="relative w-full h-full bg-secondary flex justify-center items-center font-SR text-black">
            {message?.eh_bg && (
                <img src={message.eh_bg} className="absolute top-0 left-0 w-full h-full object-cover" />
            )}
            <div className="absolute top-0 left-0 md:w-1/2 lg:w-1/3 w-full h-full bg-secondary/30 flex justify-center items-center p-6 backdrop-blur-xs">
                {message?.eh_icon && (
                    <img src={message.eh_icon} className="absolute top-4 left-4 w-1/3 h-auto object-cover" />
                )}
                <div className="w-full max-w-xs flex flex-col justify-start gap-8">
                    <div className='w-full h-auto flex flex-col justify-center gap-4'>
                        {messageLoading ? (
                            <>
                                <div className="h-6 w-3/4 animate-pulse rounded bg-black/10" />
                                <div className="h-9 w-2/3 animate-pulse rounded bg-black/10" />
                                <div className="h-6 w-1/2 animate-pulse rounded bg-black/10" />
                            </>
                        ) : (
                            <>
                                <div className="w-full h-auto text-xl opacity-50">{message?.eh_msg ?? ''}</div>
                                <div className="w-full h-auto text-3xl">{message?.eh_cn_name ?? '智能中控系统'}</div>
                                <div className="w-full h-auto text-xl opacity-50">{message?.eh_en_name ?? ''}</div>
                                {messageError && (
                                    <Button size="sm" variant="outline" className="w-fit" onClick={getMessage}>
                                        重新加载展馆信息
                                    </Button>
                                )}
                            </>
                        )}
                    </div>

                    <form onSubmit={onLoginSubmit} className="w-full h-auto">
                        <FieldSet className="w-full h-auto">
                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="name" aria-required>用户名</FieldLabel>
                                    <Input name="username" type="text" className="bg-secondary/80" placeholder="请输入用户名" value={userData.username} onChange={(e) => setUserData({...userData, username:e.target.value})} required autoFocus />
                                </Field>
                                <Field >
                                    <FieldLabel htmlFor="password" aria-required>密码</FieldLabel>
                                    <Input name="password" type="password" className="bg-secondary/80" placeholder="请输入密码" value={userData.password} onChange={(e) => setUserData({...userData, password:e.target.value})} required />
                                </Field>
                                <div className="w-full h-auto sm:flex-row flex flex-col gap-2">
                                    <Button type="submit" disabled={submitting} className='bg-linear-90 from-[#634BFD] to-[#40c9ec] flex-auto h-10 text-secondary' variant='secondary'>
                                        {submitting ? '登录中…' : '登录'}
                                    </Button>
                                    <Button type="button" disabled={submitting} className='w-auto h-10' variant="secondary" onClick={()=>setUserData(defaultUserData)}>重置</Button>
                                </div>
                            </FieldGroup>
                        </FieldSet>
                    </form>

                </div>
            </div>
        </div>
    )
}

export default Login
