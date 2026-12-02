import axios from 'axios';

/**
 * 鏁撮鎺у埗鎺ュ彛锛?main/api/*锛変笓鐢ㄧ殑 axios 瀹炰緥銆?
 *
 * 娉ㄦ剰锛氳繖閲?*涓嶈兘**鐢?`axios.defaults.baseURL = ...` 鍏ㄥ眬璧嬪€?鈥斺€?
 * `apiClient.js` 閲岀殑 `axios.create({...})` 娌℃湁鏄惧紡 baseURL锛屼細缁ф壙鍏ㄥ眬榛樿鍊硷紱
 * 涓€鏃︽湰妯″潡姣?apiClient 鍏堝姞杞斤紝鍏ㄧ珯 /api/* 璇锋眰閮戒細琚寚鍚戣繖涓‖缂栫爜鍦板潃銆?
 */
const quickClient = axios.create({
  baseURL: 'http://192.168.4.43:8004',
});

// 鏁撮淇℃伅鎺ュ彛
export const getEhMessage = () => {
  return quickClient({
    url:'/main/api/eh_message',
    method:'post',
  });
}

// 淇敼灞曞巺涓婚棰滆壊
export const updateEhColor = (color) => {
  const formData = new FormData();
  formData.append('color',color)
  return quickClient({
    url:'/main/api/change_eh_color',
    method:'post',
    data:formData,
    // 涓嶈鎵嬪姩鎸囧畾 Content-Type锛氭祻瑙堝櫒闇€瑕佽嚜鍔ㄨˉ multipart boundary锛?
    // 鍚﹀垯 Django 鐨?request.POST 瑙ｆ瀽涓嶅埌 color 瀛楁銆?
  });
}


// 鐧诲綍鎺ュ彛
export const getLogin = (params) => {
  return quickClient({
    url:'/main/api/login',
    method:'post',
    data:JSON.stringify(params),
  });
}

// 鑾峰彇婵€娲讳俊鎭帴鍙?
export const getActiveInfo = () => {
  return quickClient({
    url:'/main/api/ehActive',
    method:'get',
  });
}

// 淇敼婵€娲讳俊鎭帴鍙?
export const updateActiveInfo = (params) => {
  return quickClient({
    url:'/main/api/ehActive',
    method:'post',
    data:params,
  });
}

// 鑾峰彇娆㈣繋璇?
export const get_Welcome = () => {
  return quickClient({
    url:'/main/api/get_welcome_txt',
    method:'get',
  });
}

// 淇敼娆㈣繋璇?
export const set_Welcome = (msg) => {
  const formData = new FormData();
  formData.append('msg',msg)
  return quickClient({
    url:'/main/api/get_welcome_txt',
    method:'post',
    data:formData,
  });
}

//鑾峰彇鏁撮杞欢妯″紡
export const get_Model_List = () => {
  return quickClient({
    url:'/main/api/getModelList',
    method:'post',
    headers:{
      'Content-Type':'application/json'
    }
  });
}

//鑾峰彇鏁撮纭欢妯″紡
export const get_HwModel_List = () => {
  return quickClient({
    url:'/main/api/getHwModelList',
    method:'post',
  });
}

// 鑾峰彇褰撳墠纭欢妯″紡
export const get_Now_HwModel = () => {
  return quickClient({
    url:'/main/api/getNowHwModel',
    method:'post',
  });
}

// 鍒囨崲鏁撮纭欢妯″紡
export const change_Global_HwModel = (model_id) => {
  const formData = new FormData();
  formData.append('modelId',Number(model_id))
  return quickClient({
    url:'/main/api/changeGlobalHwModel',
    method:'post',
    data:formData,
  });
}

//鑾峰彇灞曢」鍒楄〃
export const get_List = () => {
  return quickClient({
    url:'/main/api/getList',
    method:'post',
    headers:{
      'Content-Type':'application/json'
    }
  });
}

// 鏍规嵁灞曢」ID鑾峰彇鍐呭鍒楄〃
export const get_Content_List = (id) => {
  const formData = new FormData();
  formData.append('id',Number(id))
  return quickClient({
    url:'/main/api/getContent',
    method:'post',
    data:formData,
  });
}

// 鏍规嵁灞曢」ID,淇敼璁茶В璇?
export const update_Note = (id,note) => {
  const formData = new FormData();
  formData.append('id',Number(id))
  formData.append('note',note)
  return quickClient({
    url:'/main/api/updateNote',
    method:'post',
    data:formData,
  });
}

// 鏍规嵁妯″紡ID锛屽睍椤笽D鑾峰彇缁戝畾鍐呭鍒楄〃
export const get_Model_Bind_Content = (model_id,m_id,e_id) => {
  return quickClient({
    url:'/main/api/getModelBindContent',
    method:'post',
    data:{
      "model_id": Number(model_id),
      "m_id": Number(m_id),
      "e_id": Number(e_id),
    },
    headers:{
      'Content-Type':'application/json'
    }
  });
}

// 鍐呭鍒囨崲鎺ュ彛
export const change_Content = (params) => {
  return quickClient({
    url:'/main/api/changeContent',
    method:'post',
    data:params,
    headers:{
      'Content-Type':'application/json'
    }
  });
}

// 灞曢」闊抽鎺у埗鎺ュ彛
export const change_Volume = (params) => {
  return quickClient({
    url:'/main/api/changeVolume',
    method:'post',
    data:params,
    headers:{
      'Content-Type':'application/json'
    }
  });
}

// 鍐呭鎺у埗鎺ュ彛
export const message_To_Client = (params) => {
  return quickClient({
    url:'/main/api/messageToClient',
    method:'post',
    data:params,
    headers:{
      'Content-Type':'application/json'
    }
  });
}

// 纭欢鎺у埗鎺ュ彛
export const code_To_Client = (code_id) => {
  const formData = new FormData();
  formData.append('codeId',Number(code_id))
  return quickClient({
    url:'/main/api/codeToClient',
    method:'post',
    data:formData,
  });
}

// 鏀瑰彉鏁撮杞欢妯″紡
export const change_Global_Model = (model_id) => {
  const formData = new FormData();
  formData.append('modelId',Number(model_id))
  return quickClient({
    url:'/main/api/changeGlobalModel',
    method:'post',
    data:formData,
  });
}

// 鍥剧墖涓婁紶
export const uploadimg = (file) => { 
  const formData = new FormData();
  formData.append('file',file)
  return quickClient({
    url:'/main/api/uploadimg',
    method:'post',
    data:formData
  });
}


// 灞曢」纭欢鍒楄〃
export const get_Device = (id) => {
  const formData = new FormData();
  formData.append('id',Number(id))
  return quickClient({
    url:'/main/api/getDevice',
    method:'post',
    data:formData,
  });
}

// 鏁撮璁惧鍙婂懡浠ゆ帴鍙?
export const get_Global_Device = (id) => {
  const formData = new FormData();
  formData.append('id',Number(id))
  return quickClient({
    url:'/main/api/getGlobalDevice',
    method:'post',
    data:formData,
  });
}

// 鏍规嵁璁惧ID鏌ヨ璁惧鎺у埗鍛戒护
export const get_Device_Code = (id) => {
  const formData = new FormData();
  formData.append('id',Number(id))
  return quickClient({
    url:'/main/api/getDeviceCode',
    method:'post',
    data:formData,
  });
}