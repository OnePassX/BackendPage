import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ChevronDownIcon, PenSquare, PlusIcon, EyeIcon, EyeOffIcon, Pen, Edit, CodeIcon, Palette, CircleCheck, CircleX, UnfoldVertical, FoldVertical, CornerDownLeft, ListRestart, RectangleHorizontalIcon, RectangleHorizontal, RotateCcwSquare} from "lucide-react";
import { get_Model_List,get_List,get_Content_List,get_Welcome,set_Welcome,get_HwModel_List,get_Now_HwModel,getEhMessage,get_Device,update_Note,change_Content,updateEhColor,change_Global_Model, change_Global_HwModel } from "@/api/quick.js";
import {
    getPavilionList,
    getMachineList,
    getExhibitList as fetchExhibitList,
    getContentList,
    updateContentControl,
} from "@/api/exhibition";
import { getDeviceList, getCodeList } from "@/api/device";
import { getSmodelList, getHmodelList } from "@/api/model";
import { SiDropbox } from 'react-icons/si';
import { PiListBold } from 'react-icons/pi';
import { MdContentCopy,MdControlCamera,MdOutlineModeStandby,MdDeviceHub,MdOutlineTextSnippet} from "react-icons/md";
import { AiOutlineFullscreen,AiOutlineFullscreenExit,AiOutlineRedo } from "react-icons/ai";
import { XJ_Modal } from "@/components/quick-create/Modal";
import { HardwareControlPage, SoftwareControlPage, HardwareControlPage2 } from "@/components/quick-create/Control";
import {
    PavilionForm,
    MachineForm,
    ExhibitForm,
    ContentForm,
    DeviceForm,
    CodeForm,
    ModeForm,
} from "@/components/quick-create/forms/QuickForms";
import { ControlNodeForm, type ControlNode } from "@/components/quick-create/forms/ControlNodeForm";
import { ExhibitLinkPanel } from "@/components/quick-create/ExhibitLinkPanel";
import { ContentControlPanel } from "@/components/quick-create/ContentControlPanel";
import { VncPanel } from "@/components/quick-create/vnc/VncPanel";
import { HiPlusSm,HiOutlineMinusSm,HiOutlineVolumeOff,HiOutlineVolumeUp } from "react-icons/hi";
import { LuPanelBottomOpen, LuPanelTopOpen, LuPenLine, LuSave } from "react-icons/lu";
import { Separator } from "@/components/ui/separator";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

import { TipButton } from "@/components/tip-button";

// const fileTypeData = [
//     {
//         type: "EXE",
//         icon: './assets/exe_icon.png',
//         icon_click: './assets/exe_click_icon.png',
//     },{
//         type: "VIDEO",
//         icon: './assets/mp4_icon.png',
//         icon_click: './assets/mp4_click_icon.png',
//     },{
//         type: "PIC",
//         icon: './assets/jpg_icon.png',
//         icon_click: './assets/jpg_click_icon.png',
//     },{
//         type: "PPT",
//         icon: './assets/ppt_icon.png',
//         icon_click: './assets/ppt_click_icon.png',
//     },{
//         type: "HTML",
//         icon: './assets/html_icon.png',
//         icon_click: './assets/html_click_icon.png',
//     }
// ]

const fileTypeData = [
    {
        type: "EXE",
        icon: '/icons/exe_icon.png',
    },{
        type: "VIDEO",
        icon: '/icons/mp4_icon.png',
    },{
        type: "PIC",
        icon: '/icons/jpg_icon.png',
    },{
        type: "PPT",
        icon: '/icons/ppt_icon.png',
    },{
        type: "HTML",
        icon: '/icons/html_icon.png',
    }
]

const baseButton = [
    {"id":"1","code":"dec","name":"音量加",'port':5566,'icon':<HiPlusSm size={20}/>},
    {"id":"2","code":"inc","name":"音量减",'port':5566,'icon':<HiOutlineMinusSm  size={20}/>},
    {"id":"3","code":"mute","name":"静音",'port':5566,'icon':<HiOutlineVolumeOff size={20}/>},
    {"id":"4","code":"unmute","name":"取消静音",'port':5566,'icon':<HiOutlineVolumeUp size={20}/>},
    {"id":"5","code":"open","name":"窗口打开",'port':5566,'icon':<LuPanelBottomOpen size={20}/>},
    {"id":"6","code":"close","name":"窗口关闭",'port':5566,'icon':<LuPanelTopOpen size={20}/>}
]

const SkeletonView = (
    <div className="space-y-3">
        <Skeleton className="h-3 w-3/5 rounded-lg" />
        <Skeleton className="h-3 w-4/5 rounded-lg" />
        <Skeleton className="h-3 w-4/5 rounded-lg" />
        <Skeleton className="h-3 w-2/5 rounded-lg" />
    </div>
)

/**
 * 通用可选列表（替代 HeroUI 的 Listbox）。
 *
 * 为什么自建：shadcn 没有 Listbox，Select 是下拉、Command 面向搜索，
 * 都不适合「常驻可见的单选列表 + 描述 + 图标 + 禁用」这种控制面板用法。
 * 选中态用 bg-current 沿用页面主色（父级设置了 text-[#xxxxxx]）。
 */
function SelectableList({
    items,
    selectedKey,
    onSelect,
    onEdit,
    empty,
    className,
    emptyClassName,
    showEdit = true,
}: {
    items: Array<{
        id: number | string;
        name: string;
        description?: string;
        icon?: React.ReactNode;
        disabled?: boolean;
    }>;
    selectedKey?: string;
    onSelect: (key: string) => void;
    onEdit: (key: string) => void;
    empty?: React.ReactNode;
    className?: string;
    emptyClassName?: string;
    /** 是否显示每项的「编辑」按钮（由页面的统一显隐开关控制） */
    showEdit?: boolean;
}) {
    if (items.length === 0) {
        return (
            <div className={cn("flex flex-col h-50 w-full items-center justify-center gap-2 text-center text-base text-muted-foreground", emptyClassName)}>
                <ListRestart />
                <span>{empty}</span>
                <span className="text-xs">请从左侧列表中选择一个展项，列表数据会自动刷新</span>
            </div>
        );
    }
    return (
        <div className={cn("flex flex-col gap-2 w-auto h-auto", className)}>
            {items.map((item) => {
                const selected = selectedKey != null && String(item.id) === selectedKey;
                return (
                    <div className="flex items-center gap-2 w-auto h-auto" key={item.id}>
                    <div
                        key={item.id}
                        onClick={() => onSelect(String(item.id))}
                        className={cn(
                            "flex w-full h-auto items-center rounded-lg px-2 py-2 text-left text-sm transition-colors backdrop-blur-md shadow-glass2",
                            selected ? "bg-current" : "bg-white dark:bg-secondary",
                            item.disabled && "cursor-not-allowed bg-gray-500/10 opacity-60",
                        )}
                    >
                        {item.icon}
                        <span className="min-w-0 flex-1 ">
                            <span className={`indent-2 block truncate ${selected? 'text-white': 'text-secondary-foreground'}`}>{item.name}</span>
                            {item.description && (
                                <span className={cn("indent-2 block truncate text-xs", selected ? "text-white/70" : "text-gray-400")}>
                                    {item.description}
                                </span>
                            )}
                        </span>
                        {showEdit && (
                            <Button variant="secondary" size="icon-sm" className="text-yellow-500" onClick={()=> onEdit(String(item.id))}><PenSquare /></Button>
                        )}
                    </div>
                    
                    </div>
                );
            })}
            
        </div>
    );
}

/** 登录用户信息（由外层薄壳传入） */
export interface ControlPageUser {
    avatar?: string;
    re_name?: string;
    role_name?: string;
}

export interface ControlPageProps {
    /** pad：展厅管理员控制页（默认只读）；quick-create：后台快捷创建（可编辑） */
    mode: "pad" | "quick-create";
    /** 已登录用户信息（PAD 端从登录页路由状态取得） */
    user?: ControlPageUser;
    /** 点击「退出登录」时的回调（由外层清 cookie 并跳转登录页） */
    onLogout?: () => void;
    /** 预留：作为子面板嵌入时使用 */
    embedded?: boolean;
    /** PAD：优先展示的展馆 id（来自 URL ?id=） */
    initialPavilionId?: number | null;
    /** 预留：首次数据加载完成回调 */
    onReady?: () => void;
}

