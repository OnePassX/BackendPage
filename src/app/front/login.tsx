import { useEffect, useRef, useState } from 'react';
import { useNavigate } from "react-router-dom";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from "@/components/ui/field"

import CryptoJS from 'crypto-js';
import { getLogin, getEhMessage } from "@/api/quick.js";

const defaultUserData = { username:'', password:'', re_name:'', avatar:'', role_name:'', color:'white' }

const Login = () => {
    const navigate = useNavigate();
    const [action, setAction] = useState(null);
    const [userData, setUserData ] = useState(defaultUserData);
    const [ehMessage,setEhMessage] = useState([]);

    const onLoginSubmit = (element) => { 
        element.preventDefault();

        getLoginData({username:desEncrypt(userData.username),password:desEncrypt(userData.password)})
        // setUserData({...userData,usename:data.username,password:data.password})
    }
    const getLoginData = (item:{username:string,password:string}) => {
        getLogin(item).then(res => {
            // console.log(res.data)
            if(res.data.code == 200){
                toast.success('登录成功',{ description: res.msg })
                // console.log({...item,...res.data.data[0]})
                setCookie({...item,...res.data.data[0]})
                setUserData({...userData,username:item.username,password:item.password})
                navigate("/index",{state:res.data.data})
                
            }else{
                toast.warning('登录失败',{description: res.data.msg})
            }
        }).catch(err => {
            console.log(err)
            toast.error('接口请求错误,请检查服务器',{description: err.msg})
        });
    }

    const getCookie = () => {
        if (document.cookie.length > 0) {
            //这里显示的格式需要切割一下自己可输出看下
            var arr = document.cookie.split("; ");  
            const data = {username:'',password:'',re_name:'',avatar:'',role_name:''}
            for (var i = 0; i < arr.length; i++) {
                const s = arr[i]
                const ce =  s.indexOf("=");
                var arr2 = [s.slice(0,ce),s.slice(ce+1)]; //再次切割
                // console.log(arr2)
                if (arr2[0] == "username") {
                    data.username = arr2[1]
                    // setUserData({...userData,data['username']:arr2[1]})
                } else if (arr2[0] == "password") {
                    data.password = arr2[1]
                    // setUserData({...userData,password:arr2[1]})
                } else if (arr2[0] == "re_name") {
                    data.re_name = arr2[1]
                    // setUserData({...userData,re_name:arr2[1]})
                }else if(arr2[0] == "avatar"){
                    data.avatar = arr2[1]
                    // setUserData({...userData,avatar:arr2[1]})
                }else if(arr2[0] == "role_name"){
                    data.role_name = arr2[1]
                    // setUserData({...userData,avatar:arr2[1]})
                }
            }
            getLoginData(data)
        }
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

    const setCookie = (data) => {
        let exdate = new Date(new Date().getTime() * 24 * 60 * 60 * 1000).toUTCString();
        //字符串拼接cookie
        window.document.cookie =
        "username" + "=" + data.username + ";expires=" + exdate;
        window.document.cookie =
        "password" + "=" + data.password + ";expires=" + exdate;
        window.document.cookie =
        "re_name" + "=" + data.re_name + ";expires=" + exdate;
        window.document.cookie =
        "avatar" + "=" + data.avatar + ";expires=" + exdate;
        window.document.cookie =
        "role_name" + "=" + data.role_name + ";expires=" + exdate;
        window.document.cookie =
        "user_id" + "=1" + ";expires=" + exdate;
    }

    const getMessage = () => { 
        getEhMessage().then(res => {
            // console.log(res.data.data)
            if(res.data.code == 200){
                setEhMessage(res.data.data)
            }
        }).catch(err=>{
            console.log(err)
        })
    }

    // 获取浏览器cookie 验证登录状态
    useEffect(()=>{
        // getCookie()
        // console.log(userData)
    },[userData])

    //获取初始信息
    useEffect(()=>{
        getMessage()
        getCookie()
    },[])

    

    return (
        <div className="relative w-full h-full bg-secondary flex justify-center items-center font-SR text-black">
            
            {
                ehMessage.length > 0 && 
                <>
                    <img src={ehMessage[0].eh_bg} className="absolute top-0 left-0 w-full h-full object-cover" />
                    <div className="absolute top-0 left-0 md:w-1/2 lg:w-1/3 w-full h-full bg-secondary/30 flex justify-center items-center p-6 backdrop-blur-xs">
                        <img src={ehMessage[0].eh_icon} className="absolute top-4 left-4 w-1/3 h-auto object-cover" />
                        <div className="w-full max-w-xs flex flex-col justify-start gap-8">
                            <div className='w-full h-auto flex flex-col justify-center gap-4'>
                                <div className="w-full h-auto text-xl opacity-50">{ehMessage[0].eh_msg}</div>
                                <div className="w-full h-auto text-3xl">{ehMessage[0].eh_cn_name}</div>
                                <div className="w-full h-auto text-xl opacity-50">{ehMessage[0].eh_en_name}</div>
                            </div>
                            
                            <FieldSet className="w-full h-auto">
                                <FieldGroup>
                                    <Field>
                                        <FieldLabel htmlFor="name" aria-required>用户名</FieldLabel>
                                        <Input name="username" type="text" className="bg-secondary/80" placeholder="请输入用户名" value={userData.username} onChange={(e) => setUserData({...userData, username:e.target.value})} required autoFocus />
                                    </Field>  
                                    <Field >
                                        <FieldLabel htmlFor="password" aria-required>密码</FieldLabel>
                                        <Input name="password" type="password" className="bg-secondary/80" placeholder="请输入密码" value={userData.password} onChange={(e) => setUserData({...userData, password:e.target.value})} required autoFocus/>
                                    </Field>
                                    <div className="w-full h-auto sm:flex-row flex flex-col gap-2">
                                        <Button className='bg-linear-90 from-[#634BFD] to-[#40c9ec] flex-auto h-10 text-secondary' variant='secondary' onClick={onLoginSubmit}>登录</Button>
                                        <Button className='w-auto h-10' variant="secondary" onClick={()=>setUserData(defaultUserData)}>重置</Button>
                                    </div>
                                </FieldGroup>
                            </FieldSet>
                            
                        </div>
                    </div>
                </>
                
            }
            
        </div>
    )
}

export default Login
