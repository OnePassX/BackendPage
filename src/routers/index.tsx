import React, { lazy, Suspense } from 'react';

import NotFound from "@/lib/not-found";
import BackendLogin from "@/app/login";
import BackendLayout from "@/app/layout";
import MenuRoutePage from "@/app/route-fallback";

const DashboardPage = lazy(() => import("@/app/dashboard"));

const UserPage = lazy(() => import("@/app/system/user"));
const RolePage = lazy(() => import("@/app/system/role"));
const MenuPage = lazy(() => import("@/app/system/menu"));

const ManagePage = lazy(() => import("@/app/main"));
const PavilionPage = lazy(() => import("@/app/exhibition/pavilion"));
const MachinePage = lazy(() => import("@/app/exhibition/machine"));
const ExhibitionPage = lazy(() => import("@/app/exhibition/exhibition"));
const ContentCodePage = lazy(() => import("@/app/exhibition/code"));
const PmePage = lazy(() => import("@/app/exhibition/pme"));
const ContentPage = lazy(() => import("@/app/exhibition/content"));

const DevicePage = lazy(() => import("@/app/device/index"));
const DeviceCodePage = lazy(() => import("@/app/device/code"));

const DictPage = lazy(() => import("@/app/dict/index"));
const IconPage = lazy(() => import("@/app/icon/index"));
const PreviewPage = lazy(() => import("@/app/preview/index"));
const SettingPage = lazy(() => import("@/app/setting/index"));

const SoftwareModelPage = lazy(() => import("@/app/model/smodel"));
const HardwareModelPage = lazy(() => import("@/app/model/hmodel"));

const ProcessPage = lazy(() => import("@/app/model/process"));

const LogPage = lazy(() => import("@/app/log/index"));

import QuickCreate from "@/app/quick-create";

import FrontendIndex from "@/app/front/index";

import FrontendLogin from "@/app/front/login";


const routers = [
    // ===== 后台管理 =====
    { title: '后台登录', path: '/server/login', element: <BackendLogin /> },
    {
        title: '后台管理',
        path: '/server',
        element: <BackendLayout />,
        children: [
            { path: '', element: <DashboardPage /> },
            { path: 'dashboard', element: <DashboardPage /> },

            { path: 'user', element: <UserPage /> },
            { path: 'role', element: <RolePage /> },
            { path: 'menu', element: <MenuPage /> },

            { path: 'main', element: <ManagePage /> },

            { path: 'pme', element: <PmePage /> },
            { path: 'pavilion', element: <PavilionPage /> },
            { path: 'machine', element: <MachinePage /> },
            { path: 'exhibition', element: <ExhibitionPage /> },
            { path: 'content', element: <ContentPage /> },
            { path: 'contentcode', element: <ContentCodePage /> },

            { path: 'device', element: <DevicePage /> },
            { path: 'code', element: <DeviceCodePage /> },

            { path: 'dict', element: <DictPage /> },
            { path: 'icon', element: <IconPage /> },
            { path: 'preview', element: <PreviewPage /> },
            { path: 'setting', element: <SettingPage /> },

            { path: 'smodel', element: <SoftwareModelPage /> },
            { path: 'hmodel', element: <HardwareModelPage /> },

            { path: 'process', element: <ProcessPage /> },

            { path: 'backendlog', element: <LogPage /> },

            { path: 'quickcreate', element: <QuickCreate /> },
            
            // Shows the menu item name from API, or "页面组件待实现"
            { path: '*', element: <MenuRoutePage /> },
        ],
    },

    // ===== PAD端控制页面 =====
    { title: '前端登录页', path: '/', element: <FrontendLogin /> },
    { title: '前端控制页', path: '/index', element: <FrontendIndex /> },

    { title: 'Error', path: '*', element: <NotFound /> },
];

export default routers;