export function ControlPage(props: ControlPageProps) {
    const { mode, user, onLogout, embedded = false, initialPavilionId } = props;
    // 是否可编辑：只有快捷创建模式开放；PAD 端只控制不编辑（避免走 /api/* 时因无后台 session 而 403）
    const canEdit = mode === "quick-create";

    // 路由跳转
    const navigate = useNavigate();
    // 用户头像信息（由外层薄壳传入，组件内部不再读取路由状态）
    const userInfo = user ?? { avatar: '', re_name: '', role_name: '' };

    // 欢迎词抽屉开关
    const [isOpen, setIsOpen] = useState(false);
    // 抽屉方向
    const [drawerPlacement] = useState<'top' | 'right' | 'bottom' | 'left'>('top');

    // 欢迎词信息
    const [welcomeText, setWelcomeText] = useState('');
    // 全屏参数
    const [fullScreen,setFullScreen] = useState(false);
    // 是否显示所有「添加/编辑」按钮（快捷创建默认展开；PAD 端没有编辑入口）
    const [showEditActions, setShowEditActions] = useState(mode === "quick-create");
    // 时间参数
    const [currentTime, setCurrentTime] = useState({ time: '', week: '', date: '' });

    // 当前选择的模式
    const [currentModel, setCurrentModel] = useState();
    // 软件模式列表
    const [modelList,setModelList] = useState([]);
    // 硬件模式列表
    const [hwModelList,setHwModelList] = useState([]);
    // 当前选择的硬件模式
    const [currentHwModel, setCurrentHwModel] = useState();
    // 当前选择的展区
    const [currentHall,setCurrentHall] = useState(0)
    // 当前选择的展项
    const [currentExhibit,setCurrentExhibit] = useState(new Set(['0']));
    // 当前展项解说词
    const [exhibitNote,setExhibitNote] = useState('');
    // 解说词编辑状态
    const [editable,setEditable] = useState(false);
    // 展项列表状态
    const [exhibitStatus,setExhibitStatus] = useState(true);
    // 展项列表
    const [exhibitList,setExhibitList] = useState([]);
    // 完整树：展馆 → 展区 → 展项（快捷创建需要展馆 id，不能拍平）
    const [tree, setTree] = useState<any[]>([])
    // 当前选中的展馆（顶部切换，决定下方展区/展项列表）
    const [currentPavilion, setCurrentPavilion] = useState<number | null>(null)
    // 快捷创建弹窗：kind + 是否打开 + 正在编辑的行 + 父级 id
    const [dialog, setDialog] = useState<{
        kind: "pavilion" | "machine" | "exhibit" | "content" | "device" | "code" | "smodel" | "hmodel";
        open: boolean;
        editing: any;
        parentId?: number | null;
    }>({ kind: "pavilion", open: false, editing: null })

    const openDialog = (
        kind: "pavilion" | "machine" | "exhibit" | "content" | "device" | "code" | "smodel" | "hmodel",
        editing: any = null,
        parentId?: number | null,
    ) => setDialog({ kind, open: true, editing, parentId })
    const closeDialog = (open: boolean) => setDialog((prev) => ({ ...prev, open }))
    // 展开的展厅（空集合 = 全部展开）
    const [openHalls, setOpenHalls] = useState<Set<string>>(new Set())

    const toggleHall = (id: string) => {
        setOpenHalls((prev) => {
            // 首次交互时把"全部展开"落成显式集合，再切换
            const base = prev.size === 0 ? new Set(exhibitList.map((h) => String(h.id))) : new Set(prev)
            if (base.has(id)) base.delete(id)
            else base.add(id)
            return base
        })
    }

    // 当前展示内容
    const [currentContent,setCurrentContent] = useState(new Set(['0']));
    // 不可交互的内容
    const [disabledContent,setDisabledContent] = useState(new Set(['0']));
    // 内容列表
    const [contentList,setContentList] = useState([]);
    // 内容控制列表
    const [softwareControlList,setSoftwareControlList] = useState([]);
    // base控制列表
    const [baseControlList,setBaseControlList] = useState([]);
    // link控制列表
    const [linkControlList,setLinkControlList] = useState([]);
    // global设备状态
    const [globalDeviceStatus,setGlobalDeviceStatus] = useState(false);
    // 设备列表
    const [deviceList,setDeviceList] = useState([]);
    // 设备命令列表刷新（改 key 重挂载 HardwareControlPage2）
    const [codeRefreshKey, setCodeRefreshKey] = useState(0);
    // 当前选择设备
    const [currentDevice,setCurrentDevice] = useState(new Set(['0']));
    // 主内容设备（major=true）：创建展项时必定生成，缺失说明主内容设备已被删除
    const majorDevice = deviceList.find((item: any) => item.major == true);

    // 模态框数据
    const [modalData, setModalData] = useState<{
        title: string;
        children: React.ReactNode;
        open: boolean;
        onOk?: () => void;
        onCancel?: () => void;
    }>({
        title: '确认信息',
        children: '',
        open: false,
    });
    // 中控色系 #B69151
    const [color, setColor] = useState('white');
    // 颜色
    const colorVariants = {
        // 'blue':['text-[#1818C7]','bg-[#1818C7]','#1818C7'],
        'blue':['text-[#2F7BFF]','bg-[#2F7BFF]','#2F7BFF'],
        'yellow': ['text-[#B69151]','bg-[#B69151]','#B69151'],
        'green': ['text-[#5EB04E]','bg-[#5EB04E]','#5EB04E'],
        'red': ['text-[#D02E2E]','bg-[#D02E2E]','#D02E2E'],
        'orange': ['text-[#F08E0E]','bg-[#F08E0E]','#F08E0E'],
        'pink': ['text-[#EA4EA4]','bg-[#EA4EA4]','#EA4EA4'],
        'purple': ['text-[#7E4EA4]','bg-[#7E4EA4]','#7E4EA4'],
        'brown': ['text-[#A05E2E]','bg-[#A05E2E]','#A05E2E'],
        'gray': ['text-[#A0A0A0]','bg-[#A0A0A0]','#A0A0A0'],
        'black': ['text-[#000000]','bg-[#000000]','#000000'],
        'white': ['text-[#cccccc]','bg-[#cccccc]','#cccccc'],
        'cyan': ['text-[#0EA5A5]','bg-[#0EA5A5]','#0EA5A5']
    }
    // 主题色中文名（下拉菜单展示用）
    const colorLabels: Record<string, string> = {
        blue: '蓝色', yellow: '金色', green: '绿色', red: '红色', orange: '橙色', pink: '粉色',
        purple: '紫色', brown: '棕色', gray: '灰色', black: '黑色', white: '白色', cyan: '青色'
    }

    const week = ["星期天", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"]

    const getTime = () => {
        let date = new Date()
        const add_zero = (val) => {
            //不足两位补零
            if (val < 10) {
                return "0" + val
            } else {
                return val
            }
        }
        return {time:`${date.getHours()}:${add_zero(date.getMinutes())}`, week:`${week[date.getDay()]}`, date:`${date.getMonth() + 1}月${add_zero(date.getDate())}日`}
    }

    // 获取整馆软件模式列表
    const getModelList = () => { 
        get_Model_List().then(res=>{
            // console.log(res.data)
            if(res.data.code == 200){
                setModelList(res.data.data)
                
                const currentModel = (res.data.data ?? []).find(item=>item.current == 1)
                if (currentModel) setCurrentModel(currentModel.id)
            }
        }).catch(err=>{
            console.log(err)
        })
    }

    // 选择当前展馆：URL 指定的展馆 > 默认展馆 > 第一个（避免无 default 展馆时 list[0] 为空崩溃）
    const pickPavilionId = (list: any[]) => {
        if (initialPavilionId != null && list.some((p: any) => p.id === initialPavilionId)) {
            return initialPavilionId
        }
        const fallback = list.find((p: any) => p.default == true) ?? list[0]
        return fallback?.id ?? null
    }

    // 获取展馆/展区/展项树
    const getExhibitList = () =>{
        get_List().then(res=>{
            if(res.data.code == 200){
                const list = res.data.data ?? []
                setTree(list)
                // 当前展馆失效（首次加载 / 被删除）时回落到默认展馆或第一个
                setCurrentPavilion(pickPavilionId(list))
                // 派生展区列表（带上所属展馆 id，供「添加展区」使用）
                const machines: any[] = []
                list.forEach((p: any) => {
                    (p.data ?? []).forEach((m: any) => {
                        if (m.show == 1) machines.push({ ...m, p_id: p.id, p_name: p.name })
                    })
                })
                setExhibitList(machines)
            }
        })
    }

    // 改变svg颜色和大小
    const changeIconColor = (val, color='#201f2c', size = '100%') => {
        val = val && val.replaceAll(/fill=".*?"/g, `fill="${color || '#FFFFFF'}"`);
        val = val && val.replaceAll(/width=".*?"/g, `width="${size || '100%'}"`);
        val = val && val.replaceAll(/height=".*?"/g, `height="${size || '100%'}"`);
        return val
    }

    // 点击全屏
    const onFullScreenPress = () => { 
    
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().then(() => {
                toast.success('提示信息', { description: '进入全屏成功！' })
                setFullScreen(true)
            }).catch(() => {
                toast.warning('提示信息', { description: '进入全屏失败！' })
                setFullScreen(false)
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setFullScreen(false)
            }
        }
    }

    // 点击展项折叠全部
    // openHalls 为空集表示「全部展开」（见渲染处 expanded 判断）；
    // 全部折叠需要一个非空且不命中任何展区 id 的集合，'-1' 即为此哨兵值（P1-3）。
    const onExpand = () => { 
        openHalls.size == 0 ? 
        setOpenHalls(new Set(['-1']))
        :
        setOpenHalls(new Set()) 
    }

    
    // 展项切换
    const onExhibitChange = (key,id) => {
        const e_id = Array.from(key)[0]
        console.log("展项ID:",e_id)
        setCurrentExhibit(key)
        setCurrentHall(id)
        const alist = []

        get_Content_List(e_id).then(res=>{
            // console.log(res.data)
            if(res.data.code == 200){
                setContentList(res.data.data)
                setBaseControlList(res.data.basebtn ? res.data.basebtn.split('_') : [])
                setLinkControlList(res.data.codebtn)
                const controlData = (res.data.data ?? []).find(item=>item.openStatus == 1)
                setSoftwareControlList(controlData)
                setCurrentContent(new Set([controlData?.id?.toString() ?? '0']))
            }else{
                setContentList([])
                setSoftwareControlList([])
                setBaseControlList([])
                setLinkControlList([])
                toast.warning('提示信息', { description: res.data.msg })
            }
        }).catch(err=>{
            console.log(err)
            toast.error('提示信息', { description: err })
        })
    }

    // 硬件模式点击
    const onHwModelPress = (item) => {
        setModalData({
            title: '确认信息',
            children: '请确认是否切换整馆模式？',
            open: true,
            onOk:()=>onHwModelOk(item),
            onCancel:()=>setModalCancel()
        })   
    }

    // 硬件模式点击确认
    const onHwModelOk = (e) => {
        setModalData({
            ...modalData,
            open: false
        })

        change_Global_HwModel(e.id).then(res=>{
            console.log(res.data)
            if(res.data.code==200){
                setCurrentHwModel(e.id)
                toast.success('提示信息',{description: res.data.msg})
            }else{
                toast.warning('提示信息',{description: res.data.msg})
            }
        }).catch(err=>{
            console.log(err)
            toast.error('提示信息',{description: '接口访问错误！'})
        })
    }

    // 软件模式切换
    const onModelChange = (item) => {
        
        setModalData({
            title: '确认信息',
            children: `请确认是否切换为${item.modelName}？`,
            open: true,
            onOk:()=>onModelOk(item.id),
            onCancel:()=>setModalCancel()
        }) 
    }

    // 软件模式点击确认
    const onModelOk = (e) => { 
        // console.log('切换模式分类')
        setModalData({
            ...modalData,
            open: false
        })
        changeGlobalModel(true,e)
    }

    // 软件模式点击取消
    const setModalCancel = () => { 
        setModalData({
            ...modalData,
            open: false
        })
    }

    const changeGlobalModel = (t,e) => {
        change_Global_Model(e).then(res=>{
            // console.log(res.data)
            if(res.data.code==200){
                t && getModelList()
                setCurrentExhibit(new Set(['0']))
                setCurrentHall(0)
                setContentList([])
                setSoftwareControlList([])
                setBaseControlList([])
                setLinkControlList([])
                toast.success('提示信息', {description: res.data.msg})
            }else{
                toast.warning('提示信息', {description: res.data.msg })
            }
        }).catch(err=>{
            console.log(err)
            toast.error('提示信息',{description: '接口访问错误！'})
        })
    }
    
    
    useEffect(()=>{
        const fetchData = async () => { 
            try { 
                get_Device(Number(Array.from(currentExhibit)[0])).then(res=>{
                    setCurrentDevice(new Set(['0']))
                    if(res.data.code == 200){
                        setDeviceList(res.data.data)
                    }else{
                        setDeviceList([])
                        toast.warning('提示信息', { description: res.data.msg })
                    }
                }).catch(err=>{
                    console.log(err)
                    setDeviceList([])
                    toast.error('提示信息', { description: err })
                })
                
                exhibitList.length > 0 && exhibitList.map((item)=>{
                    if(item.id == currentHall){
                        item.data.map((item2)=>{
                            if(item2.id == Number(Array.from(currentExhibit)[0])){
                                setExhibitNote(item2.note)
                            }
                        })
                    }
                })
            } catch (error) { 
                console.log(error)
            }
        };

        !currentExhibit.has('0') && fetchData();
    
        return () => { 
            // console.log('组件销毁')
        }
       
    },[currentExhibit,exhibitList,currentHall])

    const onContentChange = (key) => {
        const c_id = Array.from(key)[0]
        setCurrentContent(key)
        setSoftwareControlList(contentList.filter(item=>item.id==c_id)[0])
    }

    const onDevicePress = (key) => { 
        console.log("设备ID:",key)
        setCurrentDevice(key)
    }

    // 获取欢迎词信息
    const getWelcome = () => { 
        get_Welcome().then(res=>{ 
            // console.log(res.data.data)
            if (res.data.code == 200) {
                setWelcomeText(res.data.data?.[0]?.msg ?? '')
            }else{
                setWelcomeText('')
            }
        }).catch(err=>{
            console.log(err)
        })
    }

    // 设置欢迎词信息
    const setWelcome = () => {
        
        set_Welcome(welcomeText).then(res=>{ 
            res.data.code==200 && toast.success('提示信息', { description: res.data.msg })
        }).catch(err=>{ 
            console.log(err)
        })
    }

    // 获取硬件模式列表
    const getHwModel = () => { 

        get_HwModel_List().then(res=>{
            if(res.data.code == 200){
                setHwModelList(res.data.data)
            }else{
                setHwModelList([])
                toast.warning('提示信息', { description: res.data.msg })
            }
        }).catch(err=>{ 
            console.log(err)
            toast.error('提示信息', { description: '接口访问错误！' })
        })
        
        get_Now_HwModel().then(res=>{
            if(res.data.code == 200){
                const nowModel = res.data.data?.[0]
                if (nowModel) setCurrentHwModel(nowModel.id)
            }
        }).catch(err=>{ 
            console.log(err)
            toast.error('提示信息', { description: '接口访问错误！' })
        })
    }

    const getMessage = () => { 
        getEhMessage().then(res => {
            // console.log(res.data.data)
            if(res.data.code == 200){
                const ehMessage = res.data.data?.[0]
                // 后端 color 存的是色系 key；非法值回落到默认色，避免 colorVariants[key] 取空
                if (ehMessage?.color && colorVariants[ehMessage.color]) setColor(ehMessage.color)
            }
        }).catch(err=>{
            console.log(err)
        })
    }

    // 切换展厅主题色：本地立即生效，保存失败则回滚
    const handleColorChange = (next: string) => {
        if (!next || next === color || !colorVariants[next]) return
        const prev = color
        setColor(next)
        updateEhColor(next).then(res => {
            if (res?.data?.code == 200) {
                toast.success('提示信息', { description: `展厅主题已切换为${colorLabels[next] ?? next}` })
            } else {
                setColor(prev)
                toast.warning('提示信息', { description: res?.data?.msg || '主题切换失败' })
            }
        }).catch(err => {
            console.log(err)
            setColor(prev)
            toast.error('提示信息', { description: '接口访问错误！' })
        })
    }

    useEffect(() => { 
        setCurrentTime(getTime())

        getExhibitList()
        getWelcome()
        getHwModel()
        getModelList()
        getMessage()
    }, [])

    // 展馆树加载完成、或 URL 指定展馆变化时，同步到当前展馆（与手动切换一致：清空右侧选中）
    useEffect(() => {
        if (initialPavilionId == null || tree.length === 0) return
        if (!tree.some((p: any) => p.id === initialPavilionId)) return
        if (initialPavilionId === currentPavilion) return
        setCurrentPavilion(initialPavilionId)
        setCurrentHall(0)
        setCurrentExhibit(new Set(['0']))
        setContentList([])
        setSoftwareControlList([])
        setBaseControlList([])
        setLinkControlList([])
        setDeviceList([])
        setCurrentDevice(new Set(['0']))
    }, [initialPavilionId, tree, currentPavilion])

    useEffect(()=>{ 
        const timer = setInterval(()=>{ 
            setCurrentTime(getTime())
        },1000*60)
        return () => clearInterval(timer)
    },[])


    const onNoteChange = (id,data) =>{ 
        // console.log(id,data)
        update_Note(id,data).then(res=>{
            if(res.data.code == 200){
                toast.success('提示信息', { description: res.data.msg })
            }else{
                toast.warning('提示信息', { description: res.data.msg })
            }
        }).catch(err=>{ 
            console.log(err)
            toast.error('提示信息', { description: err })
        })
        setEditable(false)
    }

    // 切换展厅：清空当前展区/展项选中，避免右侧还显示别的展厅数据
    const onPavilionChange = (pavilionId: number) => {
        if (pavilionId === currentPavilion) return
        setCurrentPavilion(pavilionId)
        setCurrentHall(0)
        setCurrentExhibit(new Set(['0']))
        setContentList([])
        setSoftwareControlList([])
        setBaseControlList([])
        setLinkControlList([])
        setDeviceList([])
        setCurrentDevice(new Set(['0']))
    }

    // 内容控制按钮节点（c_control）编辑弹窗
    const [controlNodeDialog, setControlNodeDialog] = useState<{
        open: boolean;
        mode: "add" | "edit";
        level: number;
        path: number[];
        node: ControlNode | null;
    }>({ open: false, mode: "add", level: 1, path: [], node: null })

    const openAddControlNode = (level: number, parentPath: number[]) => {
        setControlNodeDialog({ open: true, mode: "add", level, path: parentPath, node: null })
    }

    const openEditControlNode = (node: ControlNode, path: number[]) => {
        setControlNodeDialog({ open: true, mode: "edit", level: path.length + 1, path, node })
    }

    // ── 快捷创建：编辑前先拉管理端数据（快捷接口返回的字段不全，避免保存时覆盖丢失） ──
    const normalize = (raw: any) => (Array.isArray(raw) ? raw : (raw?.items ?? []));

    const loadAndEdit = async (
        kind: "pavilion" | "machine" | "exhibit" | "content" | "device" | "code" | "smodel" | "hmodel",
        id: number,
        fetcher: () => Promise<any>,
        parentId?: number | null,
    ) => {
        try {
            const res = await fetcher();
            const row = normalize(res?.data).find((x: any) => x.id === id);
            if (!row) {
                toast.error("未找到该记录，请刷新后重试");
                return;
            }
            openDialog(kind, row, parentId);
        } catch (e: unknown) {
            toast.error(e instanceof Error ? e.message : "加载失败");
        }
    };

    // ── 快捷创建：保存后的局部刷新 ──

    // 刷新内容列表（保存内容后）：尽量保持当前选中的内容
    const refreshContent = () => {
        const eid = Array.from(currentExhibit)[0]
        if (!eid || eid === '0') return
        const keepId = (softwareControlList as any)?.id
        get_Content_List(eid).then(res => {
            if (res.data.code == 200) {
                const list = res.data.data ?? []
                setContentList(list)
                setBaseControlList(res.data.basebtn ? res.data.basebtn.split('_') : [])
                setLinkControlList(res.data.codebtn)
                const same = keepId != null ? list.find((item: any) => item.id === keepId) : null
                const target = same ?? list.find((item: any) => item.openStatus == 1)
                setSoftwareControlList(target)
                setCurrentContent(new Set([target?.id?.toString() ?? '0']))
            }
        }).catch(() => {})
    }

    // 保存内容控制按钮节点（c_control）
    const saveControlNode = (newNode: ControlNode) => {
        const contentId = (softwareControlList as any)?.id
        if (!contentId) return void toast.error("请先选择内容")
        const raw = (softwareControlList as any)?.controlJson
        const root: ControlNode[] = Array.isArray(raw) ? JSON.parse(JSON.stringify(raw)) : []
        const { mode, path } = controlNodeDialog

        if (mode === "edit") {
            if (path.length === 1) {
                root[path[0]] = newNode
            } else {
                let parent: any = root[path[0]]
                for (let i = 1; i < path.length - 1; i++) parent = parent?.children?.[path[i]]
                if (!parent) return void toast.error("未找到父节点")
                if (!Array.isArray(parent.children)) parent.children = []
                parent.children[path[path.length - 1]] = newNode
            }
        } else {
            let children: ControlNode[] = root
            for (const idx of path) {
                const node = children[idx]
                if (!node) return void toast.error("未找到父节点")
                if (!Array.isArray(node.children)) node.children = []
                children = node.children
            }
            children.push(newNode)
        }

        updateContentControl({ id: contentId, c_control: JSON.stringify(root) })
            .then(() => {
                toast.success(mode === "edit" ? "按钮已更新" : "按钮已添加")
                setControlNodeDialog((prev) => ({ ...prev, open: false }))
                refreshContent()
            })
            .catch((e: unknown) => toast.error(e instanceof Error ? e.message : "保存失败"))
    }

    // 删除内容控制按钮节点（c_control）：path 为待删节点在树中的下标路径
    const deleteControlNode = (path: number[]): Promise<boolean> => {
        const contentId = (softwareControlList as any)?.id
        if (!contentId) {
            toast.error("请先选择内容")
            return Promise.resolve(false)
        }
        if (!Array.isArray(path) || path.length === 0) return Promise.resolve(false)
        const raw = (softwareControlList as any)?.controlJson
        const root: ControlNode[] = Array.isArray(raw) ? JSON.parse(JSON.stringify(raw)) : []
        if (path.length === 1) {
            root.splice(path[0], 1)
        } else {
            let parent: any = root[path[0]]
            for (let i = 1; i < path.length - 1; i++) parent = parent?.children?.[path[i]]
            if (!parent?.children?.length) {
                toast.error("未找到父节点")
                return Promise.resolve(false)
            }
            parent.children.splice(path[path.length - 1], 1)
        }
        return updateContentControl({ id: contentId, c_control: JSON.stringify(root) })
            .then(() => {
                toast.success("按钮已删除")
                refreshContent()
                return true
            })
            .catch((e: unknown) => {
                toast.error(e instanceof Error ? e.message : "删除失败")
                return false
            })
    }

    // 刷新设备列表（保存设备后）
    const refreshDevice = () => {
        const eid = Number(Array.from(currentExhibit)[0])
        if (!eid) return
        get_Device(eid).then(res => {
            if (res.data.code == 200) setDeviceList(res.data.data)
        }).catch(() => {})
    }

    // 退出登录由外层薄壳处理（清除登录 cookie 并跳转登录页）



    return (
        <div className="w-full h-full flex flex-col gap-4 overflow-hidden tou">
            {/* 展厅切换条：仅快捷创建模式渲染；PAD 端展厅由 URL ?id= 决定，不显示切换条 */}
            {mode === "quick-create" && (
                <div className="h-16 w-full flex flex-row gap-4 shrink-0">
                    {tree.length > 0 && tree.map((p: any) => (
                        p.show == 1 &&
                        <div
                            key={p.id}
                            onClick={() => onPavilionChange(p.id)}
                            className={cn(
                                "flex-1 rounded-lg border flex flex-row items-center justify-center gap-2 px-2 py-2 text-sm font-semibold cursor-pointer transition-colors",
                                currentPavilion === p.id
                                    ? `${colorVariants[color][1]} border-transparent text-white`
                                    : "border-[#888888]/30 bg-white text-[#11181C]",
                            )}
                        >
                            <span className="truncate text-xl">{p.name}</span>
                            {canEdit && showEditActions && (
                                <TipButton variant="outline" size="icon-sm" side="bottom" view={<PenSquare className='text-yellow-500'/>} label="编辑展厅" onClick={(e) => { e.stopPropagation(); loadAndEdit("pavilion", p.id, () => getPavilionList({ page: 1, limit: 1000 })); }} />
                            )}
                        </div>
                    ))}
                    {canEdit && showEditActions && (
                        <TipButton variant="outline" size="icon-lg" side="bottom" view={<PlusIcon className='text-blue-500'/>} label="添加展厅" onClick={() => { openDialog("pavilion", null) }} />
                    )}
                </div>
            )}
            <div className="relative w-full h-full dark:bg-[#11181C] bg-gray-50 tracking-widest flex justify-center overflow-hidden touch-manipulation ">

                <div className={`${colorVariants[color][0]} absolute -top-80 -left-25 w-240 h-240 bg-current/60 blur-[300px] z-0 animate-spin`}></div>
                <div className={`${colorVariants[color][0]} absolute top-25 left-150 w-130 h-130 bg-current/60 blur-[300px] z-0`}></div>
                <div className={`${colorVariants[color][0]} absolute -top-37.5 right-0 w-230 h-240 bg-current/60 blur-[300px] z-0 animate-spin`}></div>
                <div className={`${colorVariants[color][0]} absolute bottom-20 w-240 h-240 bg-current/60 blur-[300px] z-0`}></div>

                {/* <div className={`${colorVariants[color][0]} absolute w-full h-full bg-current/60 z-0 bg-linear-to-b from-current/50 to-white dark:to-black`}></div> */}
                {/* <div className={`${colorVariants[color][0]} absolute w-full h-full bg-current/60 z-0 bg-linear-to-b from-[#002E7B] to-[#7CB3FF]`}></div> */}
        
                <XJ_Modal {...modalData}/>
                <Sheet open={isOpen} onOpenChange={setIsOpen}>
                    <SheetContent side={drawerPlacement} className="gap-0">
                        <SheetHeader>
                            <SheetTitle className="text-center">欢迎词编辑</SheetTitle>
                        </SheetHeader>
                        <div className="flex-1 px-4 py-4">
                            <Textarea
                                className="min-h-20"
                                placeholder="请输入欢迎词"
                                value={welcomeText ?? ""}
                                onChange={(e) => setWelcomeText(e.target.value)}
                            />
                        </div>
                        <SheetFooter className="flex-row justify-end gap-2">
                            <Button variant="ghost" onClick={() => setIsOpen(false)}>
                                退出
                            </Button>
                            <Button onClick={() => { setWelcome(); setIsOpen(false); }}>
                                确认
                            </Button>
                        </SheetFooter>
                    </SheetContent>
                </Sheet>

                <HardwareControlPage status={globalDeviceStatus} color={colorVariants[color]} currentPavilion={currentPavilion}></HardwareControlPage>
                
                <div className="@container/main relative w-full h-full flex flex-col max-w-400 ">
                    <div className="@container/header w-full h-36 py-4 px-10 ">
                        <div className="w-full h-full flex flex-col @xl/header:flex-row justify-around items-center gap-2 ">
                            {/* 时间及用户信息 */}
                            <div className="w-auto h-full flex flex-row justify-center items-center gap-4 text-white" >
                                <span className="text-4xl @xs/header:text-7xl">{currentTime.time}</span>
                                <div className="flex flex-col justify-center items-start w-24">
                                    <span className="text-sm text-nowrap @xs/header:text-xl">{currentTime.date}</span>
                                    <span className="text-sm  @xs/header:text-xl">{currentTime.week}</span>
                                </div>
                                {!embedded && (
                                    <DropdownMenu >
                                        <DropdownMenuTrigger render={
                                            <Button variant="link" size="lg" className="rounded-full">
                                                <Avatar size="lg">
                                                    <AvatarImage src={userInfo.avatar} alt="shadcn" />
                                                    <AvatarFallback>{userInfo.re_name}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col items-start">
                                                    <span className='text-secondary'>{userInfo.re_name}</span>
                                                    <span className="text-xs text-muted/60">{userInfo.role_name}</span>
                                                </div>
                                            </Button>
                                        } />
                                        <DropdownMenuContent className="w-40" side="right">
                                            <DropdownMenuGroup>
                                                <DropdownMenuItem>
                                                    <Button variant="outline" onClick={() => navigate("/server/quickcreate")}>去后台编辑</Button>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem variant="destructive">
                                                    <Button variant="destructive" onClick={()=>{onLogout?.()}}>退出登录</Button>
                                                </DropdownMenuItem>
                                            </DropdownMenuGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                )}
                            </div>
                            {/* 功能按钮 */}
                            <div className="w-auto h-full flex flex-row flex-wrap items-center gap-2">
                                <Button variant="outline" className="z-30 h-10 " onClick={()=> setIsOpen(true)}>
                                    <Edit /> <span className="hidden @2xl/header:block">欢迎词</span>
                                </Button>
                                <Button variant="outline" className="z-50 h-10" onClick={()=>setGlobalDeviceStatus(prev=>!prev)}> 
                                    <CodeIcon /> <span className="hidden @2xl/header:block">整馆</span>
                                </Button>
                                {
                                    canEdit &&
                                    <Button variant="outline" className="z-30 h-10" onClick={() => setShowEditActions((v) => !v)}>
                                        { showEditActions ? <EyeOffIcon /> : <EyeIcon />}
                                        <span className="hidden @3xl/header:block">{ showEditActions ? "隐藏编辑" : "显示编辑" }</span>
                                    </Button>
                                }
                                <DropdownMenu>
                                    <DropdownMenuTrigger render={
                                        <Button variant="outline" className="z-30 h-10">
                                            <Palette /> <span className="hidden @3xl/header:block">主题</span>
                                        </Button>
                                    } />
                                    <DropdownMenuContent align="end" className="min-w-44">
                                        
                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel>展厅主题</DropdownMenuLabel>
                                            <DropdownMenuRadioGroup value={color} onValueChange={(value) => handleColorChange(String(value))}>
                                                {Object.entries(colorVariants).map(([key, variant]) => (
                                                    <DropdownMenuRadioItem key={key} value={key} className="gap-2 py-1.5 pl-2">
                                                        <span
                                                            className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                                                            style={{ backgroundColor: variant[2] }}
                                                        />
                                                        <span>{colorLabels[key] ?? key}</span>
                                                    </DropdownMenuRadioItem>
                                                ))}
                                            </DropdownMenuRadioGroup>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                
                                <Button variant="outline" className="z-30 h-10"  onClick={()=>onFullScreenPress()}>
                                    { fullScreen ? <AiOutlineFullscreenExit /> : <AiOutlineFullscreen /> }<span className="hidden @3xl/header:block">全屏</span>
                                </Button>
                                <Button variant="outline" className="z-30 h-10"  onClick={() => {
                                    if (embedded) {
                                        navigate("/server/quickcreate", { replace: true });
                                    } else {
                                        navigate(window.location.pathname, { replace: true });
                                    }
                                }}>
                                    <AiOutlineRedo className="animate-rotate360"/><span className="hidden @3xl/header:block">刷新 </span>
                                </Button>
                            </div>
                        </div>
                    </div>
                    <div className={`w-full h-full px-10 ${fullScreen?'pb-10':'pb-20'} flex flex-col @4xl/main:flex-row @4xl/main:justify-start items-start gap-2 overflow-hidden `} >
                        {/* 硬件模式列表 */}
                        <div className={`shrink-0 @4xl/main:flex-2 w-full h-20 @4xl/main:h-full bg-secondary/80 flex flex-row @4xl/main:flex-col justify-center gap-2 items-center rounded-2xl overflow-hidden shadow-glass2 backdrop-blur-md p-2 ${colorVariants[color][0]}`} >
                            {
                                hwModelList.length > 0 && hwModelList?.map((item) => (
                                
                                    <div key={item.id} className={` ${ currentHwModel == item.id ? " bg-current/90": 'border border-secondary/78 bg-secondary '} w-full h-full flex-1 flex flex-row @4xl/main:flex-col justify-center items-center gap-2 p-4 rounded-lg shadow-glass2 backdrop-blur-md cursor-pointer`} onClick={()=>onHwModelPress(item)}>
                                        {
                                            item.modelIconSvg ? 
                                            <div className={`w-auto ${hwModelList.length >= 7 ? 'h-8': 'h-12'}`} dangerouslySetInnerHTML={{ __html: changeIconColor(item.modelIconSvg,`${currentHwModel==item.id ? '#FFFFFF':'#201f2c'}`)}}></div>
                                            :
                                            <MdOutlineModeStandby className={ `w-auto h-12 ${currentHwModel==item.id ? 'text-[#FFFFFF]':'text-[#201f2c]'}`} />
                                        }
                                        <span className={`${currentHwModel == item.id ? "text-secondary": "text-secondary-foreground"} dark:text-secondary-foreground text-sm text-center`}>{item.modelName}</span>

                                        { canEdit && showEditActions && (
                                            <TipButton variant="secondary" size="icon-lg" side="bottom" view={<PenSquare className='text-yellow-500'/>} label="编辑模式" onClick={(e) => { e.stopPropagation(); loadAndEdit("hmodel", item.id, () => getHmodelList({ page: 1, limit: 1000 })); }} />
                                        )}
                                    </div>
                                ))
                                
                            }
                            {canEdit && showEditActions && (
                                <div
                                    onClick={() => openDialog("hmodel", null)}
                                    className="w-full h-full flex-1 flex flex-col justify-center items-center gap-2 p-4  rounded-lg shadow-md text-blue-500 border bg-secondary cursor-pointer"
                                >
                                    <PlusIcon className="w-auto h-12" />
                                    <span className="text-xs text-center">添加硬件模式</span>
                                </div>
                            )}
                        </div>
                        {/* 软件模式列表 */}
                        <div className={`shrink-0 @4xl/main:flex-3 w-full h-20 @4xl/main:h-full bg-secondary/80 backdrop-blur-md shadow-glass2 rounded-2xl flex flex-row @4xl/main:flex-col overflow-hidden ${modelList.length > 0 ? 'block':'hidden'}`}>
                            <div className="w-auto @4xl/main:w-full h-auto backdrop-blur-sm z-10">
                                <div className={`w-auto @4xl/main:w-full h-full flex flex-row justify-start items-center p-3 gap-2 overflow-hidden`}>
                                    <div className={`bg-current/20 p-2  rounded-lg ${colorVariants[color][0]}`}><SiDropbox size={24}/></div>
                                    <span className="text-base text-nowrap text-secondary-foreground">模式</span>
                                </div>
                                
                            </div>
                            <div className={`w-full h-full overflow-y-auto flex flex-row justify-center items-center z-0 p-2 scrollbar-hide scroll-smooth ${colorVariants[color][0]}`}>
                                
                                <div className={`w-full h-full flex flex-row @4xl/main:flex-col justify-start items-center gap-2`}>
                                    {
                                        modelList.length > 0 && modelList?.map((item) => (
                                        
                                            <div key={item.id} className={` ${ currentModel == item.id ? " bg-current/90": ' bg-secondary '} w-full flex-1 h-auto rounded-lg flex flex-row @4xl/main:flex-col justify-center items-center gap-4 p-2 cursor-pointer backdrop-blur-md shadow-glass2`} onClick={()=>onModelChange(item)}>
                                                {
                                                    item.modelIconSvg ? 
                                                    <div className={`w-auto @4xl/main:w-2/5 h-12 @4xl/main:h-auto ${ item.current == 1 ? 'bg-secondary': 'bg-current/20' } p-1  rounded-lg `} dangerouslySetInnerHTML={{ __html: changeIconColor(item.modelIconSvg,colorVariants[color][2])}}></div>
                                                    :
                                                    <div className={`w-auto @4xl/main:w-2/5 h-12 @4xl/main:h-auto ${ item.current == 1 ? 'bg-secondary': 'bg-current/20' } p-1  rounded-lg flex justify-center items-center`}><span className={`inline-block align-middle ${colorVariants[color][0]}`}>{ item.modelName[0] }</span></div>
                                                }
                                                <span className={`${ currentModel == item.id ? "text-white": "text-[#201f2c]"} text-sm truncate`}>{item.modelName}</span>
                                                {canEdit && showEditActions && (
                                                    <TipButton variant="secondary" size="icon-lg" side="bottom" view={<PenSquare className='text-yellow-500'/>} label="编辑模式" onClick={(e) => { e.stopPropagation(); loadAndEdit("smodel", item.id, () => getSmodelList({ page: 1, limit: 1000 })); }} />
                                                )}
                                            </div>
                                            
                                        ))
                                    }
                                    {canEdit &&showEditActions && (
                                        <div
                                            onClick={() => openDialog("smodel", null)}
                                            className="w-full h-full flex-1 flex flex-col justify-center items-center gap-2 p-4 rounded-lg shadow-md text-blue-500 bg-secondary cursor-pointer"
                                        >
                                            <PlusIcon className="w-auto h-12" />
                                            <span className="text-xs text-center">添加软件模式</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex-21 w-full h-[calc(100%-10rem)] @4xl/main:h-full flex flex-row gap-2" >
                            {/* 展项列表区域 */}
                            <div className="flex-4 min-w-30 w-full h-full flex flex-row items-center bg-secondary/80 backdrop-blur-md shadow-glass2 rounded-2xl text-secondary-foreground overflow-hidden ">
                                {/* 展项列表 */}
                                <div className="w-full h-full overflow-hidden ">
                                    <div className="absolute top-0 left-0 w-full h-auto flex flex-col justify-center items-center z-10 backdrop-blur-sm ">
                                        <div className={`w-full flex flex-row justify-between items-center p-3 gap-2 overflow-hidden`}>
                                            <div className="flex flex-row justify-center items-center gap-2" >
                                                <div className={`bg-current/20 p-2  rounded-lg ${colorVariants[color][0]}`}><PiListBold size={24}/></div>
                                                <span className="text-md text-nowrap">展项列表</span>
                                            </div>

                                            <Button variant="outline" size="icon-sm" onClick={onExpand} title=""> { openHalls.size == 0 ? <FoldVertical /> : <UnfoldVertical /> }</Button>

                                            
                                            {canEdit &&showEditActions && (<Button className="text-blue-500" variant="outline" size="default" disabled={currentPavilion == null} onClick={() => openDialog("machine", null, currentPavilion)} title="添加展区"><PlusIcon />展区</Button>)}
                                            
                                            
                                        </div>
                                        <Separator />
                                    </div>
                                    <div className={`w-full h-full overflow-y-auto z-0 scrollbar-hide px-2 scroll-smooth ${colorVariants[color][0]}`} >
                                        <div className="h-18" />

                                        {/* 当前展馆下的展区/展项 */}
                                        <div className="w-full h-full flex flex-col ">
                                            {(tree.find((p: any) => p.id === currentPavilion)?.data ?? [])
                                                .filter((m: any) => m.show == 1)
                                                .map((m: any) => {
                                                    const expanded = openHalls.size === 0 || openHalls.has(String(m.id));
                                                    return (
                                                        <div key={m.id} className={` rounded-lg ${m.id == currentHall ? "bg-current/20" : ""}`}>
                                                            <div className="flex w-full items-center justify-between px-2 py-2 text-left text-sm">
                                                                <div className="flex min-w-0 items-center gap-1">
                                                                    <button type="button" onClick={() => toggleHall(String(m.id))} className="flex min-w-0 items-center gap-1">
                                                                        <ChevronDownIcon className={cn("size-4 shrink-0 transition-transform", expanded ? "rotate-180" : "")} />
                                                                        <span className="truncate">{m.name}</span>
                                                                    </button>
                                                                    {
                                                                        canEdit &&showEditActions && <TipButton variant="ghost" size="icon-sm" side="right" view={<PenSquare className='text-yellow-500'/>} label="编辑展项" onClick={() => loadAndEdit("machine", m.id, () => getMachineList({ page: 1, limit: 1000 }), currentPavilion)} />
                                                                    }
                                                                </div>
                                                                {
                                                                    canEdit &&showEditActions && <Button className="text-blue-500" variant="outline" size="sm" title="添加展项" onClick={() => openDialog("exhibit", null, m.id)}><PlusIcon />展项</Button>
                                                                }
                                                            </div>
                                                            {expanded && (
                                                                <div className="px-2 pb-1">
                                                                    {(m.data ?? []).map((e: any) => (
                                                                        <div key={e.id} className="mb-2 flex items-center gap-2 ">
                                                                            <div
                                                                                onClick={() => onExhibitChange(new Set([String(e.id)]), m.id)}
                                                                                className={cn(
                                                                                    "flex-1 rounded-lg px-2 py-2 text-left text-base flex flex-row justify-between items-center backdrop-blur-md shadow-glass2 overflow-hidden",
                                                                                    Array.from(currentExhibit)[0] === String(e.id) ? "bg-current" : "bg-secondary text-secondary-foreground dark:bg-secondary",
                                                                                )}
                                                                            >
                                                                                <span className={`block truncate  ${ Array.from(currentExhibit)[0] === String(e.id) ? 'text-secondary ': 'text-secondary-foreground'} dark:text-secondary-foreground`}>{e.name}</span>
                                                                                {
                                                                                    showEditActions && 
                                                                                    
                                                                                    <TipButton variant="secondary" size="icon-sm" side="left" view={<PenSquare className='text-yellow-500'/>} label="编辑展项" onClick={() => loadAndEdit("exhibit", e.id, () => fetchExhibitList({ page: 1, limit: 1000 }), m.id)} />
                                                                                }
                                                                            </div>
                                                                            
                                                                        </div>
                                                                    ))}
                                                                    {(m.data ?? []).length === 0 && (
                                                                        <div className="px-2 py-2 text-xs text-muted-foreground">暂无展项</div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            {(tree.find((p: any) => p.id === currentPavilion)?.data ?? []).filter((m: any) => m.show == 1).length === 0 && (
                                                <div className="px-2 py-2 text-xs text-muted-foreground">该展馆暂无展区</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* 软件控制及硬件控制区域 */}
                            <div className={`flex-9 w-full h-full flex flex-row ${colorVariants[color][0]}`}>
                                <Tabs defaultValue="content" className="flex-1 w-full h-full ">
                                    <TabsList className={`w-auto h-12! text-secondary-foreground bg-white-glass shadow-glass2 backdrop-blur-md rounded-2xl p-1 flex flex-wrap`} >
                                        <TabsTrigger value="content" className="text-base dark:data-active:bg-secondary data-active:bg-secondary rounded-xl truncate overflow-hidden">内容控制</TabsTrigger>
                                        <TabsTrigger value="device" className="text-base dark:data-active:bg-secondary data-active:bg-secondary rounded-xl truncate overflow-hidden">设备命令</TabsTrigger>
                                        {   
                                            showEditActions &&
                                            <>
                                            <TabsTrigger value="control" className="text-base dark:data-active:bg-secondary data-active:bg-secondary rounded-xl truncate overflow-hidden">内容命令</TabsTrigger>
                                            <TabsTrigger value="link" className="text-base dark:data-active:bg-secondary data-active:bg-secondary rounded-xl truncate overflow-hidden">快捷控制</TabsTrigger>
                                            <TabsTrigger value="vnc" className="text-base dark:data-active:bg-secondary data-active:bg-secondary rounded-xl truncate overflow-hidden">远程画面</TabsTrigger>
                                            </>
                                        }
                                        <TabsTrigger value="commentary" className="text-base dark:data-active:bg-secondary data-active:bg-white rounded-xl truncate overflow-hidden">讲解词</TabsTrigger>
                                    </TabsList>
                                    {/* 内容控制 */}
                                    <TabsContent value="content" className="w-full h-[calc(100%-3.6rem)] overflow-hidden">
                                        <div className="w-full h-full flex flex-row bg-secondary/80 backdrop-blur-md shadow-glass2 rounded-2xl overflow-hidden ">
                                            <ResizablePanelGroup orientation="horizontal">
                                                <ResizablePanel defaultSize="20%" maxSize="40%" className="relative h-full">
                                                    <div className="absolute top-0 left-0 w-full h-auto flex flex-col justify-start items-center z-10 backdrop-blur-md overflow-hidden">
                                                        <div className={`w-full flex flex-row justify-between items-center gap-2 p-3`}>
                                                            <div className="flex justify-center items-center gap-2">
                                                                <div className={`bg-current/20 p-2 rounded-lg ${colorVariants[color][0]}`}><MdContentCopy size={20}/></div>
                                                                <span className="text-base text-nowrap text-secondary-foreground truncate">内容列表</span>
                                                            </div>
                                                            
                                                            <div className="flex items-center gap-2">
                                                                {showEditActions && (<Button className="text-blue-500" variant="outline" size="default" onClick={() => openDialog("content", null)} title="添加内容"> <PlusIcon />内容</Button>)}
                                                            </div>
                                                        </div>
                                                        <Separator orientation="horizontal" />
                                                    </div>
                                                    <div className={`w-auto h-full overflow-y-auto z-0 p-2 scrollbar-line scroll-smooth ${colorVariants[color][0]}`}>
                                                        <div className="h-16" />
                                                        <SelectableList
                                                            items={contentList.map((item) => ({
                                                                id: item.id,
                                                                name: item.name,
                                                                description: item.note == null ? "---" : item.note,
                                                                disabled: disabledContent.has(String(item.id)),
                                                                icon: (
                                                                    <div className="flex h-full items-center justify-center rounded-sm bg-secondary/60 backdrop-blur-md shadow-glass2 p-1">
                                                                        <img src={fileTypeData.filter((item2) => item2.type == item.fileType)[0]?.icon} className="w-auto h-10 object-contain" alt="file" />
                                                                    </div>
                                                                ),
                                                            }))}
                                                            selectedKey={Array.from(currentContent)[0] as string}
                                                            onSelect={(key) => onContentChange(new Set([key]))}
                                                            showEdit={showEditActions}
                                                            onEdit={(key) => loadAndEdit("content", Number(key), () => getContentList({ e_id: Number(Array.from(currentExhibit)[0]), page: 1, limit: 1000 }))}
                                                            empty="请选择展项"
                                                        />
                                                    </div>
                                                </ResizablePanel>
                                                <ResizableHandle withHandle />
                                                <ResizablePanel defaultSize="70%" maxSize="88%" className="relative h-full overflow-hidden!">
                                                    <div className="absolute top-0 left-0 w-full h-auto flex flex-col justify-start items-center z-10 backdrop-blur-md overflow-hidden">
                                                        <div className={`w-full flex flex-row justify-between items-center gap-2 p-3`}>
                                                            <div className="flex justify-center items-center gap-2">
                                                                <div className={`bg-current/20 p-2 rounded-lg ${colorVariants[color][0]}`}><MdControlCamera size={20}/></div>
                                                                <span className="text-base text-nowrap text-secondary-foreground truncate">内容控制</span>
                                                            </div>
                                                            {
                                                                !currentExhibit.has('0') &&
                                                                (majorDevice ? (
                                                                    majorDevice.isOnline ? (
                                                                        <Button variant="secondary" className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300 ">
                                                                            <CircleCheck />内容设备在线，可进行展项控制
                                                                        </Button>
                                                                    ) : (
                                                                        <Button variant="destructive" className="truncate min-w-0"><CircleX />内容设备离线，请启动展项主机</Button>
                                                                    )
                                                                ) : (
                                                                    <Button variant="outline" className="truncate min-w-0"><CircleX />无内容设备状态</Button>
                                                                ))
                                                            }
                                                            
                                                        </div>
                                                        <Separator orientation="horizontal" />
                                                    </div>

                                                    <div className="h-16" />

                                                    <div className="w-full h-auto flex flex-row justify-between items-center overflow-hidden">
                                                        {
                                                            !currentExhibit.has('0') ? ( 
                                                                softwareControlList?.length == 0 &&
                                                                <div className="h-50 w-full flex flex-col justify-center items-center gap-2 text-center text-base text-muted-foreground">
                                                                    <RotateCcwSquare />
                                                                    <span>请选择其他内容</span>
                                                                    <span className="text-xs">此展项无内容，请重新选择，或从后台进行内容配置</span>
                                                                </div> 
                                                            ):(
                                                                <div className="h-50 w-full flex flex-col justify-center items-center gap-2 text-center text-base text-muted-foreground">
                                                                    <RotateCcwSquare />
                                                                    <span>请选择一个展项</span>
                                                                    <span className="text-xs">请从左侧列表中选择一个展项，列表数据会自动刷新</span>
                                                                </div> 
                                                            )
                                                        }  
                                                    </div>

                                                    <SoftwareControlPage
                                                        color={colorVariants[color]}
                                                        contentData={softwareControlList}
                                                        exhibitData={exhibitList}
                                                        currentHall={currentHall}
                                                        currentExhibit={currentExhibit}
                                                        baseControl={baseControlList}
                                                        linkControl={linkControlList}
                                                        showEdit={showEditActions}
                                                        onAddControlNode={openAddControlNode}
                                                        onEditControlNode={openEditControlNode}
                                                        onDeleteControlNode={deleteControlNode}
                                                    />
                                                    
                                                </ResizablePanel>
                                            </ResizablePanelGroup>
                                        </div>
                                    </TabsContent>
                                    {/* 设备控制 */}
                                    <TabsContent value="device" className="w-full h-[calc(100%-3.5rem)] overflow-hidden">
                                        <div className="w-full h-full flex flex-row bg-secondary/80 backdrop-blur-md shadow-glass2 rounded-2xl overflow-hidden">
                                            {/* 设备列表 */}
                                            <div className={`flex-1 relative h-full w-auto overflow-hidden`}>
                                                <div className="absolute top-0 left-0 w-full h-auto flex flex-col justify-center items-center backdrop-blur-md z-10">
                                                    <div className={`w-full flex flex-row justify-between items-center gap-2 overflow-hidden p-3`}>
                                                        <div className="flex justify-center items-center gap-2 ">
                                                            <div className={`bg-current/20 p-2 rounded-lg ${colorVariants[color][0]}`}><MdDeviceHub size={20}/></div>
                                                            <span className="text-base text-nowrap text-secondary-foreground">设备列表</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {showEditActions && (<Button className="text-blue-500" variant="outline" size="default" onClick={() => openDialog("device", null)} title="添加设备"> <PlusIcon />添加</Button>)}
                                                        </div>
                                                    </div>
                                                    <Separator orientation="horizontal" />
                                                </div>
                                                <div className="w-full h-full overflow-y-auto z-0 p-2 scrollbar-line scroll-smooth ">
                                                    <div className="h-16" />
                                                    <SelectableList
                                                        items={deviceList.map((item) => ({
                                                            id: item.id,
                                                            name: item.deviceName,
                                                            description: item.deviceIp == null ? "---" : item.deviceIp,
                                                            icon: (
                                                                <div className="flex size-8 items-center justify-center rounded-sm bg-white/80 p-1">
                                                                    <div className="h-auto w-8" dangerouslySetInnerHTML={{ __html: changeIconColor(item.iconSvg, colorVariants[color][2]) }} />
                                                                </div>
                                                            ),
                                                        }))}
                                                        selectedKey={Array.from(currentDevice)[0] as string}
                                                        onSelect={(key) => onDevicePress(new Set([key]))}
                                                        showEdit={showEditActions}
                                                        onEdit={(key) => loadAndEdit("device", Number(key), () => getDeviceList({ area: 1, link: Number(Array.from(currentExhibit)[0]), page: 1, limit: 1000 }))}
                                                        empty="请点击展项"
                                                    />
                                                </div>
                                            </div>
                                            <Separator orientation="vertical" />
                                            {/* 设备控制 */}
                                            <div className="flex-2 relative h-full w-auto overflow-hidden">
                                                <div className="absolute top-0 left-0 w-full h-auto flex flex-col justify-center items-center backdrop-blur-md z-10">
                                                    <div className={`w-full flex flex-row justify-between items-center px-3 gap-2 overflow-hidden p-3`}>
                                                        <div className="flex gap-2 justify-center items-center">
                                                            <div className={`bg-current/20 p-2 rounded-lg`}><MdControlCamera size={20}/></div>
                                                            <span className="text-base text-nowrap text-secondary-foreground">设备控制</span>
                                                        </div>
                                                        {showEditActions && (<Button className="text-blue-500" variant="outline" size="default" disabled={Array.from(currentDevice)[0] === '0'} onClick={() => openDialog("code", null)} title="添加命令"> <PlusIcon />添加</Button>)}
                                                    </div>
                                                    <Separator orientation="horizontal" />
                                                    
                                                </div>
                                                <div className="relative w-full h-full z-0 " >
                                                    <div className="h-18" />
                                                    <div className="w-full h-auto flex flex-row justify-between items-center overflow-hidden">
                                                        {
                                                            !currentExhibit.has('0') ? ( 
                                                                Array.from(currentDevice)[0] == "0" &&
                                                                <div className="h-50 w-full flex flex-col justify-center items-center gap-2 text-center text-base text-muted-foreground">
                                                                    <RotateCcwSquare />
                                                                    <span>请选择一个设备</span>
                                                                    <span className="text-xs">此设备无控制命令，请重新选择，或从后台进行内容配置</span>
                                                                </div> 
                                                            ):(
                                                                <div className="h-50 w-full flex flex-col justify-center items-center gap-2 text-center text-base text-muted-foreground">
                                                                    <RotateCcwSquare />
                                                                    <span>请选择一个设备</span>
                                                                    <span className="text-xs">请从左侧列表中选择一个设备，列表数据会自动刷新</span>
                                                                </div> 
                                                            )
                                                        }  
                                                    </div>
                                                    <HardwareControlPage2
                                                        key={codeRefreshKey}
                                                        currentDevice={Array.from(currentDevice)[0]}
                                                        showEdit={showEditActions}
                                                        onEditCode={(id: number) => loadAndEdit("code", Number(id), () => getCodeList({ device: Number(Array.from(currentDevice)[0]), page: 1, limit: 1000 }))}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>
                                    {/* 快捷控制 */}
                                    <TabsContent value="link" className="w-full h-[calc(100%-3.5rem)]">
                                        <ExhibitLinkPanel
                                            exhibitId={Number(Array.from(currentExhibit)[0]) || null}
                                            exhibitName={
                                                tree
                                                    .flatMap((p: any) => p.data ?? [])
                                                    .flatMap((m: any) => m.data ?? [])
                                                    .find((e: any) => String(e.id) === String(Array.from(currentExhibit)[0]))?.name
                                            }
                                            showEdit={showEditActions}
                                            color={colorVariants[color]}
                                            devices={deviceList.map((d: any) => ({ id: d.id, name: d.deviceName, ip: d.deviceIp }))}
                                        />
                                    </TabsContent>
                                    {/* 内容命令 */}
                                    <TabsContent value="control" className="w-full h-[calc(100%-3.5rem)]">
                                        <ContentControlPanel
                                            exhibitId={Number(Array.from(currentExhibit)[0]) || null}
                                            exhibitName={
                                                tree
                                                    .flatMap((p: any) => p.data ?? [])
                                                    .flatMap((m: any) => m.data ?? [])
                                                    .find((e: any) => String(e.id) === String(Array.from(currentExhibit)[0]))?.name
                                            }
                                            showEdit={showEditActions}
                                            color={colorVariants[color]}
                                        />
                                    </TabsContent>
                                    {/* 远程画面 */}
                                    <TabsContent value="vnc" className="w-full h-[calc(100%-3.5rem)]">
                                        <VncPanel
                                            devices={deviceList}
                                            exhibitName={
                                                tree
                                                    .flatMap((p: any) => p.data ?? [])
                                                    .flatMap((m: any) => m.data ?? [])
                                                    .find((e: any) => String(e.id) === String(Array.from(currentExhibit)[0]))?.name
                                            }
                                        />
                                    </TabsContent>
                                    {/* 讲解词 */}
                                    <TabsContent value="commentary" className="w-full h-[calc(100%-3.5rem)]">
                                        <div className="w-full h-full flex flex-row justify-center items-center bg-secondary/80 backdrop-blur-md shadow-glass2 rounded-2xl overflow-hidden">
                                            
                                            <div className={`flex-1 relative h-full w-auto overflow-hidden`}>
                                                <div className="absolute top-0 left-0 w-full h-auto flex flex-col justify-center items-center bg-secondary z-10">
                                                    <div className={`w-full flex flex-row justify-between items-center gap-2 overflow-hidden p-3`}>
                                                        <div className="w-auto h-auto flex flex-row justify-start items-center gap-2 ">
                                                            <div className={`bg-current/20 p-2  rounded-lg `}><MdOutlineTextSnippet size={20}/></div>
                                                            <span className="text-base text-nowrap text-secondary-foreground">展项讲解词</span>
                                                        </div>
                                                        <div className={`w-auto h-auto flex flex-row justify-start items-center gap-2 `}>
                                                            {showEditActions && (
                                                                <>
                                                                    <Button className={`text-sm bg-current ${colorVariants[color][0]}`} size="icon" onClick={()=>setEditable(prev=>!prev)}><LuPenLine className="text-white" size={14}/></Button>
                                                                    <Button className={`text-sm bg-current ${colorVariants[color][0]}`} size="icon" onClick={()=>onNoteChange(Array.from(currentExhibit)[0],exhibitNote)}><LuSave className="text-white" size={14}/></Button>
                                                                </>
                                                            )}
                                                        </div>
                                                        
                                                    </div>
                                                    <Separator orientation="horizontal" />
                                                </div>
                                                <div className="w-full h-full overflow-y-auto z-0 px-2 scrollbar-line scroll-smooth bg-current/10">
                                                    <div className="h-16" />
                                                    <Textarea disabled={!editable} className="h-[calc(100%-5.5rem)] disabled:opacity-100 disabled:bg-transparent text-secondary-foreground" placeholder="请输入解说词，并点击保存按钮进行保存" value={exhibitNote} onChange={(e)=>setExhibitNote(e.target.value)}/>
                                                    
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>
                                    
                                </Tabs>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── 快捷创建弹窗 ── */}
                <PavilionForm
                    open={dialog.open && dialog.kind === "pavilion"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    onSaved={getExhibitList}
                />
                <MachineForm
                    open={dialog.open && dialog.kind === "machine"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    pavilions={tree.map((p: any) => ({ id: p.id, name: p.name }))}
                    defaultPavilionId={dialog.parentId ?? null}
                    onSaved={getExhibitList}
                />
                <ExhibitForm
                    open={dialog.open && dialog.kind === "exhibit"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    machineId={dialog.parentId ?? currentHall}
                    machineName={exhibitList.find((m: any) => m.id === (dialog.parentId ?? currentHall))?.name}
                    onSaved={getExhibitList}
                />
                <ContentForm
                    open={dialog.open && dialog.kind === "content"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    exhibitId={Number(Array.from(currentExhibit)[0]) || null}
                    exhibitName={
                        tree
                            .flatMap((p: any) => p.data ?? [])
                            .flatMap((m: any) => m.data ?? [])
                            .find((e: any) => String(e.id) === String(Array.from(currentExhibit)[0]))?.name
                    }
                    onSaved={refreshContent}
                />
                <DeviceForm
                    open={dialog.open && dialog.kind === "device"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    exhibitId={Number(Array.from(currentExhibit)[0]) || null}
                    machineId={currentHall || null}
                    onSaved={refreshDevice}
                />
                <CodeForm
                    open={dialog.open && dialog.kind === "code"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    deviceId={Number(Array.from(currentDevice)[0]) || null}
                    deviceName={deviceList.find((d: any) => String(d.id) === String(Array.from(currentDevice)[0]))?.deviceName}
                    onSaved={() => setCodeRefreshKey((k) => k + 1)}
                />
                <ControlNodeForm
                    open={controlNodeDialog.open}
                    onOpenChange={(open) => setControlNodeDialog((prev) => ({ ...prev, open }))}
                    mode={controlNodeDialog.mode}
                    level={controlNodeDialog.level}
                    node={controlNodeDialog.node}
                    exhibitId={Number(Array.from(currentExhibit)[0]) || null}
                    devices={deviceList.map((d: any) => ({ id: d.id, name: d.deviceName, ip: d.deviceIp }))}
                    onSave={saveControlNode}
                />
                <ModeForm
                    open={dialog.open && dialog.kind === "smodel"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    variant="smodel"
                    onSaved={getModelList}
                />
                <ModeForm
                    open={dialog.open && dialog.kind === "hmodel"}
                    onOpenChange={closeDialog}
                    editing={dialog.editing}
                    variant="hmodel"
                    onSaved={getHwModel}
                />
            </div>
        </div>
    )
}
